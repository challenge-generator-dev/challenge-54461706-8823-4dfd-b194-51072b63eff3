import { OrderStatusEvent } from '../models/order-status-event';

/**
 * Puerto de salida para publicar hechos de órdenes. La promesa se resuelve
 * únicamente cuando el adaptador confirma que el evento quedó aceptado por
 * el mecanismo de mensajería; un fallo debe propagarse al caso de uso.
 */
export interface OrderStatusEventPublisher {
  publish(event: OrderStatusEvent): Promise<void>;
}

export interface OrderStatusEventPublisherPort extends OrderStatusEventPublisher {}

export type IOrderStatusEventPublisher = OrderStatusEventPublisher;

export const ORDER_STATUS_EVENT_PUBLISHER = Symbol('OrderStatusEventPublisher');
export const ORDER_STATUS_EVENT_PUBLISHER_PORT = ORDER_STATUS_EVENT_PUBLISHER;