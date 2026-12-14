import { Logger } from '@nestjs/common';
import { OrderStatusConsumptionError } from '../../domain/errors/order-status-consumption.error';
import { OrderStatusEventErrorReporter } from '../../domain/ports/order-status-event-error-reporter.port';

type UnknownRecord = Record<string, unknown>;

export interface ConsumptionErrorLogger {
  error(entry: unknown): void;
}

export interface LoggingOrderStatusEventErrorReporterOptions {
  logger?: ConsumptionErrorLogger;
  context?: string;
}

const DEFAULT_LOGGER_CONTEXT = 'OrderStatusConsumer';
const DEFAULT_ERROR_CODE = 'ORDER_STATUS_CONSUMPTION_ERROR';
const SENSITIVE_FIELD = /(password|secret|token|authorization|credential)/i;

function isObjectLike(value: unknown): value is object {
  return (
    (typeof value === 'object' && value !== null) || typeof value === 'function'
  );
}

function asRecord(value: unknown): UnknownRecord {
  return isObjectLike(value) ? (value as UnknownRecord) : {};
}

function readMember(source: unknown, key: string): unknown {
  if (!isObjectLike(source)) {
    return undefined;
  }

  let current: unknown = source;
  while (current !== null && current !== undefined && current !== Object.prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(current, key);
    if (descriptor) {
      if ('value' in descriptor) {
        return descriptor.value;
      }
      if (descriptor.get) {
        try {
          return descriptor.get.call(source);
        } catch {
          return undefined;
        }
      }
    }
    current = Object.getPrototypeOf(current);
  }

  return undefined;
}

function toText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : undefined;
  }
  if (typeof value === 'number' || typeof value === 'bigint') {
    return String(value);
  }
  return undefined;
}

function firstText(...values: unknown[]): string | undefined {
  for (const value of values) {
    const text = toText(value);
    if (text !== undefined) {
      return text;
    }
  }
  return undefined;
}

function toInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : undefined;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isInteger(parsed) ? parsed : undefined;
  }
  return undefined;
}

function firstRecord(...values: unknown[]): UnknownRecord | undefined {
  for (const value of values) {
    if (isObjectLike(value) && !Array.isArray(value) && !(value instanceof Error)) {
      return value as UnknownRecord;
    }
  }
  return undefined;
}

function normalizeValue(
  value: unknown,
  depth = 0,
  seen = new WeakSet<object>(),
): unknown {
  if (
    value === undefined ||
    value === null ||
    typeof value === 'boolean' ||
    typeof value === 'number'
  ) {
    return value;
  }
  if (typeof value === 'bigint') {
    return value.toString();
  }
  if (typeof value === 'string') {
    return value.length > 4000 ? `${value.slice(0, 4000)}…` : value;
  }
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value.toISOString() : String(value);
  }
  if (Buffer.isBuffer(value)) {
    return {
      type: 'Buffer',
      size: value.length,
      text: value.toString('utf8').slice(0, 1000),
    };
  }
  if (value instanceof Error) {
    return compact({
      name: value.name,
      message: value.message,
      stack: value.stack,
      code: toText(readMember(value, 'code')),
      cause: normalizeValue(readMember(value, 'cause'), depth + 1, seen),
    });
  }
  if (!isObjectLike(value)) {
    return String(value);
  }
  if (seen.has(value)) {
    return '[Circular]';
  }
  if (depth >= 3) {
    return '[Object]';
  }

  seen.add(value);

  if (Array.isArray(value)) {
    return value
      .slice(0, 25)
      .map((item) => normalizeValue(item, depth + 1, seen));
  }

  const normalized: UnknownRecord = {};
  for (const [key, entry] of Object.entries(asRecord(value)).slice(0, 40)) {
    if (SENSITIVE_FIELD.test(key)) {
      normalized[key] = '[REDACTED]';
      continue;
    }
    normalized[key] = normalizeValue(entry, depth + 1, seen);
  }
  return normalized;
}

function compact(values: UnknownRecord): UnknownRecord {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  );
}

function messageOf(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return (
    firstText(readMember(error, 'message'), readMember(error, 'reason')) ??
    'Error desconocido durante el consumo.'
  );
}

/**
 * Adaptador de observabilidad para errores de consumo. Construye una entrada
 * plana y serializable para que los campos de correlación de Kafka queden
 * disponibles sin acoplar el dominio al formato del logger.
 */
