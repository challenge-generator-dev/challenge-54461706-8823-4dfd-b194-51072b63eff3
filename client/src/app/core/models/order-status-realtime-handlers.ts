import type { OrderStatusEvent } from './order-status-event';
import type { RealtimeConnectionState } from './order-status-view-state';

export type OrderStatusEventHandler = (event: OrderStatusEvent) => void;

export type RealtimeConnectionHandler = (
  connection: RealtimeConnectionState,
) => void;

export type RealtimeErrorHandler = (error: unknown) => void;

/**
 * Callbacks que el adaptador de tiempo real invoca sin conocer el store.
 * Los errores se entregan como unknown porque pueden originarse en el
 * navegador, en la red o en el parseo del payload.
 */
export interface OrderStatusRealtimeHandlers {
  onEvent(event: OrderStatusEvent): void;
  onConnectionChange(connection: RealtimeConnectionState): void;
  onError(error: unknown): void;
}

export type OrderStatusRealtimeCallbacks = OrderStatusRealtimeHandlers;

export function toRealtimeErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }

  return 'No fue posible mantener la conexión de estados en tiempo real.';
}