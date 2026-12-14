// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrderStatusEventBatch } from '../domain/models/order-status-event-batch';
import { OrderStatusEvent } from '../domain/models/order-status-event';

class InvalidOrderStatusEventBatch extends RangeError {
  readonly code = 'INVALID_ORDER_STATUS_EVENT_BATCH';
  readonly index: number;
  readonly eventIndex: number;
  readonly invalidIndex: number;

  constructor(index: number, reason: string) {
    super(
      `InvalidOrderStatusEventBatch: evento inválido en el índice ${index}: ${reason}`,
    );
    this.name = 'InvalidOrderStatusEventBatch';
    this.index = index;
    this.eventIndex = index;
    this.invalidIndex = index;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Compacta un lote de eventos antes de difundirlo. La posición de cada orden
 * queda fijada por su primera aparición, mientras que el valor conservado es
 * siempre el último evento recibido para esa orden.
 */
export class OrderStatusBatchProjector {
  project(events: readonly OrderStatusEvent[]): OrderStatusEvent[] {
    throw new Error('TODO(reto): project');
  }

  private validateAll(events: readonly OrderStatusEvent[]): void {
    throw new Error('TODO(reto): validateAll');
  }

  private validateEvent(event: OrderStatusEvent, index: number): void {
    throw new Error('TODO(reto): validateEvent');
  }
}