import { OrderStatusEvent } from '../models/order-status-event';

export type OrderStatusEventSinkResult = void | Promise<void>;

/**
 * Puerto de salida al que el consumidor entrega eventos ya decodificados.
 * Permite que la capa de aplicación difunda el evento sin depender de SSE,
 * de un canal en memoria concreto ni de ningún otro adaptador.
 */
export interface OrderStatusEventSink {
  emit(event: OrderStatusEvent): OrderStatusEventSinkResult;
}

export interface OrderStatusEventSinkPort extends OrderStatusEventSink {}

export type IOrderStatusEventSink = OrderStatusEventSink;

export const ORDER_STATUS_EVENT_SINK = Symbol('OrderStatusEventSink');
export const ORDER_STATUS_EVENT_SINK_PORT = ORDER_STATUS_EVENT_SINK;