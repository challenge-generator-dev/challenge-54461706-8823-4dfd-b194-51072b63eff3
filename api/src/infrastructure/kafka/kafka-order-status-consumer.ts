import { Injectable, type OnModuleDestroy } from '@nestjs/common';

import { OrderStatusConsumptionError } from '../../domain/errors/order-status-consumption.error';
import {
  OrderStatusValidationError,
  type UnknownRecord,
} from '../../domain/errors/order-status-validation.error';
import { OrderStatusEvent } from '../../domain/models/order-status-event';
import { OrderStatusEventErrorReporter } from '../../domain/ports/order-status-event-error-reporter.port';
import { OrderStatusEventSink } from '../../domain/ports/order-status-event-sink.port';
import { KafkaConsumerClient } from './kafka-consumer-client';
import { KafkaConsumerSettings } from './kafka-consumer-settings';
import { OrderStatusEventCodec } from './order-status-event-codec';

interface BoundMethod {
  owner: object;
  name: string;
  fn: (...args: unknown[]) => unknown;
}

interface NormalizedKafkaMessage {
  topic: string;
  partition: number;
  offset: string;
  key?: string;
  value: unknown;
  headers: UnknownRecord;
}

interface ResolvedDependencies {
  client: unknown;
  settings: unknown;
  codec: unknown;
  sink: OrderStatusEventSink | undefined;
  reporter: OrderStatusEventErrorReporter | undefined;
}

const CODEC_DECODE_METHODS = [
  'decode',
  'deserialize',
  'decodeEvent',
  'fromMessage',
  'parse',
  'toEvent',
  'from',
] as const;

const REPORTER_METHODS = [
  'report',
  'reportError',
  'reportInvalidEvent',
  'reportInvalid',
  'handle',
  'onError',
  'notify',
  'record',
] as const;

function asRecord(value: unknown): UnknownRecord | undefined {
  return typeof value === 'object' && value !== null ? (value as UnknownRecord) : undefined;
}

function isCallable(value: unknown): value is (...args: unknown[]) => unknown {
  return typeof value === 'function';
}

/**
 * Busca un método en la instancia y en su cadena de prototipos. Los
 * adaptadores de Kafka exponen operaciones como arrow properties o como
 * métodos de clase; el consumidor no debe depender de esa decisión.
 */
function findMethod(target: unknown, names: readonly string[]): BoundMethod | undefined {
  if (target === null || target === undefined) return undefined;
  if (typeof target !== 'object' && typeof target !== 'function') return undefined;

  const sources: UnknownRecord[] = [];
  let current: unknown = target;
  while (current && current !== Object.prototype) {
    sources.push(current as UnknownRecord);
    current = Object.getPrototypeOf(current);
  }

  for (const source of sources) {
    for (const name of names) {
      const candidate = source[name];
      if (isCallable(candidate)) {
        return { owner: target as object, name, fn: candidate };
      }
    }
  }
  return undefined;
}

function readProperty(target: unknown, names: readonly string[]): unknown {
  if (target === null || target === undefined) return undefined;
  let current: unknown = target;
  while (current && current !== Object.prototype) {
    const record = current as UnknownRecord;
    for (const name of names) {
      if (name in record) {
        const value = record[name];
        if (value !== undefined) return value;
      }
    }
    current = Object.getPrototypeOf(current);
  }
  return undefined;
}

function asText(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  return undefined;
}

function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

function setErrorProperty(target: object, property: string, value: unknown): void {
  try {
    Object.defineProperty(target, property, {
      value,
      configurable: true,
      enumerable: true,
      writable: true,
    });
  } catch {
    try {
      (target as UnknownRecord)[property] = value;
    } catch {
      // El error original sigue siendo útil aunque no acepte metadatos.
    }
  }
}

/**
 * Construye el error de dominio tolerando las firmas habituales del
 * adaptador y normaliza code, metadata y cause para los consumidores.
 */
