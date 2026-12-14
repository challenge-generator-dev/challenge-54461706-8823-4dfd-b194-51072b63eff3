/**
 * Vocabulario de dominio para los estados de una orden. El evento representa
 * un hecho ya ocurrido y, por tanto, se trata como un valor inmutable.
 */
export const KNOWN_ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof KNOWN_ORDER_STATUSES)[number];

/**
 * El contrato HTTP transporta el estado como texto. Se conservan los valores
 * conocidos para autocompletado sin rechazar estados nuevos del backend.
 */
export type OrderStatus = KnownOrderStatus | (string & Record<never, never>);

export interface OrderStatusEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;
}

export function isOrderStatusEvent(value: unknown): value is OrderStatusEvent {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const version = candidate['version'];

  return (
    typeof candidate['eventId'] === 'string' &&
    candidate['eventId'].length > 0 &&
    typeof candidate['orderId'] === 'string' &&
    candidate['orderId'].length > 0 &&
    typeof candidate['status'] === 'string' &&
    typeof version === 'number' &&
    Number.isInteger(version) &&
    version >= 0 &&
    typeof candidate['occurredAt'] === 'string' &&
    candidate['occurredAt'].length > 0
  );
}