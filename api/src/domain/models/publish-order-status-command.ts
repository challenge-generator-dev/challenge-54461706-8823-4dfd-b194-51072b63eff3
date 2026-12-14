import { OrderStatus, OrderStatusEvent } from './order-status-event';

export interface PublishOrderStatusRequest {
  orderId: string;
  eventId: string;
  status: OrderStatus;
  version: number;
}

export type PublishOrderStatusCommandProps = PublishOrderStatusRequest;

function requiredText(value: string, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`El comando requiere ${field}.`);
  }
  return value.trim();
}

/**
 * Comando de aplicación que transporta la intención de publicar un estado.
 * No contiene occurredAt: el instante de ocurrencia se asigna al crear el
 * evento, manteniendo la entrada HTTP separada del hecho ya ocurrido.
 */
export class PublishOrderStatusCommand {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: OrderStatus;
  readonly version: number;

  constructor(input: PublishOrderStatusCommandProps);
  constructor(orderId: string, eventId: string, status: OrderStatus, version: number);
  constructor(
    inputOrOrderId: PublishOrderStatusCommandProps | string,
    eventId?: string,
    status?: OrderStatus,
    version?: number,
  ) {
    const input: PublishOrderStatusCommandProps =
      typeof inputOrOrderId === 'string'
        ? {
            orderId: inputOrOrderId,
            eventId: eventId as string,
            status: status as OrderStatus,
            version: version as number,
          }
        : inputOrOrderId;

    if (!Number.isInteger(input.version) || input.version < 0) {
      throw new RangeError('version debe ser un entero mayor o igual que cero.');
    }

    this.orderId = requiredText(input.orderId, 'orderId');
    this.eventId = requiredText(input.eventId, 'eventId');
    this.status = requiredText(input.status, 'status');
    this.version = input.version;
    Object.freeze(this);
  }

  static create(input: PublishOrderStatusCommandProps): PublishOrderStatusCommand {
    return new PublishOrderStatusCommand(input);
  }

  static fromRequest(request: PublishOrderStatusRequest): PublishOrderStatusCommand {
    return new PublishOrderStatusCommand(request);
  }

  toEvent(occurredAt: string | Date = new Date()): OrderStatusEvent {
    return new OrderStatusEvent({
      eventId: this.eventId,
      orderId: this.orderId,
      status: this.status,
      version: this.version,
      occurredAt,
    });
  }

  toDomainEvent(occurredAt: string | Date = new Date()): OrderStatusEvent {
    return this.toEvent(occurredAt);
  }

  toPrimitives(): PublishOrderStatusRequest {
    return {
      orderId: this.orderId,
      eventId: this.eventId,
      status: this.status,
      version: this.version,
    };
  }
}