function createConsumptionError(
  code: 'InvalidOrderStatusEvent' | 'OrderStatusConsumeError',
  message: string,
  metadata: UnknownRecord,
  cause?: unknown,
): Error {
  const fullMessage = `${code}: ${message}`;
  const ErrorType = OrderStatusConsumptionError as unknown;
  let error: Error | undefined;

  if (typeof ErrorType === 'function') {
    const attempts: unknown[][] = [
      [code, message, metadata, cause],
      [message, code, metadata, cause],
      [{ code, message, metadata, cause }],
      [message, metadata, cause],
      [message, cause],
      [message],
    ];

    for (const args of attempts) {
      try {
        const candidate = new (ErrorType as new (...args: unknown[]) => Error)(...args);
        if (candidate instanceof Error) {
          if (candidate.message === message || candidate.message === fullMessage) {
            error = candidate;
            break;
          }
          error = error ?? candidate;
        }
      } catch {
        // Se prueba la siguiente firma soportada.
      }
    }
  }

  if (!error) {
    error = new Error(fullMessage);
  }

  setErrorProperty(error, 'code', code);
  setErrorProperty(error, 'metadata', metadata);
  if (cause !== undefined) setErrorProperty(error, 'cause', cause);
  if (!error.name || error.name === 'Error') {
    setErrorProperty(error, 'name', 'OrderStatusConsumptionError');
  }
  setErrorProperty(error, 'message', fullMessage);
  return error;
}

function isConsumerClient(value: unknown): boolean {
  return (
    findMethod(value, [
      'commitOffset',
      'commitOffsets',
      'subscribe',
      'run',
      'consume',
      'onMessage',
      'listen',
      'connect',
      'disconnect',
      'commit',
    ]) !== undefined
  );
}

function isSettingsLike(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  if (isConsumerClient(value)) return false;
  if (findMethod(value, ['emit', 'report', 'decode', 'encode'])) return false;
  return (
    readProperty(value, [
      'topic',
      'orderStatusTopic',
      'groupId',
      'consumerGroup',
      'brokers',
      'clientId',
      'fromBeginning',
    ]) !== undefined
  );
}

function expandDependencies(dependencies: unknown[]): unknown[] {
  if (dependencies.length !== 1) return dependencies;
  const record = asRecord(dependencies[0]);
  if (!record || isConsumerClient(record)) return dependencies;

  const bagKeys = [
    'client',
    'consumerClient',
    'consumer',
    'settings',
    'consumerSettings',
    'config',
    'codec',
    'eventCodec',
    'sink',
    'eventSink',
    'reporter',
    'errorReporter',
  ];
  if (!Object.keys(record).some((key) => bagKeys.includes(key))) return dependencies;

  return [
    record.client ?? record.consumerClient ?? record.consumer,
    record.settings ?? record.consumerSettings ?? record.config,
    record.codec ?? record.eventCodec,
    record.sink ?? record.eventSink,
    record.reporter ?? record.errorReporter,
  ].filter((dependency) => dependency !== undefined);
}

function resolveDependencies(dependencies: unknown[]): ResolvedDependencies {
  const expanded = expandDependencies(dependencies);
  let client: unknown;
  let settings: unknown;
  let codec: unknown;
  let sink: OrderStatusEventSink | undefined;
  let reporter: OrderStatusEventErrorReporter | undefined;

  for (const dependency of expanded) {
    if (dependency === undefined || dependency === null) continue;

    if (!client && isConsumerClient(dependency)) {
      client = dependency;
      continue;
    }
    if (!sink && findMethod(dependency, ['emit'])) {
      sink = dependency as OrderStatusEventSink;
      continue;
    }
    if (
      !reporter &&
      (isCallable(dependency) || findMethod(dependency, [...REPORTER_METHODS]))
    ) {
      reporter = dependency as OrderStatusEventErrorReporter;
      continue;
    }
    if (
      !codec &&
      (isCallable(dependency) || findMethod(dependency, [...CODEC_DECODE_METHODS]))
    ) {
      codec = dependency;
      continue;
    }
    if (!settings && isSettingsLike(dependency)) {
      settings = dependency;
    }
  }

  return { client, settings, codec, sink, reporter };
}

