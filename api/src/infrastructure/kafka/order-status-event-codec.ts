import { OrderStatusEvent, OrderStatusEventInput } from '../../domain/models/order-status-event';

/**
 * Codificador del evento canónico de estado de orden.
 *
 * El formato en el topic es JSON UTF-8. El productor lo usa para serializar y
 * el consumidor para decodificar; ambos lados comparten este contrato para que
 * el evento no dependa de detalles de KafkaJS.
 */
export class OrderStatusEventCodec {
  /** Serializa el evento a texto JSON UTF-8 listo para el campo value del mensaje. */
  encode(event: OrderStatusEvent): string {
    const primitives = event.toPrimitives();
    return JSON.stringify({
      eventId: primitives.eventId,
      orderId: primitives.orderId,
      status: primitives.status,
      version: primitives.version,
      occurredAt: primitives.occurredAt,
    });
  }

  /** Alias compatible con los nombres que buscan los adaptadores de Kafka. */
  serialize(event: OrderStatusEvent): string {
    return this.encode(event);
  }

  /** Decodifica texto JSON en un evento de dominio. Lanza si el contenido no es válido. */
  decode(text: string): OrderStatusEvent {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (cause) {
      throw new Error(
        `El contenido del mensaje no es JSON válido (${cause instanceof Error ? cause.message : String(cause)}).`,
      );
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new Error('El contenido del mensaje debe ser un objeto JSON.');
    }

    const record = parsed as Record<string, unknown>;
    const input: OrderStatusEventInput = {
      eventId: record.eventId as string,
      orderId: record.orderId as string,
      status: record.status as string,
      version: record.version as number,
      occurredAt: record.occurredAt as string | undefined,
    };
    return OrderStatusEvent.from(input);
  }

  /** Alias de decode para consumidores que esperan el nombre deserialize. */
  deserialize(text: string): OrderStatusEvent {
    return this.decode(text);
  }
}