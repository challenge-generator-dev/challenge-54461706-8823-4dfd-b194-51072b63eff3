// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderStatusViewState } from './models/order-status-view-state';
import type { ViewScheduler } from './ports/view-scheduler.port';

/** Observador que recibe la fotografía de vista ya coalescida. */
export type OrderStatusChangeObserver = (state: OrderStatusViewState) => void;

/**
 * Fallo expuesto cuando el scheduler no acepta la tarea programada. El estado
 * pendiente se conserva para que un flush manual pueda entregarlo.
 */
export class ViewScheduleError extends Error {
  override name = 'ViewScheduleError';
  readonly code = 'VIEW_SCHEDULE_FAILED';
}

/**
 * Acumula los cambios de vista y entrega como máximo una notificación por
 * ventana de planificación, siempre con el estado más reciente. La política
 * de coalescencia vive aquí y el momento de ejecución queda delegado en un
 * ViewScheduler inyectado, de modo que la cancelación es segura aunque el
 * scheduler no ofrezca una operación para retirar la tarea.
 */
export class OrderStatusChangeBuffer {
  private readonly scheduler: ViewScheduler;
  private readonly observer: OrderStatusChangeObserver;
  private pendingState: OrderStatusViewState | null = null;
  private scheduledToken: object | null = null;

  constructor(
    scheduler: ViewScheduler,
    observer: OrderStatusChangeObserver = () => undefined,
  ) {
    this.scheduler = scheduler;
    this.observer = observer;
  }

  enqueue(state: OrderStatusViewState): void {
    throw new Error('TODO(reto): enqueue');
  }

  flush(): void {
    throw new Error('TODO(reto): flush');
  }

  cancel(): void {
    throw new Error('TODO(reto): cancel');
  }
}