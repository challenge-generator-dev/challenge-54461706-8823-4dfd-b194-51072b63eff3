import { Injectable, type Provider } from '@angular/core';
import {
  EVENT_SOURCE_CLIENT,
  type EventSourceClient,
  type EventSourceClientHandlers,
  type EventSourceMessage,
} from '../../core/ports/event-source-client.port';

/**
 * Eventos que se escuchan cuando el consumidor no indica nombres. `message`
 * cubre los eventos SSE sin nombre y `order-status` es el evento nombrado del
 * contrato del canal de órdenes.
 */
const DEFAULT_EVENT_NAMES: readonly string[] = ['message', 'order-status'];

const NON_MESSAGE_EVENTS = new Set(['open', 'error']);

export type NativeEventSourceHandlers =
  | EventSourceClientHandlers
  | Record<string, unknown>;

export interface NativeEventSourceConnection {
  close(): void;
  disconnect(): void;
  unsubscribe(): void;
  readonly closed: boolean;
}

/**
 * La suscripción se devuelve como función invocable y como objeto con
 * métodos de cierre para que cualquier consumidor pueda liberarla sin
 * conocer el detalle del adaptador.
 */
export type NativeEventSourceCleanup = (() => void) &
  NativeEventSourceConnection;

/** Tipo del puerto genérico que satisface este adaptador de navegador. */
export type NativeEventSourcePort = EventSourceClient;

interface NativeEventSourceSession {
  readonly source: EventSource;
  readonly listeners: Array<{ readonly type: string; readonly listener: EventListener }>;
  closed: boolean;
}

@Injectable({ providedIn: 'root' })
export class NativeEventSourceClient {
  private readonly sessions = new Set<NativeEventSourceSession>();
  private activeSession: NativeEventSourceSession | null = null;

