export const ORDER_STATUS_CONSUMPTION_ERROR_CODES = {
  INVALID_MESSAGE: 'ORDER_STATUS_INVALID_MESSAGE',
  DECODE_FAILED: 'ORDER_STATUS_DECODE_FAILED',
  VALIDATION_FAILED: 'ORDER_STATUS_VALIDATION_FAILED',
  PROJECTION_FAILED: 'ORDER_STATUS_PROJECTION_FAILED',
  SINK_FAILED: 'ORDER_STATUS_SINK_FAILED',
  OFFSET_COMMIT_FAILED: 'ORDER_STATUS_OFFSET_COMMIT_FAILED',
} as const;

export type OrderStatusConsumptionErrorCode =
  | (typeof ORDER_STATUS_CONSUMPTION_ERROR_CODES)[keyof typeof ORDER_STATUS_CONSUMPTION_ERROR_CODES]
  | (string & {});

export type OrderStatusConsumptionStage =
  | 'decode'
  | 'validate'
  | 'project'
  | 'deliver'
  | 'commit-offset'
  | 'report';

export type OrderStatusConsumptionErrorMetadata = Readonly<Record<string, unknown>>;

export interface OrderStatusConsumptionErrorOptions {
  code?: OrderStatusConsumptionErrorCode;
  stage?: OrderStatusConsumptionStage;
  metadata?: OrderStatusConsumptionErrorMetadata;
  cause?: unknown;
  retryable?: boolean;
}

function looksLikeErrorCode(value: string): boolean {
  return value.length <= 96 && !/\s/.test(value);
}

function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

/**
 * Error base para fallos del ciclo de consumo. Conserva contexto operativo
 * sin acoplar el dominio a Kafka ni exponer payloads o credenciales en logs.
 */
export class OrderStatusConsumptionError extends Error {
  readonly code: OrderStatusConsumptionErrorCode;
  readonly stage?: OrderStatusConsumptionStage;
  readonly metadata: OrderStatusConsumptionErrorMetadata;
  readonly retryable: boolean;
  readonly cause?: unknown;

  constructor(message: string, options?: OrderStatusConsumptionErrorOptions);
  constructor(
    code: string,
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  );
  constructor(
    message: string,
    code: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  );
  constructor(
    first: string,
    second?: string | OrderStatusConsumptionErrorOptions,
    third: OrderStatusConsumptionErrorMetadata = {},
    fourth?: unknown,
  ) {
    let message = first;
    let options: OrderStatusConsumptionErrorOptions = {};

    if (typeof second === 'string') {
      const firstIsCode = looksLikeErrorCode(first);
      const secondIsCode = looksLikeErrorCode(second);

      if (!firstIsCode && secondIsCode) {
        options = { code: second, metadata: third, cause: fourth };
      } else {
        message = second;
        options = { code: first, metadata: third, cause: fourth };
      }
    } else if (second !== undefined) {
      options = second;
    }

    super(message);
    Object.setPrototypeOf(this, new.target.prototype);

    this.name = new.target.name;
    this.code = options.code ?? 'ORDER_STATUS_CONSUMPTION_FAILED';
    this.stage = options.stage;
    this.metadata = Object.freeze({ ...(options.metadata ?? {}) });
    this.retryable = options.retryable ?? false;
    this.cause = options.cause;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  static invalidMessage(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.INVALID_MESSAGE,
      stage: 'decode',
      metadata,
      cause,
      retryable: false,
    });
  }

  static decodeFailed(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.DECODE_FAILED,
      stage: 'decode',
      metadata,
      cause,
      retryable: false,
    });
  }

  static projectionFailed(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.PROJECTION_FAILED,
      stage: 'project',
      metadata,
      cause,
      retryable: true,
    });
  }

  static sinkFailed(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.SINK_FAILED,
      stage: 'deliver',
      metadata,
      cause,
      retryable: true,
    });
  }

  static offsetCommitFailed(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.OFFSET_COMMIT_FAILED,
      stage: 'commit-offset',
      metadata,
      cause,
      retryable: true,
    });
  }

  withContext(metadata: OrderStatusConsumptionErrorMetadata): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(this.message, {
      code: this.code,
      stage: this.stage,
      metadata: { ...this.metadata, ...metadata },
      cause: this.cause,
      retryable: this.retryable,
    });
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      stage: this.stage,
      message: this.message,
      retryable: this.retryable,
      metadata: this.metadata,
      cause: this.cause === undefined ? undefined : errorMessage(this.cause),
    };
  }
}

export class InvalidOrderStatusMessageError extends OrderStatusConsumptionError {
  constructor(
    message = 'El mensaje recibido no representa un evento de estado válido.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.INVALID_MESSAGE,
      stage: 'decode',
      metadata,
      cause,
      retryable: false,
    });
  }
}

export class OrderStatusEventDecodeError extends OrderStatusConsumptionError {
  constructor(
    message = 'No fue posible decodificar el evento de estado.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.DECODE_FAILED,
      stage: 'decode',
      metadata,
      cause,
      retryable: false,
    });
  }
}

export class OrderStatusEventProjectionError extends OrderStatusConsumptionError {
  constructor(
    message = 'No fue posible proyectar el lote de eventos de estado.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.PROJECTION_FAILED,
      stage: 'project',
      metadata,
      cause,
      retryable: true,
    });
  }
}

export class OrderStatusEventSinkError extends OrderStatusConsumptionError {
  constructor(
    message = 'El destino no pudo procesar el evento de estado.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.SINK_FAILED,
      stage: 'deliver',
      metadata,
      cause,
      retryable: true,
    });
  }
}

export class OrderStatusOffsetCommitError extends OrderStatusConsumptionError {
  constructor(
    message = 'No fue posible confirmar el avance del consumo.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.OFFSET_COMMIT_FAILED,
      stage: 'commit-offset',
      metadata,
      cause,
      retryable: true,
    });
  }
}

export function isOrderStatusConsumptionError(
  value: unknown,
): value is OrderStatusConsumptionError {
  return value instanceof OrderStatusConsumptionError;
}

export {
  InvalidOrderStatusMessageError as InvalidOrderStatusEventError,
  OrderStatusEventProjectionError as OrderStatusProjectionError,
};