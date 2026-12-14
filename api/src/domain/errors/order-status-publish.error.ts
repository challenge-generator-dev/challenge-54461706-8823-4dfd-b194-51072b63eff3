export const ORDER_STATUS_PUBLISH_ERROR_CODE = 'ORDER_STATUS_PUBLISH_ERROR';
export const ORDER_STATUS_PUBLISH_FAILED = ORDER_STATUS_PUBLISH_ERROR_CODE;

export type OrderStatusPublishErrorCode =
  | typeof ORDER_STATUS_PUBLISH_ERROR_CODE
  | 'ORDER_STATUS_PUBLISH_FAILED'
  | 'KAFKA_PRODUCER_UNAVAILABLE'
  | 'KAFKA_PUBLISH_TIMEOUT'
  | 'KAFKA_PUBLISH_REJECTED'
  | (string & {});

export interface OrderStatusPublishErrorOptions {
  readonly message?: string;
  readonly code?: OrderStatusPublishErrorCode;
  readonly cause?: unknown;
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly retryable?: boolean;
  readonly brokerCode?: string | number;
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface OrderStatusPublishErrorSnapshot {
  readonly name: string;
  readonly message: string;
  readonly code: string;
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly retryable: boolean;
  readonly brokerCode?: string | number;
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;
}

type UnknownRecord = Record<string, unknown>;

interface NormalizedPublishError {
  message: string;
  code: string;
  topic?: string;
  eventId?: string;
  orderId?: string;
  retryable: boolean;
  brokerCode?: string | number;
  details?: unknown;
  metadata?: Readonly<Record<string, unknown>>;
  cause?: unknown;
}

const DEFAULT_MESSAGE = 'No fue posible confirmar la publicación del evento de estado de la orden.';
const OPTION_KEYS = new Set([
  'message',
  'code',
  'cause',
  'topic',
  'eventId',
  'orderId',
  'retryable',
  'brokerCode',
  'details',
  'metadata',
]);

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Error);
}

function nonEmptyText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function isCodeLike(value: string): boolean {
  return /^[A-Z][A-Z0-9_.:-]{2,}$/.test(value);
}

function isBrokerCode(value: unknown): value is string | number {
  return typeof value === 'string' || typeof value === 'number';
}

function hasOptionShape(value: UnknownRecord): boolean {
  return Object.keys(value).some((key) => OPTION_KEYS.has(key));
}

function extractEventIdentity(value: UnknownRecord): { eventId?: string; orderId?: string } {
  return {
    eventId: nonEmptyText(value.eventId),
    orderId: nonEmptyText(value.orderId),
  };
}

/**
 * Normaliza las distintas formas en que un adaptador puede reportar un fallo:
 * error original, código del broker, metadatos del topic o una combinación de
 * ellos. Nunca se conserva información sensible del cliente en el mensaje.
 */
