export const ORDER_STATUS_VALIDATION_ERROR_CODE = 'ORDER_STATUS_VALIDATION_ERROR';
export const ORDER_STATUS_VALIDATION_FAILED = ORDER_STATUS_VALIDATION_ERROR_CODE;

export type OrderStatusValidationErrorCode =
  | typeof ORDER_STATUS_VALIDATION_ERROR_CODE
  | 'INVALID_ORDER_ID'
  | 'INVALID_EVENT_ID'
  | 'INVALID_ORDER_STATUS'
  | 'INVALID_EVENT_VERSION'
  | (string & {});

export interface OrderStatusValidationIssue {
  readonly field: string;
  readonly code: string;
  readonly message: string;
  readonly value?: unknown;
}

export interface OrderStatusValidationErrorOptions {
  readonly message?: string;
  readonly code?: OrderStatusValidationErrorCode;
  readonly field?: string;
  readonly value?: unknown;
  readonly issues?: readonly OrderStatusValidationIssue[];
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;
}

export interface OrderStatusValidationErrorSnapshot {
  readonly name: string;
  readonly message: string;
  readonly code: string;
  readonly field?: string;
  readonly value?: unknown;
  readonly issues: readonly OrderStatusValidationIssue[];
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;
}

export type UnknownRecord = Record<string, unknown>;

interface NormalizedValidationError {
  message: string;
  code: string;
  field?: string;
  value?: unknown;
  issues: readonly OrderStatusValidationIssue[];
  details?: unknown;
  metadata?: Readonly<Record<string, unknown>>;
  cause?: unknown;
}

const DEFAULT_MESSAGE = 'El evento de estado de la orden no supera las validaciones del dominio.';
const OPTION_KEYS = new Set([
  'message',
  'code',
  'field',
  'value',
  'issues',
  'details',
  'metadata',
  'cause',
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

function normalizeIssues(value: unknown): readonly OrderStatusValidationIssue[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((candidate) => {
    if (!isRecord(candidate)) {
      return [];
    }

    const field = nonEmptyText(candidate.field);
    const message = nonEmptyText(candidate.message);
    if (!field || !message) {
      return [];
    }

    return [
      {
        field,
        message,
        code: nonEmptyText(candidate.code) ?? ORDER_STATUS_VALIDATION_ERROR_CODE,
        ...('value' in candidate ? { value: candidate.value } : {}),
      },
    ];
  });
}

function hasOptionShape(value: UnknownRecord): boolean {
  return Object.keys(value).some((key) => OPTION_KEYS.has(key));
}

/**
 * Acepta tanto la forma idiomática (mensaje + opciones) como formas compactas
 * útiles en adaptadores. La normalización mantiene estable el contrato público
 * aunque un caso de uso solo necesite informar el campo que falló.
 */
function normalizeArguments(primary: unknown, context: readonly unknown[]): NormalizedValidationError {
  const args: unknown[] = [primary, ...context];
  let message = DEFAULT_MESSAGE;
  let code: string = ORDER_STATUS_VALIDATION_ERROR_CODE;
  let field: string | undefined;
  let value: unknown;
  let issues: readonly OrderStatusValidationIssue[] = [];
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
    message = primary.message;
    cause = primary;
    startAt = 1;
  }

  for (let index = startAt; index < args.length; index += 1) {
    const argument = args[index];

    if (typeof argument === 'string') {
      if (!codeWasExplicit && isCodeLike(argument)) {
        code = argument;
        codeWasExplicit = true;
      } else if (field === undefined) {
        field = argument;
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
    const optionField = nonEmptyText(argument.field);
    const optionIssues = normalizeIssues(argument.issues);

    if (optionMessage && message === DEFAULT_MESSAGE) {
      message = optionMessage;
    }
    if (optionCode) {
      code = optionCode;
      codeWasExplicit = true;
    }
    if (optionField) {
      field = optionField;
    }
    if ('value' in argument) {
      value = argument.value;
    }
    if (optionIssues.length > 0) {
      issues = optionIssues;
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
    }
  }

  return { message, code, field, value, issues, details, metadata, cause };
}

/**
 * Error de dominio para entradas que no pueden convertirse en un evento
 * válido. Conserva información estructurada para que HTTP pueda responder
 * un problema de validación sin inspeccionar el texto del mensaje.
 */
export class OrderStatusValidationError extends Error {
  readonly code: string;
  readonly field?: string;
  readonly value?: unknown;
  readonly issues: readonly OrderStatusValidationIssue[];
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;

  constructor(messageOrOptions?: unknown, ...context: unknown[]) {
    const normalized = normalizeArguments(messageOrOptions, context);
    super(normalized.message);

    this.name = 'OrderStatusValidationError';
    this.code = normalized.code;
    this.field = normalized.field;
    this.value = normalized.value;
    this.issues = normalized.issues;
    this.details = normalized.details;
    this.metadata = normalized.metadata;
    this.cause = normalized.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static from(error: unknown, fallbackMessage: string = DEFAULT_MESSAGE): OrderStatusValidationError {
    if (error instanceof OrderStatusValidationError) {
      return error;
    }
    if (error instanceof Error) {
      return new OrderStatusValidationError(fallbackMessage, { cause: error, details: error.message });
    }
    return new OrderStatusValidationError(fallbackMessage, { details: error });
  }

  static forField(field: string, message: string, value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError(message, { field, value });
  }

  static invalidOrderId(value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError('orderId debe ser un texto no vacío.', {
      code: 'INVALID_ORDER_ID',
      field: 'orderId',
      value,
    });
  }

  static invalidEventId(value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError('eventId debe ser un texto no vacío.', {
      code: 'INVALID_EVENT_ID',
      field: 'eventId',
      value,
    });
  }

  static invalidStatus(value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError('status debe ser un estado de orden válido.', {
      code: 'INVALID_ORDER_STATUS',
      field: 'status',
      value,
    });
  }

  static invalidVersion(value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError('version debe ser un entero mayor o igual que cero.', {
      code: 'INVALID_EVENT_VERSION',
      field: 'version',
      value,
    });
  }

  hasField(field: string): boolean {
    return this.field === field || this.issues.some((issue) => issue.field === field);
  }

  toPrimitives(): OrderStatusValidationErrorSnapshot {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      field: this.field,
      value: this.value,
      issues: this.issues,
      details: this.details,
      metadata: this.metadata,
      cause: this.cause,
    };
  }

  toJSON(): OrderStatusValidationErrorSnapshot {
    return this.toPrimitives();
  }
}