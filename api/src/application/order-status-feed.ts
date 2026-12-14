import { Injectable } from '@nestjs/common';

import { OrderStatusEvent } from '../domain/models/order-status-event';
import { OrderStatusObserver } from '../domain/models/order-status-observer';
import { LiveOrderStatusStream } from '../domain/ports/live-order-status-stream.port';
import { OrderStatusEventSink } from '../domain/ports/order-status-event-sink.port';

/**
 * Caso de uso que mantiene el flujo en vivo de estados de órdenes.
 *
 * Actúa como sink de los eventos que entrega el consumidor Kafka y como
 * punto de suscripción de los observadores que alimentan el stream SSE.
 *
 * SUPERFICIE DE PRÁCTICA: completa los métodos marcados con TODO(reto)
 * sin cambiar las firmas públicas ni introducir dependencias hacia Kafka
 * o hacia el transporte HTTP.
 */
@Injectable()
export class OrderStatusFeed implements OrderStatusEventSink {
  private readonly observers = new Set<OrderStatusObserver>();

  private liveStream?: LiveOrderStatusStream;

  /**
   * Registra un observador y devuelve la función de baja asociada.
   * La suscripción debe ser explícita para que el adaptador SSE pueda
   * cancelarla cuando el cliente cierra la conexión.
   */
  subscribe(observer: OrderStatusObserver): () => void {
    // TODO(reto): validar el observador, registrarlo y devolver una baja idempotente.
    throw new Error('TODO(reto): subscribe');
  }

  /**
   * Elimina un observador previamente registrado sin alterar las demás
   * suscripciones activas.
   */
  unsubscribe(observer: OrderStatusObserver): void {
    // TODO(reto): eliminar el observador respetando la identidad de la suscripción.
    throw new Error('TODO(reto): unsubscribe');
  }

  /**
   * Entrega el evento a los observadores conectados. La promesa solo debe
   * resolverse cuando todos los observadores hayan procesado el evento.
   */
  async emit(event: OrderStatusEvent): Promise<void> {
    // TODO(reto): recorrer los observadores, propagar sus fallos y evitar difusiones parciales silenciosas.
    throw new Error('TODO(reto): emit');
  }

  /**
   * Enlaza la fuente en vivo que alimenta este feed cuando el adaptador
   * de entrada trabaja por suscripción en lugar de invocar emit directamente.
   */
  attachLiveStream(liveStream: LiveOrderStatusStream): void {
    // TODO(reto): conservar la referencia y definir cómo se inicia y detiene el flujo.
    throw new Error('TODO(reto): attachLiveStream');
  }

  get subscriberCount(): number {
    return this.observers.size;
  }
}

export { OrderStatusFeed as LiveOrderStatusFeed };