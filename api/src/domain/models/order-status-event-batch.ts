import {
  OrderStatusEvent,
  OrderStatusEventInput,
  OrderStatusEventProps,
} from './order-status-event';

/**
 * Colección inmutable de eventos consumidos. La compactación conserva el
 * último evento de cada orden sin alterar el lote recibido y respeta la
 * posición en la que cada orden apareció por primera vez.
 */
export class OrderStatusEventBatch {
  private readonly items: readonly OrderStatusEvent[];

  constructor(events: Iterable<OrderStatusEvent | OrderStatusEventInput> = []) {
    const materialized: OrderStatusEvent[] = [];
    for (const event of events) {
      materialized.push(
        event instanceof OrderStatusEvent ? event : new OrderStatusEvent(event),
      );
    }
    this.items = Object.freeze(materialized);
    Object.freeze(this);
  }

  static empty(): OrderStatusEventBatch {
    return new OrderStatusEventBatch();
  }

  static from(
    events: Iterable<OrderStatusEvent | OrderStatusEventInput> | OrderStatusEventBatch,
  ): OrderStatusEventBatch {
    return events instanceof OrderStatusEventBatch
      ? new OrderStatusEventBatch(events.items)
      : new OrderStatusEventBatch(events);
  }

  get events(): readonly OrderStatusEvent[] {
    return this.items;
  }

  get size(): number {
    return this.items.length;
  }

  get length(): number {
    return this.items.length;
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  at(index: number): OrderStatusEvent | undefined {
    return this.items[index];
  }

  toArray(): readonly OrderStatusEvent[] {
    return this.items;
  }

  groupByOrderId(): ReadonlyMap<string, readonly OrderStatusEvent[]> {
    const grouped = new Map<string, OrderStatusEvent[]>();
    for (const event of this.items) {
      const current = grouped.get(event.orderId);
      if (current) {
        current.push(event);
      } else {
        grouped.set(event.orderId, [event]);
      }
    }
    for (const [orderId, events] of grouped) {
      grouped.set(orderId, Object.freeze([...events]));
    }
    return grouped;
  }

  compact(): OrderStatusEvent[] {
    const latestByOrder = new Map<string, OrderStatusEvent>();
    for (const event of this.items) {
      latestByOrder.set(event.orderId, event);
    }
    return Array.from(latestByOrder.values());
  }

  compactByOrderId(): OrderStatusEvent[] {
    return this.compact();
  }

  toLatestByOrder(): OrderStatusEvent[] {
    return this.compact();
  }

  compacted(): OrderStatusEventBatch {
    return new OrderStatusEventBatch(this.compact());
  }

  toJSON(): OrderStatusEventProps[] {
    return this.items.map((event) => event.toPrimitives());
  }

  [Symbol.iterator](): Iterator<OrderStatusEvent> {
    return this.items[Symbol.iterator]();
  }
}