export class LoggingOrderStatusEventErrorReporter
  implements OrderStatusEventErrorReporter
{
  private readonly logger: ConsumptionErrorLogger;
  private readonly context: string;

  constructor(logger?: ConsumptionErrorLogger, context?: string);
  constructor(context?: string, logger?: ConsumptionErrorLogger);
  constructor(options?: LoggingOrderStatusEventErrorReporterOptions);
  constructor(
    loggerOrContextOrOptions:
      | ConsumptionErrorLogger
      | string
      | LoggingOrderStatusEventErrorReporterOptions = {},
    contextOrLogger: string | ConsumptionErrorLogger = DEFAULT_LOGGER_CONTEXT,
  ) {
    let logger: ConsumptionErrorLogger | undefined;
    let context = DEFAULT_LOGGER_CONTEXT;

    if (typeof loggerOrContextOrOptions === 'string') {
      context = loggerOrContextOrOptions;
      if (typeof contextOrLogger !== 'string') {
        logger = contextOrLogger;
      }
    } else if (
      isObjectLike(loggerOrContextOrOptions) &&
      typeof readMember(loggerOrContextOrOptions, 'error') === 'function'
    ) {
      logger = loggerOrContextOrOptions as ConsumptionErrorLogger;
      if (typeof contextOrLogger === 'string') {
        context = contextOrLogger;
      }
    } else {
      const options = loggerOrContextOrOptions as LoggingOrderStatusEventErrorReporterOptions;
      logger = options.logger;
      context = options.context ?? context;
    }

    this.context = context;
    this.logger = logger ?? new Logger(context);
  }

  async report(
    error: OrderStatusConsumptionError,
    context?: unknown,
    ...details: unknown[]
  ): Promise<void> {
    const entry = this.buildEntry(error, context, details);
    this.logger.error(entry);
  }

  async reportError(
    error: OrderStatusConsumptionError,
    context?: unknown,
    ...details: unknown[]
  ): Promise<void> {
    await this.report(error, context, ...details);
  }

  async reportConsumptionError(
    error: OrderStatusConsumptionError,
    context?: unknown,
    ...details: unknown[]
  ): Promise<void> {
    await this.report(error, context, ...details);
  }

  private buildEntry(
    error: OrderStatusConsumptionError,
    context: unknown,
    details: unknown[],
  ): UnknownRecord {
    const errorRecord = asRecord(error);
    const contextRecord = asRecord(context);
    const errorContext = firstRecord(
      readMember(error, 'context'),
      readMember(error, 'details'),
    );
    const metadata = firstRecord(
      readMember(error, 'metadata'),
      readMember(errorContext, 'metadata'),
      readMember(contextRecord, 'metadata'),
    );
    const kafkaMessage = firstRecord(
      readMember(contextRecord, 'message'),
      readMember(contextRecord, 'kafkaMessage'),
      readMember(errorContext, 'message'),
    );

    const name =
      firstText(readMember(error, 'name'), errorRecord.name) ??
      'OrderStatusConsumptionError';
    const message = messageOf(error);
    const code =
      firstText(readMember(error, 'code'), errorRecord.code) ??
      DEFAULT_ERROR_CODE;
    const stack =
      error instanceof Error
        ? error.stack
        : firstText(readMember(error, 'stack'));

    const topic = firstText(
      readMember(contextRecord, 'topic'),
      readMember(kafkaMessage, 'topic'),
      readMember(errorContext, 'topic'),
      readMember(metadata, 'topic'),
    );
    const partition =
      toInteger(readMember(contextRecord, 'partition')) ??
      toInteger(readMember(kafkaMessage, 'partition')) ??
      toInteger(readMember(errorContext, 'partition')) ??
      toInteger(readMember(metadata, 'partition'));
    const offset = firstText(
      readMember(contextRecord, 'offset'),
      readMember(kafkaMessage, 'offset'),
      readMember(errorContext, 'offset'),
      readMember(metadata, 'offset'),
    );
    const eventId = firstText(
      readMember(contextRecord, 'eventId'),
      readMember(errorContext, 'eventId'),
      readMember(metadata, 'eventId'),
    );
    const orderId = firstText(
      readMember(contextRecord, 'orderId'),
      readMember(errorContext, 'orderId'),
      readMember(metadata, 'orderId'),
    );
    const operation = firstText(
      readMember(contextRecord, 'operation'),
      readMember(errorContext, 'operation'),
      readMember(metadata, 'operation'),
    );
    const key =
      readMember(contextRecord, 'key') ??
      readMember(kafkaMessage, 'key') ??
      readMember(errorContext, 'key');
    const rawMessage =
      readMember(contextRecord, 'rawMessage') ??
      readMember(contextRecord, 'payload') ??
      readMember(kafkaMessage, 'value');
    const cause = readMember(error, 'cause') ?? errorRecord.cause;

    return compact({
      timestamp: new Date().toISOString(),
      level: 'error',
      event: 'order_status_consumption_failed',
      component: this.context,
      message,
      code,
      errorName: name,
      operation,
      topic,
      partition,
      offset,
      key: normalizeValue(key),
      eventId,
      orderId,
      stack,
      cause: normalizeValue(cause),
      error: compact({ name, message, code, stack }),
      metadata: normalizeValue(metadata),
      context: normalizeValue(context),
      rawMessage: normalizeValue(rawMessage),
      details: details.length > 0 ? normalizeValue(details) : undefined,
    });
  }
}

export default LoggingOrderStatusEventErrorReporter;