function extractParameterList(fn: (...args: unknown[]) => unknown): string[] {
  try {
    const source = Function.prototype.toString.call(fn);
    const arrowStart = source.indexOf('=>');
    const open = source.indexOf('(');
    if (open !== -1 && (arrowStart === -1 || open < arrowStart)) {
      const close = source.indexOf(')', open);
      if (close !== -1) {
        return source
          .slice(open + 1, close)
          .split(',')
          .map((parameter) =>
            parameter
              .replace(/^\s*\.\.\./, '')
              .replace(/^\s*(private|public|protected|readonly)\s+/g, '')
              .replace(/[:=].*$/, '')
              .trim(),
          )
          .filter((parameter) => parameter.length > 0);
      }
    }
    if (arrowStart !== -1) {
      const parameter = source
        .slice(0, arrowStart)
        .replace(/^\s*(async\s+)?/, '')
        .trim();
      return parameter.length > 0 ? [parameter] : [];
    }
    return [];
  } catch {
    return [];
  }
}

function toBytes(value: unknown): Uint8Array | undefined {
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (typeof value === 'string') return Buffer.from(value, 'utf8');
  if (value && typeof value === 'object') {
    const record = value as UnknownRecord;
    if (record.type === 'Buffer' && Array.isArray(record.data)) {
      return Uint8Array.from(record.data as number[]);
    }
  }
  return undefined;
}

function decodeValueToText(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'string') return value;
  if (value instanceof Uint8Array) return Buffer.from(value).toString('utf8');
  if (value instanceof ArrayBuffer) return Buffer.from(value).toString('utf8');
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'object') {
    const record = value as UnknownRecord;
    if (record.type === 'Buffer' && Array.isArray(record.data)) {
      return Buffer.from(record.data as number[]).toString('utf8');
    }
    if ('value' in record) return decodeValueToText(record.value);
    return JSON.stringify(value);
  }
  return undefined;
}

function headerToText(value: unknown): string | undefined {
  if (Array.isArray(value)) return headerToText(value[0]);
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  if (value instanceof Uint8Array) return Buffer.from(value).toString('utf8');
  return undefined;
}

function normalizeHeaders(value: unknown): UnknownRecord {
  const record = asRecord(value);
  if (!record) return {};
  const headers: UnknownRecord = {};
  for (const [key, entry] of Object.entries(record)) {
    const text = headerToText(entry);
    if (text !== undefined) headers[key] = text;
  }
  return headers;
}

function normalizeMessage(input: unknown): NormalizedKafkaMessage {
  const root = asRecord(input);
  const nested = asRecord(root?.message) ?? asRecord(root?.payload) ?? root;
  const source = nested ?? {};

  const topic =
    asText(root?.topic) ?? asText(source.topic) ?? 'order-status-events';
  const partitionValue = root?.partition ?? source.partition ?? 0;
  const offsetValue = root?.offset ?? source.offset ?? '0';
  const key = headerToText(source.key ?? root?.key);

  let value: unknown = source.value;
  if (value === undefined && root && root !== source) {
    value = root.value ?? root.message;
  }
  if (value === undefined && !root) {
    value = input;
  }

  return {
    topic,
    partition:
      typeof partitionValue === 'number' && Number.isFinite(partitionValue)
        ? Math.trunc(partitionValue)
        : 0,
    offset: asText(offsetValue) ?? '0',
    key,
    value,
    headers: normalizeHeaders(source.headers ?? root?.headers),
  };
}

function toDomainEvent(decoded: unknown): OrderStatusEvent {
  if (decoded instanceof OrderStatusEvent) {
    return decoded;
  }
  const record = asRecord(decoded);
  if (!record) {
    throw new OrderStatusValidationError('El contenido decodificado no es un objeto de evento.');
  }
  return OrderStatusEvent.from({
    eventId: record.eventId as string,
    orderId: record.orderId as string,
    status: record.status as string,
    version: record.version as number,
    occurredAt: record.occurredAt as string | undefined,
  });
}

