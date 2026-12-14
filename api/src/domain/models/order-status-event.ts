export type OrderStatus = string;

export interface OrderStatusEventProps {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
  occurredAt: string;
}

export interface OrderStatusEventInput {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
  occurredAt?: string | Date;
}

function requireText(value: string, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`El campo ${field} del evento es obligatorio.`);
  }
  return value.trim();
}

function normalizeOccurredAt(value?: string | Date): string {
  const date = value === undefined ? new Date() : value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) {
    throw new RangeError('occurredAt debe ser una fecha válida.');
  }
  return date.toISOString();
}

/**
 * Evento de dominio inmutable que representa un cambio de estado de una orden.
 * La fecha se normaliza a ISO-8601 UTC para que todos los adaptadores compartan
 * exactamente el mismo contrato de serialización.
 */
export class OrderStatusEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;

  constructor(input: OrderStatusEventInput);
  constructor(
    eventId: string,
    orderId: string,
    status: OrderStatus,
    version: number,
    occurredAt?: string | Date,
  );
  constructor(
    inputOrEventId: OrderStatusEventInput | string,
    orderId?: string,
    status?: OrderStatus,
    version?: number,
    occurredAt?: string | Date,
  ) {
    const input: OrderStatusEventInput =
      typeof inputOrEventId === 'string'
        ? {
            eventId: inputOrEventId,
            orderId: orderId as string,
            status: status as OrderStatus,
            version: version as number,
            occurredAt,
          }
        : inputOrEventId;

    if (!Number.isInteger(input.version) || input.version < 0) {
      throw new RangeError('version debe ser un entero mayor o igual que cero.');
    }

    this.eventId = requireText(input.eventId, 'eventId');
    this.orderId = requireText(input.orderId, 'orderId');
    this.status = requireText(input.status, 'status');
    this.version = input.version;
    this.occurredAt = normalizeOccurredAt(input.occurredAt);
    Object.freeze(this);
  }

  static create(input: OrderStatusEventInput): OrderStatusEvent {
    return new OrderStatusEvent(input);
  }

  static from(input: OrderStatusEventInput): OrderStatusEvent {
    return new OrderStatusEvent(input);
  }

  toPrimitives(): OrderStatusEventProps {
    return {
      eventId: this.eventId,
      orderId: this.orderId,
      status: this.status,
      version: this.version,
      occurredAt: this.occurredAt,
    };
  }

  toJSON(): OrderStatusEventProps {
    return this.toPrimitives();
  }

  equals(other: OrderStatusEvent): boolean {
    return (
      other instanceof OrderStatusEvent &&
      this.eventId === other.eventId &&
      this.orderId === other.orderId &&
      this.status === other.status &&
      this.version === other.version &&
      this.occurredAt === other.occurredAt
    );
  }
}

export type OrderStatusEventSnapshot = OrderStatusEventProps;