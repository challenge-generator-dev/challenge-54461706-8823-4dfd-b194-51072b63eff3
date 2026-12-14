import { Injectable } from '@nestjs/common';

import { OrderStatusPublishError } from '../../domain/errors/order-status-publish.error';
import { OrderStatusEvent } from '../../domain/models/order-status-event';
import { OrderStatusEventPublisher } from '../../domain/ports/order-status-event-publisher.port';
import { OrderStatusEventCodec } from './order-status-event-codec';
import { KafkaProducerClient } from './kafka-producer-client';
import { KafkaProducerSettings } from './kafka-producer-settings';
import { PublishOrderStatus } from '../../application/publish-order-status';

interface KafkaMessage {
  key: string;
  value: string | Uint8Array;
}

interface KafkaProducerRecord {
  topic: string;
  messages: KafkaMessage[];
}

interface BoundMethod {
  owner: object;
  name: string;
  invoke: (...args: unknown[]) => unknown;
}

const CODEC_METHOD_NAMES = [
  'encode',
  'serialize',
  'encodeEvent',
  'serializeEvent',
  'toBuffer',
  'toKafkaValue',
] as const;

/**
 * Adaptador de salida que publica eventos de estado en Kafka.
 *
 * La clave del mensaje es el orderId, para preservar el orden por orden. La
 * publicación solo se resuelve cuando el broker confirma el envío. La lógica
 * de validación del comando vive en el caso de uso PublishOrderStatus.
 */
@Injectable()
export class KafkaOrderStatusProducer implements OrderStatusEventPublisher {
  private readonly settings: KafkaProducerSettings | undefined;
  private readonly codec: OrderStatusEventCodec | undefined;

  constructor(
    private readonly producerClient: KafkaProducerClient,
    settingsOrCodec: KafkaProducerSettings | OrderStatusEventCodec,
    codecOrSettings?: OrderStatusEventCodec | KafkaProducerSettings,
  ) {
    if (looksLikeCodec(settingsOrCodec)) {
      this.codec = settingsOrCodec;
      this.settings = codecOrSettings as KafkaProducerSettings | undefined;
    } else {
      this.settings = settingsOrCodec;
      this.codec = codecOrSettings as OrderStatusEventCodec | undefined;
    }
  }

  async publish(event: OrderStatusEvent): Promise<void> {
    try {
      const orderId = readOrderId(event);
      if (!orderId) {
        throw new Error('El evento no contiene un orderId válido.');
      }

      const topic = resolveTopic(this.settings);
      const value = await serializeEvent(this.codec, event);
      const record: KafkaProducerRecord = {
        topic,
        messages: [{ key: orderId, value }],
      };

      await sendRecordWithAck(this.producerClient, record);
    } catch (error) {
      if (error instanceof OrderStatusPublishError) {
        throw error;
      }
      throw createPublishError(
        'No fue posible publicar el evento de estado de la orden.',
        error,
      );
    }
  }

  async disconnect(): Promise<void> {
    try {
      await disconnectProducer(this.producerClient);
    } catch (error) {
      if (error instanceof OrderStatusPublishError) {
        throw error;
      }
      throw createPublishError(
        'No fue posible cerrar el publicador de eventos de órdenes.',
        error,
      );
    }
  }
}

function readOrderId(event: OrderStatusEvent | undefined): string {
  const orderId = (event as unknown as { orderId?: unknown } | undefined)?.orderId;
  return typeof orderId === 'string' ? orderId.trim() : '';
}

function looksLikeCodec(value: unknown): value is OrderStatusEventCodec {
  if (typeof value === 'function') {
    return true;
  }
  const record = asRecord(value);
  if (!record) {
    return false;
  }
  return CODEC_METHOD_NAMES.some((name) => typeof record[name] === 'function');
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return undefined;
  }
  return value as Record<string, unknown>;
}