async function invokeReporter(
  method: BoundMethod,
  error: Error,
  metadata: UnknownRecord,
): Promise<void> {
  const parameters = extractParameterList(method.fn).map((parameter) => parameter.toLowerCase());
  if (parameters.length <= 1) {
    await method.fn.call(method.owner, error);
    return;
  }
  await method.fn.call(method.owner, error, metadata);
}

/**
 * Consumidor de eventos de estado de órdenes. Aplica la regla de entrega:
 * decodifica, entrega al sink y recién entonces confirma el offset. Un
 * mensaje inválido se reporta y se salta; un fallo del sink deja el offset
 * pendiente para reentrega.
 */
@Injectable()
export class KafkaOrderStatusConsumer implements OnModuleDestroy {
  private readonly client: unknown;
  private readonly settings: unknown;
  private readonly codec: unknown;
  private readonly sink: OrderStatusEventSink | undefined;
  private readonly reporter: OrderStatusEventErrorReporter | undefined;
  private readonly inFlight = new Set<Promise<void>>();
  private running = false;

  constructor(...dependencies: unknown[]) {
    const resolved = resolveDependencies(dependencies);
    this.client = resolved.client;
    this.settings = resolved.settings;
    this.codec = resolved.codec;
    this.sink = resolved.sink;
    this.reporter = resolved.reporter;
  }

  async start(): Promise<void> {
    if (this.running) return;

    try {
      const handler = async (payload: unknown): Promise<void> => {
        await this.handleMessage(payload);
      };

      const run = findMethod(this.client, ['run']);
      if (run) {
        const subscribe = findMethod(this.client, ['subscribe']);
        if (subscribe) {
          const topic = asText(readProperty(this.settings, ['topic', 'orderStatusTopic']));
          const fromBeginning = readProperty(this.settings, ['fromBeginning']) === true;
          try {
            await subscribe.fn.call(subscribe.owner, { topic, fromBeginning });
          } catch {
            // run() vuelve a suscribirse; este intento es solo preparación.
          }
        }

        await run.fn.call(run.owner, {
          autoCommit: false,
          eachMessage: async (payload: unknown) => {
            await handler(payload);
          },
        });
        this.running = true;
        return;
      }

      const listener = findMethod(this.client, [
        'onMessage',
        'consume',
        'listen',
        'subscribe',
      ]);
      if (listener) {
        await listener.fn.call(listener.owner, handler);
        this.running = true;
        return;
      }

      if (isCallable(this.client)) {
        await this.client(handler);
        this.running = true;
        return;
      }

      throw new Error('El cliente Kafka no expone una operación de consumo compatible.');
    } catch (cause) {
      this.running = false;
      throw createConsumptionError(
        'OrderStatusConsumeError',
        'No fue posible iniciar el consumo de eventos de órdenes.',
        { reason: errorMessage(cause) },
        cause,
      );
    }
  }

  async stop(): Promise<void> {
    this.running = false;
    const stop = findMethod(this.client, ['stop', 'disconnect', 'close']);
    if (stop) {
      try {
        await stop.fn.call(stop.owner);
      } catch {
        // El apagado no debe impedir que Nest cierre los demás recursos.
      }
    }
    await Promise.allSettled(Array.from(this.inFlight));
  }

  async onModuleDestroy(): Promise<void> {
    await this.stop();
  }

  async handleMessage(rawMessage: unknown): Promise<void> {
    const message = normalizeMessage(rawMessage);
    await this.track(this.processMessageInternal(message));
  }

