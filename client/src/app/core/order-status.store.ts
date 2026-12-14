import {
  Inject,
  Injectable,
  Optional,
  signal,
  type Signal,
} from '@angular/core';
import {
  createInitialOrderStatusViewState,
  type OrderStatusViewState,
  type RealtimeConnectionState,
} from './models/order-status-view-state';
import {
  toRealtimeErrorMessage,
  type OrderStatusRealtimeHandlers,
} from './models/order-status-realtime-handlers';
import {
  isOrderStatusEvent,
  type OrderStatusEvent,
} from './models/order-status-event';
import {
  ORDER_STATUS_REALTIME_PORT,
  type OrderStatusRealtimePort,
} from './ports/order-status-realtime.port';
import type { OrderStatusViewPort } from './ports/order-status-view.port';
import {
  VIEW_SCHEDULER,
  type ViewScheduler,
} from './ports/view-scheduler.port';

export type OrderStatusStoreState = Signal<OrderStatusViewState> &
  OrderStatusViewState;

@Injectable({ providedIn: 'root' })
export class OrderStatusStore implements OrderStatusViewPort {
  private readonly stateSignal = signal<OrderStatusViewState>(
    createInitialOrderStatusViewState(),
  );

  private readonly seenEventIds = new Set<string>();
  private realtime: OrderStatusRealtimePort | null = null;
  private scheduler: ViewScheduler | null = null;
  private pendingState: OrderStatusViewState;
  private active = false;
  private flushScheduled = false;
  private stateGeneration = 0;

  readonly state: OrderStatusStoreState = this.createStateView();

  constructor(
    @Optional()
    @Inject(ORDER_STATUS_REALTIME_PORT)
    firstDependency?: unknown,
    @Optional()
    @Inject(VIEW_SCHEDULER)
    secondDependency?: unknown,
    @Optional() thirdDependency?: unknown,
  ) {
    this.pendingState = this.stateSignal();

    for (const dependency of [
      firstDependency,
      secondDependency,
      thirdDependency,
    ]) {
      if (this.isRealtimePort(dependency)) {
        this.realtime ??= dependency;
      } else if (this.isViewScheduler(dependency)) {
        this.scheduler ??= dependency;
      }
    }
  }

  connect(): void {
    if (this.active) {
      return;
    }

    this.active = true;
    this.publishImmediately({
      ...this.pendingState,
      connection: 'connecting',
      error: null,
    });

    const realtime = this.realtime;
    if (!realtime) {
      this.publishImmediately({
        ...this.pendingState,
        connection: 'error',
        error: 'OrderStatusStreamUnavailable',
      });
      return;
    }

    const handlers: OrderStatusRealtimeHandlers = {
      onEvent: (event) => {
        if (this.active) {
          this.applyEvent(event);
        }
      },
      onConnectionChange: (connection) => {
        if (this.active) {
          this.updateConnection(connection);
        }
      },
      onError: (error) => {
        if (this.active) {
          this.reportError(error);
        }
      },
    };

    try {
      realtime.connect(handlers);
    } catch (error) {
      this.reportError(error);
    }
  }

  disconnect(): void {
    const wasActive = this.active;
    this.active = false;

    if (wasActive && this.realtime) {
      try {
        this.realtime.disconnect();
      } catch {
        // El cierre local debe completarse aunque el adaptador ya esté cerrado.
      }
    }

    this.publishImmediately({
      ...this.pendingState,
      connection: 'disconnected',
      error: null,
    });
  }

  applyEvent(event: OrderStatusEvent): void {
    if (!isOrderStatusEvent(event) || this.seenEventIds.has(event.eventId)) {
      return;
    }

    this.seenEventIds.add(event.eventId);

    const current = this.pendingState;
    const previous = current.orders[event.orderId];

    if (previous && event.version < previous.version) {
      return;
    }

    const connection: RealtimeConnectionState =
      current.connection === 'connecting' ? 'connected' : current.connection;

    this.publishInBatch({
      connection,
      orders: {
        ...current.orders,
        [event.orderId]: event,
      },
      error: connection === 'connected' ? null : current.error,
      lastEventAt: event.occurredAt,
    });
  }

  private updateConnection(connection: RealtimeConnectionState): void {
    const current = this.pendingState;
    let error = current.error;

    if (connection === 'connected' || connection === 'connecting') {
      error = null;
    } else if (connection === 'error') {
      error = current.error ?? 'OrderStatusStreamUnavailable';
    } else if (connection === 'disconnected') {
      error = null;
    }

    this.publishImmediately({
      ...current,
      connection,
      error,
    });
  }

  private reportError(error: unknown): void {
    this.publishImmediately({
      ...this.pendingState,
      connection: 'error',
      error: toRealtimeErrorMessage(error),
    });
  }

  private publishInBatch(next: OrderStatusViewState): void {
    this.pendingState = next;

    const scheduler = this.scheduler;
    if (!scheduler) {
      this.publishImmediately(next);
      return;
    }

    if (this.flushScheduled) {
      return;
    }

    this.flushScheduled = true;
    const generation = this.stateGeneration;

    try {
      scheduler.schedule(() => {
        if (generation !== this.stateGeneration) {
          return;
        }

        this.flushScheduled = false;
        this.stateSignal.set(this.pendingState);
      });
    } catch {
      this.flushScheduled = false;
      this.publishImmediately(this.pendingState);
    }
  }

  private publishImmediately(next: OrderStatusViewState): void {
    this.pendingState = next;
    this.stateGeneration += 1;
    this.flushScheduled = false;
    this.stateSignal.set(next);
  }

  private createStateView(): OrderStatusStoreState {
    const source = this.stateSignal;
    const view = source.asReadonly() as OrderStatusStoreState;

    Object.defineProperties(view, {
      connection: {
        enumerable: true,
        get: () => source().connection,
      },
      orders: {
        enumerable: true,
        get: () => source().orders,
      },
      error: {
        enumerable: true,
        get: () => source().error,
      },
      lastEventAt: {
        enumerable: true,
        get: () => source().lastEventAt,
      },
    });

    return view;
  }

  private isRealtimePort(value: unknown): value is OrderStatusRealtimePort {
    if (
      value === null ||
      (typeof value !== 'object' && typeof value !== 'function')
    ) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      typeof candidate['connect'] === 'function' &&
      typeof candidate['disconnect'] === 'function'
    );
  }

  private isViewScheduler(value: unknown): value is ViewScheduler {
    if (
      value === null ||
      (typeof value !== 'object' && typeof value !== 'function')
    ) {
      return false;
    }

    return (
      typeof (value as Record<string, unknown>)['schedule'] === 'function'
    );
  }
}
>>>>>>> REPLACE_MARKER