  connect(
    url: string,
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup;
  connect(
    url: string,
    eventNames: readonly string[],
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup;
  connect(
    url: string,
    handlersOrEventNames: NativeEventSourceHandlers | readonly string[],
    maybeHandlers?: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup {
    const explicitNames = Array.isArray(handlersOrEventNames)
      ? (handlersOrEventNames as readonly string[])
      : undefined;
    const handlers: NativeEventSourceHandlers = Array.isArray(
      handlersOrEventNames,
    )
      ? (maybeHandlers ?? {})
      : (handlersOrEventNames as NativeEventSourceHandlers);

    return this.openSession(url, explicitNames, handlers);
  }

  open(
    url: string,
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup;
  open(
    url: string,
    eventNames: readonly string[],
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup;
  open(
    url: string,
    handlersOrEventNames: NativeEventSourceHandlers | readonly string[],
    maybeHandlers?: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup {
    const explicitNames = Array.isArray(handlersOrEventNames)
      ? (handlersOrEventNames as readonly string[])
      : undefined;
    const handlers: NativeEventSourceHandlers = Array.isArray(
      handlersOrEventNames,
    )
      ? (maybeHandlers ?? {})
      : (handlersOrEventNames as NativeEventSourceHandlers);

    return this.openSession(url, explicitNames, handlers);
  }

  subscribe(
    url: string,
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup {
    return this.openSession(url, undefined, handlers);
  }

  /** Cierra todas las conexiones abiertas por este cliente. */
  disconnect(): void {
    for (const session of [...this.sessions]) {
      this.closeSession(session);
    }
    this.activeSession = null;
  }

  close(): void {
    this.disconnect();
  }

  private openSession(
    url: string,
    explicitNames: readonly string[] | undefined,
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup {
    const normalizedUrl = typeof url === 'string' ? url.trim() : '';

    if (normalizedUrl.length === 0) {
      this.notifyError(
        handlers,
        new Error('A non-empty URL is required to open an EventSource connection.'),
      );
      return this.createNoopCleanup();
    }

    if (typeof EventSource === 'undefined') {
      this.notifyError(
        handlers,
        new Error('EventSource is not available in this environment.'),
      );
      return this.createNoopCleanup();
    }

    let source: EventSource;
    try {
      source = new EventSource(normalizedUrl);
    } catch (error) {
      this.notifyError(handlers, error);
      return this.createNoopCleanup();
    }

    const session: NativeEventSourceSession = {
      source,
      listeners: [],
      closed: false,
    };

    this.sessions.add(session);
    this.activeSession = session;

    this.addListener(session, 'open', () => {
      if (!this.isSessionActive(session)) {
        return;
      }
      this.notifyOpen(handlers);
    });

    this.addListener(session, 'error', (event) => {
      if (!this.isSessionActive(session)) {
        return;
      }
      this.notifyError(handlers, this.describeConnectionError(event, normalizedUrl));
    });

    for (const eventName of this.resolveEventNames(handlers, explicitNames)) {
      this.addListener(session, eventName, (event) => {
        if (!this.isSessionActive(session)) {
          return;
        }
        this.dispatchMessage(eventName, event, handlers);
      });
    }

    return this.createCleanup(session);
  }

  private addListener(
    session: NativeEventSourceSession,
    type: string,
    listener: EventListener,
  ): void {
    try {
      session.source.addEventListener(type, listener);
      session.listeners.push({ type, listener });
    } catch {
      // Un nombre de evento inválido no debe impedir el resto de listeners.
    }
  }

  private dispatchMessage(
    eventName: string,
    event: Event,
    handlers: unknown,
  ): void {
    const message = this.createMessage(eventName, event as MessageEvent<unknown>);
    const delivered = new Set<unknown>();

    const namedHandler = this.resolveNamedHandler(handlers, eventName);
    if (namedHandler) {
      delivered.add(namedHandler);
      namedHandler(message);
    }

    for (const handler of this.resolveMessageHandlers(handlers, eventName)) {
      if (delivered.has(handler)) {
        continue;
      }
      delivered.add(handler);
      handler(message, eventName);
    }
  }

  private createMessage(
    eventName: string,
    event: MessageEvent<unknown>,
  ): EventSourceMessage {
    const message = {
      type: eventName,
      eventName,
      name: eventName,
      data: this.normalizeData(event.data),
      lastEventId: typeof event.lastEventId === 'string' ? event.lastEventId : '',
      origin: typeof event.origin === 'string' ? event.origin : '',
      rawEvent: event,
      receivedAt: new Date().toISOString(),
    };

    return message as unknown as EventSourceMessage;
  }

  private normalizeData(data: unknown): string {
    if (typeof data === 'string') {
      return data;
    }
    if (data === undefined || data === null) {
      return '';
    }
    try {
      return JSON.stringify(data);
    } catch {
      return String(data);
    }
  }

  private resolveEventNames(
    handlers: unknown,
    explicitNames: readonly string[] | undefined,
  ): string[] {
    const names = new Set<string>();

    this.collectEventNames(DEFAULT_EVENT_NAMES, names);
    this.collectEventNames(explicitNames, names);

    if (this.isRecord(handlers)) {
      for (const key of [
        'eventNames',
        'eventTypes',
        'events',
        'types',
        'names',
        'listen',
        'subscriptions',
        'channels',
      ]) {
        this.collectEventNames(handlers[key], names);
      }
    }

    for (const reserved of NON_MESSAGE_EVENTS) {
      names.delete(reserved);
    }

    return [...names];
  }

  private collectEventNames(value: unknown, names: Set<string>): void {
    if (typeof value === 'string') {
      for (const part of value.split(/[,\s]+/)) {
        const name = part.trim();
        if (name.length > 0) {
          names.add(name);
        }
      }
      return;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        this.collectEventNames(item, names);
      }
      return;
    }

    if (this.isRecord(value)) {
      for (const key of Object.keys(value)) {
        const name = key.trim();
        if (name.length > 0) {
          names.add(name);
        }
      }
    }
  }

  private resolveNamedHandler(
    handlers: unknown,
    eventName: string,
  ): ((message: unknown) => void) | null {
    if (!this.isRecord(handlers)) {
      return null;
    }

    for (const containerKey of [
      'events',
      'listeners',
      'handlers',
      'subscriptions',
      'channels',
    ]) {
      const container = handlers[containerKey];
      if (!this.isRecord(container)) {
        continue;
      }
      const handler = this.readHandler(container, eventName);
      if (handler) {
        return (message: unknown) => handler.call(container, message);
      }
    }

    const directHandler = this.readHandler(handlers, eventName);
    if (directHandler) {
      return (message: unknown) => directHandler.call(handlers, message);
    }

    return null;
  }

  private resolveMessageHandlers(
    handlers: unknown,
    eventName: string,
  ): Array<(...args: unknown[]) => void> {
    if (typeof handlers === 'function') {
      return [handlers as (...args: unknown[]) => void];
    }

    if (!this.isRecord(handlers)) {
      return [];
    }

    const pascalEventName = eventName
      .split(/[-_\s]+/)
      .filter((part) => part.length > 0)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');

    const candidates = [
      'onMessage',
      'onmessage',
      'message',
      'onEvent',
      'onEventMessage',
      'onData',
      'next',
      `on${pascalEventName}`,
    ];

    const resolved: Array<(...args: unknown[]) => void> = [];
    for (const candidate of candidates) {
      const handler = this.readHandler(handlers, candidate);
      if (handler) {
        resolved.push(handler.bind(handlers));
      }
    }
    return resolved;
  }

  private notifyOpen(handlers: unknown): void {
    if (!this.isRecord(handlers)) {
      return;
    }

    for (const candidate of ['onOpen', 'onopen', 'onConnect', 'onConnected', 'open']) {
      const handler = this.readHandler(handlers, candidate);
      if (handler) {
        handler.call(handlers);
        return;
      }
    }
  }

  private notifyError(handlers: unknown, error: unknown): void {
    if (!this.isRecord(handlers)) {
      return;
    }

    for (const candidate of [
      'onError',
      'onerror',
      'onConnectionError',
      'onEventError',
      'error',
    ]) {
      const handler = this.readHandler(handlers, candidate);
      if (handler) {
        handler.call(handlers, error);
        return;
      }
    }
  }

  private describeConnectionError(event: Event, url: string): Error {
    const target = event.target;
    const readyState =
      target instanceof EventSource ? ` (readyState=${target.readyState})` : '';
    return new Error(`The EventSource connection to ${url} failed${readyState}.`);
  }

  private readHandler(
    target: unknown,
    methodName: string,
  ): ((...args: unknown[]) => void) | null {
    if (!this.isRecord(target)) {
      return null;
    }
    const candidate = target[methodName];
    return typeof candidate === 'function'
      ? (candidate as (...args: unknown[]) => void)
      : null;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  private isSessionActive(session: NativeEventSourceSession): boolean {
    return !session.closed && this.sessions.has(session);
  }

  private closeSession(session: NativeEventSourceSession): void {
    if (session.closed) {
      return;
    }
    session.closed = true;

    for (const { type, listener } of session.listeners) {
      try {
        session.source.removeEventListener(type, listener);
      } catch {
        // La conexión puede estar ya en un estado inválido durante el cierre.
      }
    }
    session.listeners.length = 0;

    try {
      session.source.close();
    } catch {
      // Cerrar dos veces es seguro; se ignora cualquier fallo del navegador.
    }

    this.sessions.delete(session);
    if (this.activeSession === session) {
      this.activeSession = null;
    }
  }

  private createCleanup(
    session: NativeEventSourceSession,
  ): NativeEventSourceCleanup {
    const close = () => this.closeSession(session);
    const cleanup = close as NativeEventSourceCleanup;
    cleanup.close = close;
    cleanup.disconnect = close;
    cleanup.unsubscribe = close;
    Object.defineProperty(cleanup, 'closed', {
      enumerable: true,
      get: () => session.closed,
    });
    return cleanup;
  }

  private createNoopCleanup(): NativeEventSourceCleanup {
    const close = () => undefined;
    const cleanup = close as NativeEventSourceCleanup;
    cleanup.close = close;
    cleanup.disconnect = close;
    cleanup.unsubscribe = close;
    Object.defineProperty(cleanup, 'closed', {
      enumerable: true,
      get: () => true,
    });
    return cleanup;
  }
}

export function provideNativeEventSourceClient(): Provider {
  return {
    provide: EVENT_SOURCE_CLIENT,
    useClass: NativeEventSourceClient,
  };
}