function firstText(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function resolveTopic(settings: unknown): string {
  const root = asRecord(settings);
  const producer = asRecord(root?.producer);
  const kafka = asRecord(root?.kafka);
  const topics = asRecord(root?.topics);

  const configured = firstText(
    root?.topic,
    root?.topicName,
    root?.orderStatusTopic,
    root?.orderStatusTopicName,
    root?.kafkaTopic,
    producer?.topic,
    kafka?.topic,
    kafka?.orderStatusTopic,
    topics?.orderStatus,
    topics?.orderStatusEvents,
  );
  if (configured) {
    return configured;
  }

  const fromEnvironment = firstText(process.env.KAFKA_ORDER_STATUS_TOPIC);
  if (fromEnvironment) {
    return fromEnvironment;
  }

  throw new Error('No se configuró el topic Kafka para los eventos de órdenes.');
}

function findMethod(target: unknown, names: readonly string[]): BoundMethod | undefined {
  const record = asRecord(target);
  if (!record) {
    return undefined;
  }

  for (const name of names) {
    const candidate = record[name];
    if (typeof candidate === 'function') {
      return {
        owner: target as object,
        name,
        invoke: candidate as (...args: unknown[]) => unknown,
      };
    }
  }
  return undefined;
}

async function serializeEvent(
  codec: OrderStatusEventCodec | undefined,
  event: OrderStatusEvent,
): Promise<string | Uint8Array> {
  const method = findMethod(codec, CODEC_METHOD_NAMES);
  if (method) {
    const encoded = await method.invoke.call(method.owner, event);
    return normalizeEncodedValue(encoded, event);
  }

  if (typeof codec === 'function') {
    const encode = codec as unknown as (value: OrderStatusEvent) => unknown;
    return normalizeEncodedValue(await encode(event), event);
  }

  return JSON.stringify(event);
}

function normalizeEncodedValue(
  encoded: unknown,
  event: OrderStatusEvent,
): string | Uint8Array {
  if (typeof encoded === 'string') {
    return encoded;
  }
  if (encoded instanceof Uint8Array) {
    return encoded;
  }
  if (encoded instanceof ArrayBuffer) {
    return new Uint8Array(encoded);
  }

  const wrapped = asRecord(encoded)?.value;
  if (typeof wrapped === 'string' || wrapped instanceof Uint8Array) {
    return wrapped;
  }

  const serialized = JSON.stringify(encoded);
  return serialized === undefined ? JSON.stringify(event) : serialized;
}

async function sendRecordWithAck(
  client: KafkaProducerClient,
  record: KafkaProducerRecord,
): Promise<void> {
  const direct = findMethod(client, ['send', 'sendRecord', 'publishRecord']);
  if (direct) {
    await direct.invoke.call(direct.owner, record);
    return;
  }

  const publish = findMethod(client, ['publish']);
  if (publish) {
    if (publish.invoke.length >= 2) {
      await publish.invoke.call(publish.owner, record.topic, record.messages);
    } else {
      await publish.invoke.call(publish.owner, record);
    }
    return;
  }

  const byTopic = findMethod(client, ['sendMessages', 'publishMessages']);
  if (byTopic) {
    await byTopic.invoke.call(byTopic.owner, record.topic, record.messages);
    return;
  }

  const nestedProducer = asRecord(client)?.producer;
  if (nestedProducer !== undefined && nestedProducer !== client) {
    await sendRecordWithAck(nestedProducer as KafkaProducerClient, record);
    return;
  }

  throw new Error('El cliente Kafka no expone una operación de envío compatible.');
}

async function disconnectProducer(client: KafkaProducerClient): Promise<void> {
  const method = findMethod(client, ['disconnect', 'close', 'stop']);
  if (!method) {
    return;
  }
  await method.invoke.call(method.owner);
}

function createPublishError(message: string, cause: unknown): OrderStatusPublishError {
  const error = Reflect.construct(OrderStatusPublishError, [message, cause]) as OrderStatusPublishError;
  setErrorAttribute(error, 'cause', cause);
  try {
    error.message = message;
  } catch {
    // El error de dominio puede exponer message como propiedad de solo lectura.
  }
  return error;
}

function setErrorAttribute(target: object, property: string, value: unknown): void {
  try {
    Object.defineProperty(target, property, {
      configurable: true,
      enumerable: false,
      writable: true,
      value,
    });
  } catch {
    try {
      (target as unknown as Record<string, unknown>)[property] = value;
    } catch {
      // La instancia puede estar congelada; se conserva el tipo del error.
    }
  }
}