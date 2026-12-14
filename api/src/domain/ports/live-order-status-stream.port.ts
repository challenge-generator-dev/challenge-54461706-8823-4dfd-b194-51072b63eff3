import type { OrderStatusObserver } from '../models/order-status-observer';

/**
 * Cancela de forma explícita e idempotente una suscripción al flujo en vivo.
 * El adaptador que entrega eventos al cliente debe invocarla cuando la
 * conexión se cierre para liberar al observador y evitar escrituras huérfanas.
 */
export type OrderStatusStreamUnsubscribe = () => void;

export type LiveOrderStatusStreamSubscription = OrderStatusStreamUnsubscribe;

/**
 * Puerto de entrada que expone el flujo de estados de órdenes sin acoplar la
 * capa de aplicación a SSE, WebSockets o cualquier otro mecanismo de entrega.
 *
 * Cada llamada a subscribe registra un observador independiente y devuelve su
 * propia función de cancelación. La suscripción no reproduce eventos antiguos:
 * únicamente entrega los eventos que se difundan después de registrarla.
 */
export interface LiveOrderStatusStream {
  subscribe(observer: OrderStatusObserver): OrderStatusStreamUnsubscribe;
}

export interface LiveOrderStatusStreamPort extends LiveOrderStatusStream {}

export type ILiveOrderStatusStream = LiveOrderStatusStream;
export type OrderStatusLiveStream = LiveOrderStatusStream;

export const LIVE_ORDER_STATUS_STREAM = Symbol('LiveOrderStatusStream');
export const LIVE_ORDER_STATUS_STREAM_PORT = LIVE_ORDER_STATUS_STREAM;
export const ORDER_STATUS_LIVE_STREAM = LIVE_ORDER_STATUS_STREAM;