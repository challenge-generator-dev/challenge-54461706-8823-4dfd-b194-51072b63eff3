import { InjectionToken } from '@angular/core';
import type { OrderStatusRealtimeHandlers } from '../models/order-status-realtime-handlers';

/**
 * Puerto de salida hacia el canal de eventos. El núcleo no conoce
 * EventSource, URL del API ni detalles del navegador.
 */
export interface OrderStatusRealtimePort {
  connect(handlers: OrderStatusRealtimeHandlers): void;
  disconnect(): void;
}

export type OrderStatusRealtime = OrderStatusRealtimePort;
export type OrderStatusRealtimeGateway = OrderStatusRealtimePort;

export const ORDER_STATUS_REALTIME_PORT =
  new InjectionToken<OrderStatusRealtimePort>('ORDER_STATUS_REALTIME_PORT');

export const ORDER_STATUS_REALTIME = ORDER_STATUS_REALTIME_PORT;
export const ORDER_STATUS_REALTIME_ADAPTER = ORDER_STATUS_REALTIME_PORT;