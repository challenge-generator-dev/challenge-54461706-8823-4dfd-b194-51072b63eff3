import { InjectionToken } from '@angular/core';

/**
 * Mensaje SSE normalizado por el adaptador de navegador. El núcleo sólo
 * necesita el payload y los metadatos del evento, nunca la instancia nativa
 * de EventSource ni de MessageEvent.
 */
export interface EventSourceMessage {
  readonly data: string;
  readonly type?: string;
  readonly lastEventId?: string;
  readonly origin?: string;
}

/**
 * Callbacks del canal SSE. eventName permite que un adaptador genérico se
 * suscriba al evento con nombre sin conocer el significado de dominio.
 */
export interface EventSourceClientHandlers {
  readonly eventName?: string;
  onOpen(): void;
  onMessage(message: EventSourceMessage): void;
  onError(error: unknown): void;
}

export interface EventSourceSubscription {
  close(): void;
}

export type EventSourceClientResult =
  | EventSourceSubscription
  | (() => void)
  | void;

/**
 * Puerto de salida del cliente SSE. open devuelve una suscripción, una
 * función de limpieza o void cuando el propio cliente expone close().
 * Las variantes connect/subscribe se admiten para adaptadores que nombran
 * la operación con la convención del canal en lugar de la del navegador.
 */
export interface EventSourceClient {
  open?(
    url: string,
    handlers: EventSourceClientHandlers,
  ): EventSourceClientResult;
  connect?(
    url: string,
    handlers: EventSourceClientHandlers,
  ): EventSourceClientResult;
  subscribe?(
    url: string,
    handlers: EventSourceClientHandlers,
  ): EventSourceClientResult;
  close?(): void;
}

export type EventSourceClientCallbacks = EventSourceClientHandlers;
export type EventSourceClientConnection = EventSourceSubscription;
export type EventSourceClientSubscription = EventSourceSubscription;

export const EVENT_SOURCE_CLIENT =
  new InjectionToken<EventSourceClient>('EVENT_SOURCE_CLIENT');