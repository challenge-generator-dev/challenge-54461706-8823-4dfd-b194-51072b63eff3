import { OrderStatusBatchProjector } from '../application/order-status-batch-projector';
import { OrderStatusEvent } from '../domain/models/order-status-event';

const OCCURRED_AT = '2026-01-01T00:00:00.000Z';

function buildEvent(
  eventId: string,
  orderId: string,
  status: string,
  version: number,
): OrderStatusEvent {
  return new OrderStatusEvent({
    eventId,
    orderId,
    status,
    version,
    occurredAt: OCCURRED_AT,
  });
}

function captureError(operation: () => unknown): unknown {
  try {
    operation();
  } catch (error) {
    return error;
  }

  throw new Error('Se esperaba que la operación rechazara el lote.');
}

describe('OrderStatusBatchProjector', () => {
  const projector = new OrderStatusBatchProjector();

  it('coalesce estados superados conservando el ultimo por orden', () => {
    const createdOrderOne = buildEvent('event-1', 'order-1', 'CREATED', 1);
    const shippedOrderOne = buildEvent('event-2', 'order-1', 'SHIPPED', 2);
    const createdOrderTwo = buildEvent('event-3', 'order-2', 'CREATED', 1);
    const input = Object.freeze([createdOrderOne, shippedOrderOne, createdOrderTwo]);
    const originalOrder = input.slice();

    const result = projector.project(input);

    expect(result).toEqual([shippedOrderOne, createdOrderTwo]);
    expect(result.map((event) => event.orderId)).toEqual(['order-1', 'order-2']);
    expect(result.map((event) => event.status)).toEqual(['SHIPPED', 'CREATED']);
    expect(input).toEqual(originalOrder);
  });

  it('conserva un lote de ordenes distintas sin perder eventos', () => {
    const input = [
      buildEvent('event-1', 'order-1', 'CREATED', 1),
      buildEvent('event-2', 'order-2', 'PAID', 1),
      buildEvent('event-3', 'order-3', 'SHIPPED', 1),
      buildEvent('event-4', 'order-4', 'DELIVERED', 1),
    ];

    const result = projector.project(input);

    expect(result).toEqual(input);
    expect(result.map((event) => event.orderId)).toEqual([
      'order-1',
      'order-2',
      'order-3',
      'order-4',
    ]);
  });

  it('devuelve una salida vacia para un lote vacio', () => {
    expect(projector.project([])).toEqual([]);
  });

  it('rechaza atomicamente un lote con un evento invalido', () => {
    const validEvent = buildEvent('event-1', 'order-1', 'CREATED', 1);
    const invalidEvent = {
      eventId: 'event-2',
      status: 'SHIPPED',
      version: 2,
      occurredAt: OCCURRED_AT,
    } as OrderStatusEvent;
    const input = [validEvent, invalidEvent];

    const error = captureError(() => projector.project(input));

    expect(error).toBeInstanceOf(Error);
    const batchError = error as Error & {
      index?: number;
      eventIndex?: number;
      invalidIndex?: number;
      code?: string;
    };
    expect(batchError.name).toBe('InvalidOrderStatusEventBatch');
    expect(batchError.code).toBe('INVALID_ORDER_STATUS_EVENT_BATCH');
    expect(batchError.message).toContain('InvalidOrderStatusEventBatch');
    expect(batchError.message).toContain('1');
    expect(batchError.index).toBe(1);
    expect(input).toEqual([validEvent, invalidEvent]);
  });

  it('acota la salida de un lote grande a una entrada por orden', () => {
    const totalEvents = 5000;
    const totalOrders = 100;
    const input: OrderStatusEvent[] = [];
    const lastEventByOrder = new Map<string, OrderStatusEvent>();

    for (let index = 0; index < totalEvents; index += 1) {
      const orderId = `order-${index % totalOrders}`;
      const event = buildEvent(
        `event-${index}`,
        orderId,
        `STATUS_${Math.floor(index / totalOrders)}`,
        index,
      );
      input.push(event);
      lastEventByOrder.set(orderId, event);
    }

    const result = projector.project(input);

    expect(result).toHaveLength(totalOrders);
    expect(result.length).toBeLessThanOrEqual(totalOrders);
    expect(new Set(result.map((event) => event.orderId)).size).toBe(totalOrders);
    for (const projectedEvent of result) {
      expect(projectedEvent).toBe(lastEventByOrder.get(projectedEvent.orderId));
    }
  });
});