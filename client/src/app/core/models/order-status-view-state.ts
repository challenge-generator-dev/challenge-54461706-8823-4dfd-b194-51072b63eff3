import type { OrderStatusEvent } from './order-status-event';

/** Estados observables de la suscripción al canal de tiempo real. */
export const REALTIME_CONNECTION_STATES = [
  'idle',
  'connecting',
  'connected',
  'disconnected',
  'error',
] as const;

export type RealtimeConnectionState =
  (typeof REALTIME_CONNECTION_STATES)[number];

export type OrderStatusConnectionState = RealtimeConnectionState;
export type RealtimeConnectionStatus = RealtimeConnectionState;

/**
 * Fotografía inmutable que consume la presentación. Las órdenes se indexan
 * por orderId para que cada evento reemplace únicamente su fila correspondiente.
 */
export interface OrderStatusViewState {
  readonly connection: RealtimeConnectionState;
  readonly orders: Readonly<Record<string, OrderStatusEvent>>;
  readonly error: string | null;
  readonly lastEventAt: string | null;
}

export type OrderDashboardViewState = OrderStatusViewState;

export const INITIAL_ORDER_STATUS_VIEW_STATE: OrderStatusViewState = {
  connection: 'disconnected',
  orders: {},
  error: null,
  lastEventAt: null,
};

export const INITIAL_ORDER_STATUS_STATE = INITIAL_ORDER_STATUS_VIEW_STATE;

export function createInitialOrderStatusViewState(): OrderStatusViewState {
  return {
    connection: 'disconnected',
    orders: {},
    error: null,
    lastEventAt: null,
  };
}

export function findOrderById(
  state: OrderStatusViewState,
  orderId: string,
): OrderStatusEvent | undefined {
  return state.orders[orderId];
}

export function isRealtimeConnected(state: OrderStatusViewState): boolean {
  return state.connection === 'connected';
}