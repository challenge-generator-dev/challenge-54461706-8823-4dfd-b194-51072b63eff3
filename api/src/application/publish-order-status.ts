// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import { OrderStatusValidationError } from '../domain/errors/order-status-validation.error';
import { OrderStatusEvent } from '../domain/models/order-status-event';
import { PublishOrderStatusCommand } from '../domain/models/publish-order-status-command';
import {
  ORDER_STATUS_EVENT_PUBLISHER,
  OrderStatusEventPublisher,
} from '../domain/ports/order-status-event-publisher.port';

interface ValidatedPublishOrderStatusCommand {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: string;
  readonly version: number;
}

const SUPPORTED_ORDER_STATUSES: ReadonlySet<string> = new Set([
  'CREATED',
  'PENDING',
  'PENDING_PAYMENT',
  'PAYMENT_PENDING',
  'CONFIRMED',
  'PAID',
  'ACCEPTED',
  'PROCESSING',
  'IN_PROGRESS',
  'PREPARING',
  'PACKED',
  'READY_FOR_SHIPMENT',
  'SHIPPED',
  'DISPATCHED',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'COMPLETED',
  'CANCELLED',
  'CANCELED',
  'REFUNDED',
  'PARTIALLY_REFUNDED',
  'RETURNED',
  'FAILED',
  'ON_HOLD',
  'CREADA',
  'PENDIENTE',
  'CONFIRMADA',
  'PAGADA',
  'EN_PREPARACION',
  'DESPACHADA',
  'EN_TRANSITO',
  'ENTREGADA',
  'COMPLETADA',
  'CANCELADA',
]);

@Injectable()
export class PublishOrderStatus {
  constructor(
    @Inject(ORDER_STATUS_EVENT_PUBLISHER)
    private readonly publisher: OrderStatusEventPublisher,
  ) {}

  async execute(command: PublishOrderStatusCommand): Promise<void> {
    throw new Error('TODO(reto): execute');
  }

  private validate(command: PublishOrderStatusCommand): ValidatedPublishOrderStatusCommand {
    throw new Error('TODO(reto): validate');
  }
}

function readText(value: unknown): string {
  throw new Error('TODO(reto): readText');
}

function normalizeStatus(value: string): string {
  throw new Error('TODO(reto): normalizeStatus');
}

function createValidationError(code: string, message: string): OrderStatusValidationError {
  throw new Error('TODO(reto): createValidationError');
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
      // La instancia puede estar congelada; el tipo del error sigue siendo válido.
    }
  }
}