function normalizeArguments(primary: unknown, context: readonly unknown[]): NormalizedPublishError {
  const args: unknown[] = [primary, ...context];
  let message = DEFAULT_MESSAGE;
  let code: string = ORDER_STATUS_PUBLISH_ERROR_CODE;
  let topic: string | undefined;
  let eventId: string | undefined;
  let orderId: string | undefined;
  let retryable = false;
  let brokerCode: string | number | undefined;
  let details: unknown;
  let metadata: Readonly<Record<string, unknown>> | undefined;
  let cause: unknown;
  let startAt = 0;
  let codeWasExplicit = false;

  if (typeof primary === 'string') {
    const second = context[0];
    if (isCodeLike(primary) && typeof second === 'string') {
      code = primary;
      codeWasExplicit = true;
      message = second;
      startAt = 2;
    } else {
      message = primary;
      startAt = 1;
    }
  } else if (primary instanceof Error) {
    message = primary.message || DEFAULT_MESSAGE;
    cause = primary;
    startAt = 1;
  }

  for (let index = startAt; index < args.length; index += 1) {
    const argument = args[index];

    if (typeof argument === 'string') {
      if (!codeWasExplicit && isCodeLike(argument)) {
        code = argument;
        codeWasExplicit = true;
      } else if (topic === undefined) {
        topic = argument;
      } else if (message === DEFAULT_MESSAGE) {
        message = argument;
      }
      continue;
    }

    if (argument instanceof Error) {
      cause = cause ?? argument;
      continue;
    }

    if (!isRecord(argument)) {
      if (details === undefined) {
        details = argument;
      }
      continue;
    }

    const optionMessage = nonEmptyText(argument.message);
    const optionCode = nonEmptyText(argument.code);
    const optionTopic = nonEmptyText(argument.topic);
    const identity = extractEventIdentity(argument);

    if (optionMessage && message === DEFAULT_MESSAGE) {
      message = optionMessage;
    }
    if (optionCode) {
      code = optionCode;
      codeWasExplicit = true;
    }
    if (optionTopic) {
      topic = optionTopic;
    }
    if (identity.eventId) {
      eventId = identity.eventId;
    }
    if (identity.orderId) {
      orderId = identity.orderId;
    }
    if (typeof argument.retryable === 'boolean') {
      retryable = argument.retryable;
    }
    if (isBrokerCode(argument.brokerCode)) {
      brokerCode = argument.brokerCode;
    }
    if ('details' in argument) {
      details = argument.details;
    } else if (!hasOptionShape(argument) && details === undefined) {
      details = argument;
    }
    if (isRecord(argument.metadata)) {
      metadata = argument.metadata;
    }
    if ('cause' in argument) {
      cause = argument.cause;
    } else if (!hasOptionShape(argument) && cause === undefined) {
      cause = argument;
    }
  }

  return {
    message,
    code,
    topic,
    eventId,
    orderId,
    retryable,
    brokerCode,
    details,
    metadata,
    cause,
  };
}

/**
 * Error de publicación confirmada como fallida. El caso de uso puede
 * propagarlo sin convertir un fallo del broker en una respuesta exitosa.
 */
export class OrderStatusPublishError extends Error {
  readonly code: string;
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly retryable: boolean;
  readonly brokerCode?: string | number;
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;

  constructor(messageOrOptions?: unknown, ...context: unknown[]) {
    const normalized = normalizeArguments(messageOrOptions, context);
    super(normalized.message);

    this.name = 'OrderStatusPublishError';
    this.code = normalized.code;
    this.topic = normalized.topic;
    this.eventId = normalized.eventId;
    this.orderId = normalized.orderId;
    this.retryable = normalized.retryable;
    this.brokerCode = normalized.brokerCode;
    this.details = normalized.details;
    this.metadata = normalized.metadata;
    this.cause = normalized.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static from(error: unknown, context: OrderStatusPublishErrorOptions = {}): OrderStatusPublishError {
    if (error instanceof OrderStatusPublishError) {
      return error;
    }

    const causeMessage = error instanceof Error && error.message ? error.message : undefined;
    return new OrderStatusPublishError(context.message ?? DEFAULT_MESSAGE, {
      ...context,
      cause: error,
      details: context.details ?? causeMessage,
    });
  }

  static forEvent(
    event: { eventId?: string; orderId?: string },
    message: string = DEFAULT_MESSAGE,
    context: Omit<OrderStatusPublishErrorOptions, 'eventId' | 'orderId'> = {},
  ): OrderStatusPublishError {
    return new OrderStatusPublishError(message, {
      ...context,
      eventId: event.eventId,
      orderId: event.orderId,
    });
  }

  static brokerUnavailable(
    topic?: string,
    cause?: unknown,
    message: string = 'El broker Kafka no está disponible para confirmar la publicación.',
  ): OrderStatusPublishError {
    return new OrderStatusPublishError(message, {
      code: 'KAFKA_PRODUCER_UNAVAILABLE',
      topic,
      cause,
      retryable: true,
    });
  }

  isRetryable(): boolean {
    return this.retryable;
  }

  toPrimitives(): OrderStatusPublishErrorSnapshot {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      topic: this.topic,
      eventId: this.eventId,
      orderId: this.orderId,
      retryable: this.retryable,
      brokerCode: this.brokerCode,
      details: this.details,
      metadata: this.metadata,
      cause: this.cause,
    };
  }

  toJSON(): OrderStatusPublishErrorSnapshot {
    return this.toPrimitives();
  }
}