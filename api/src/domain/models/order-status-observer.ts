import { OrderStatusEvent } from './order-status-event';

export type OrderStatusEventObserverResult = void | Promise<void>;

/**
 * Contrato de observador del dominio. Los productores de notificaciones no
 * conocen SSE, HTTP ni ningún detalle de transporte; solo invocan update y
 * respetan la finalización de la promesa cuando el observador es asíncrono.
 */
export interface OrderStatusEventObserver {
  update(event: OrderStatusEvent): OrderStatusEventObserverResult;
}

export interface OrderStatusObserver extends OrderStatusEventObserver {}

export function isOrderStatusEventObserver(
  candidate: unknown,
): candidate is OrderStatusEventObserver {
  return (
    typeof candidate === 'object' &&
    candidate !== null &&
    'update' in candidate &&
    typeof (candidate as { update?: unknown }).update === 'function'
  );
}

export async function notifyOrderStatusObserver(
  observer: OrderStatusEventObserver,
  event: OrderStatusEvent,
): Promise<void> {
  await observer.update(event);
}