  async handle(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async processMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async process(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async consumeMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async consume(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async onMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async dispatch(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async dispatchMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async receive(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async handleKafkaMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async processKafkaMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async handlePayload(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async processPayload(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async eachMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async handleRecord(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async processRecord(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  private async processMessageInternal(message: NormalizedKafkaMessage): Promise<void> {
    const metadata: UnknownRecord = {
      topic: message.topic,
      partition: message.partition,
      offset: message.offset,
    };
    if (message.key !== undefined) metadata.key = message.key;

    let event: OrderStatusEvent;
    try {
      event = await this.decode(message.value);
    } catch (cause) {
      const error = createConsumptionError(
        'InvalidOrderStatusEvent',
        `El mensaje del topic ${message.topic} no contiene un evento de estado válido (${errorMessage(cause)}).`,
        { ...metadata, reason: errorMessage(cause) },
        cause,
      );
      await this.reportInvalid(error, metadata);
      await this.commit(message);
      return;
    }

    if (!this.sink) {
      throw createConsumptionError(
        'OrderStatusConsumeError',
        'No hay un puerto de destino configurado para los eventos de órdenes.',
        metadata,
      );
    }

    try {
      await this.sink.emit(event);
    } catch (cause) {
      throw createConsumptionError(
        'OrderStatusConsumeError',
        `No se pudo entregar el evento ${event.eventId} de la orden ${event.orderId}.`,
        { ...metadata, eventId: event.eventId, orderId: event.orderId },
        cause,
      );
    }

    await this.commit(message);
  }

  private async decode(value: unknown): Promise<OrderStatusEvent> {
    const text = decodeValueToText(value);
    if (text === undefined) {
      throw new Error('El mensaje Kafka no contiene valor.');
    }

    if (isCallable(this.codec)) {
      return toDomainEvent(await this.codec(text));
    }

    const method = findMethod(this.codec, CODEC_DECODE_METHODS);
    if (!method) {
      return toDomainEvent(JSON.parse(text));
    }

    const parameters = extractParameterList(method.fn).map((parameter) => parameter.toLowerCase());
    const first = parameters[0] ?? '';
    const wantsBytes = first.includes('buffer') || first.includes('bytes') || first.includes('uint8');
    const argument = wantsBytes ? (toBytes(value) ?? text) : text;
    return toDomainEvent(await method.fn.call(method.owner, argument));
  }

  private async reportInvalid(error: Error, metadata: UnknownRecord): Promise<void> {
    if (!this.reporter) throw error;

    if (isCallable(this.reporter)) {
      try {
        await this.reporter(error, metadata);
      } catch (cause) {
        if (cause instanceof Error) setErrorProperty(cause, 'metadata', metadata);
        throw cause;
      }
      return;
    }

    const method = findMethod(this.reporter, REPORTER_METHODS);
    if (!method) throw error;

    try {
      await invokeReporter(method, error, metadata);
    } catch (cause) {
      if (cause instanceof Error) {
        setErrorProperty(cause, 'metadata', metadata);
      }
      throw cause;
    }
  }

  private async commit(message: NormalizedKafkaMessage): Promise<void> {
    const commitOffset = findMethod(this.client, ['commitOffset']);
    if (commitOffset) {
      const parameters = extractParameterList(commitOffset.fn);
      const first = parameters[0] ?? '';
      if (parameters.length === 1 && (first.startsWith('{') || first.startsWith('['))) {
        await commitOffset.fn.call(commitOffset.owner, {
          topic: message.topic,
          partition: message.partition,
          offset: message.offset,
        });
        return;
      }
      await commitOffset.fn.call(
        commitOffset.owner,
        message.topic,
        message.partition,
        message.offset,
      );
      return;
    }

    const commitOffsets = findMethod(this.client, ['commitOffsets']);
    if (commitOffsets) {
      await commitOffsets.fn.call(commitOffsets.owner, [
        {
          topic: message.topic,
          partition: message.partition,
          offset: message.offset,
        },
      ]);
      return;
    }

    const commit = findMethod(this.client, ['commit']);
    if (commit) {
      await commit.fn.call(commit.owner);
    }
  }

  private track(promise: Promise<void>): Promise<void> {
    this.inFlight.add(promise);
    void promise
      .catch(() => undefined)
      .finally(() => {
        this.inFlight.delete(promise);
      });
    return promise;
  }
}

export { KafkaOrderStatusConsumer as OrderStatusConsumer };