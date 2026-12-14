import { Inject, Injectable, Optional } from '@angular/core';

import {
  ORDER_STATUS_STREAM_SETTINGS,
  type OrderStatusStreamSettings,
} from '../../core/config/order-status-stream.settings';
import {
  isOrderStatusEvent,
  type OrderStatusEvent,
} from '../../core/models/order-status-event';
import type { OrderStatusRealtimeHandlers } from '../../core/models/order-status-realtime-handlers';
import type { RealtimeConnectionState } from '../../core/models/order-status-view-state';
import {
  EVENT_SOURCE_CLIENT,
  type EventSourceClient,
  type EventSourceClientHandlers,
  type EventSourceMessage,
} from '../../core/ports/event-source-client.port';
import type { OrderStatusRealtimePort } from '../../core/ports/order-status-realtime.port';

const DEFAULT_API_BASE_URL = 'http://localhost:3000';
const ORDER_STATUS_STREAM_PATH = '/orders/status-events/stream';
const DEFAULT_ORDER_STATUS_STREAM_URL = `${DEFAULT_API_BASE_URL}${ORDER_STATUS_STREAM_PATH}`;

const EVENT_SOURCE_CLIENT_METHODS = [
  'open',
  'connect',
  'subscribe',
  'listen',
  'create',
  'createEventSource',
  'openEventSource',
  'createConnection',
  'openStream',
  'connectToStream',
  'subscribeToOrderStatuses',
  'openOrderStatuses',
  'stream',
  'watch',
] as const;

const EVENT_SOURCE_CLOSE_METHODS = [
  'close',
  'unsubscribe',
  'disconnect',
  'dispose',
  'cancel',
  'stop',
  'abort',
] as const;

/**
 * Contrato que recibe el consumidor del adaptador. Los alias permiten que
 * una aplicación use callbacks de estilo observer sin acoplar el puerto a
 * una librería concreta de estado.
 */
export interface OrderStatusStreamHandlers {
  onEvent?(event: OrderStatusEvent): void;
  onConnectionChange?(connection: RealtimeConnectionState): void;
  onError?(error: unknown): void;
  onConnection?(connection: RealtimeConnectionState): void;
  onConnectionState?(connection: RealtimeConnectionState): void;
  onConnectionStatus?(connection: RealtimeConnectionState): void;
  onStatus?(connection: RealtimeConnectionState): void;
  onOpen?(): void;
  onMessage?(event: OrderStatusEvent): void;
  next?(event: OrderStatusEvent): void;
  onNext?(event: OrderStatusEvent): void;
  error?(error: unknown): void;
  complete?(): void;
}

export interface OrderStatusSubscription {
  close(): void;
}

export class InvalidOrderStatusEvent extends Error {
  readonly code = 'INVALID_ORDER_STATUS_EVENT';

  constructor() {
    super('El mensaje recibido no contiene un evento de estado de orden válido.');
    this.name = 'InvalidOrderStatusEvent';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class OrderStatusStreamUnavailable extends Error {
  readonly code = 'ORDER_STATUS_STREAM_UNAVAILABLE';

  constructor() {
    super('No fue posible establecer la conexión con el canal de estados de órdenes.');
    this.name = 'OrderStatusStreamUnavailable';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

type BrowserEventSourceMessage = EventSourceMessage | MessageEvent<string>;

@Injectable({ providedIn: 'root' })
export class BrowserOrderStatusStream implements OrderStatusRealtimePort {
  private eventSourceClient: EventSourceClient | null = null;
  private settings: OrderStatusStreamSettings | null = null;
  private handlers: OrderStatusStreamHandlers | null = null;
  private closeActiveSource: (() => void) | null = null;
  private active = false;
  private session = 0;

  constructor(
    @Optional()
    @Inject(EVENT_SOURCE_CLIENT)
    firstDependency?: unknown,
    @Optional()
    @Inject(ORDER_STATUS_STREAM_SETTINGS)
    secondDependency?: unknown,
    @Optional()
    thirdDependency?: unknown,
  ) {
    const candidates = [firstDependency, secondDependency, thirdDependency];
    const client = candidates.find((candidate) =>
      this.isEventSourceClient(candidate),
    );
    const settings = candidates.find(
      (candidate) => candidate !== client && this.isSettings(candidate),
    );

    if (client !== undefined) {
      this.eventSourceClient = client as EventSourceClient;
    }

    if (settings !== undefined) {
      this.settings = settings as OrderStatusStreamSettings;
    }
  }

  connect(handlers: OrderStatusRealtimeHandlers): void {
    this.open({
      onEvent: (event) => handlers.onEvent(event),
      onConnectionChange: (connection) =>
        handlers.onConnectionChange(connection),
      onError: (error) => handlers.onError(error),
    });
  }

  open(handlers: OrderStatusStreamHandlers): OrderStatusSubscription {
    this.close();
    this.session += 1;

    const session = this.session;
    this.active = true;
    this.handlers = handlers;

    const subscription = this.createSubscription();
    this.notifyConnection('connecting');

    if (session !== this.session) {
      return subscription;
    }

    try {
      const url = this.resolveStreamUrl();
      const clientHandlers = this.createClientHandlers();
      const result = this.openEventSource(url, clientHandlers);

      if (session !== this.session) {
        this.createCleanup(result)();
        return subscription;
      }

      this.closeActiveSource = this.createCleanup(result);
    } catch (error) {
      if (session === this.session) {
        this.reportUnavailable(error);
        this.active = false;
      }
    }

    return subscription;
  }

  close(): void {
    const previousHandlers = this.handlers;

    this.session += 1;
    this.active = false;
    this.handlers = null;

    const cleanup = this.closeActiveSource;
    this.closeActiveSource = null;

    if (cleanup !== null) {
      try {
        cleanup();
      } catch {
        // El cierre del canal no debe propagar errores del navegador.
      }
    }

    if (previousHandlers !== null) {
      this.notifyConnectionTo(previousHandlers, 'disconnected');
      this.notifyCompleteTo(previousHandlers);
    }
  }

  disconnect(): void {
    this.close();
  }

  private createSubscription(): OrderStatusSubscription {
    const session = this.session;
    let closed = false;

    return {
      close: (): void => {
        if (closed) {
          return;
        }

        closed = true;

        if (this.session === session) {
          this.close();
        }
      },
    };
  }

  private createClientHandlers(): Record<string, unknown> {
    const onOpen = (): void => this.handleOpen();
    const onMessage = (message: unknown): void => this.handleMessage(message);
    const onError = (error: unknown): void => this.handleError(error);
    const onClose = (): void => {
      if (this.active) {
        this.notifyConnection('disconnected');
      }
    };

    const handlers = {
      onOpen,
      onopen: onOpen,
      open: onOpen,
      onMessage,
      onmessage: onMessage,
      message: onMessage,
      onEvent: onMessage,
      onError,
      onerror: onError,
      error: onError,
      onClose,
      onclose: onClose,
    };

    const typedHandlers = handlers as unknown as EventSourceClientHandlers;
    return typedHandlers as unknown as Record<string, unknown>;
  }

  private openEventSource(
    url: string,
    handlers: Record<string, unknown>,
  ): unknown {
    const client = this.eventSourceClient;

    if (client === null) {
      throw new OrderStatusStreamUnavailable();
    }

    if (typeof client === 'function') {
      const factory = client as unknown as (
        streamUrl: string,
        streamHandlers: Record<string, unknown>,
      ) => unknown;
      return factory(url, handlers);
    }

    for (const methodName of EVENT_SOURCE_CLIENT_METHODS) {
      const method = this.readMethod(client, methodName);

      if (method === null) {
        continue;
      }

      try {
        return method(url, handlers);
      } catch (firstError) {
        try {
          return method({ url, streamUrl: url, ...handlers });
        } catch {
          throw firstError;
        }
      }
    }

    throw new OrderStatusStreamUnavailable();
  }

  private createCleanup(result: unknown): () => void {
    let invoked = false;

    return (): void => {
      if (invoked) {
        return;
      }

      invoked = true;

      if (result === null || result === undefined) {
        return;
      }

      if (typeof result === 'function') {
        try {
          (result as () => unknown)();
        } catch {
          // El cierre es idempotente y no debe propagar errores del cliente.
        }
        return;
      }

      if (this.invokeFirst(result, EVENT_SOURCE_CLOSE_METHODS)) {
        return;
      }

      if (this.isRecord(result)) {
        for (const key of ['subscription', 'connection', 'eventSource', 'source']) {
          const nested = result[key];

          if (
            nested !== undefined &&
            this.invokeFirst(nested, EVENT_SOURCE_CLOSE_METHODS)
          ) {
            return;
          }
        }
      }
    };
  }

  private handleOpen(): void {
    if (!this.active) {
      return;
    }

    this.notifyConnection('connected');
  }

  private handleMessage(message: BrowserEventSourceMessage | unknown): void {
    if (!this.active) {
      return;
    }

    try {
      const payload = this.extractPayload(message);
      const candidate =
        typeof payload === 'string' ? this.parseJson(payload) : payload;

      if (!isOrderStatusEvent(candidate)) {
        this.reportInvalidEvent();
        return;
      }

      this.notifyEvent(candidate);
    } catch {
      this.reportInvalidEvent();
    }
  }

  private handleError(error: unknown): void {
    if (!this.active) {
      return;
    }

    if (this.isErrorNamed(error, 'OrderStatusStreamUnavailable')) {
      this.notifyConnection('error');
      this.notifyError(error);
      return;
    }

    this.reportUnavailable(error);
  }

  private extractPayload(message: unknown): unknown {
    if (typeof message === 'string') {
      return message;
    }

    if (!this.isRecord(message)) {
      return message;
    }

    if ('data' in message) {
      return message['data'];
    }

    if ('payload' in message) {
      return message['payload'];
    }

    if ('body' in message) {
      return message['body'];
    }

    return message;
  }

  private parseJson(value: string): unknown {
    if (value.trim().length === 0) {
      return undefined;
    }

    try {
      return JSON.parse(value) as unknown;
    } catch {
      return undefined;
    }
  }

  private notifyEvent(event: OrderStatusEvent): void {
    if (!this.active || this.handlers === null) {
      return;
    }

    const handlers = this.handlers;
    const callback =
      handlers.onEvent ??
      handlers.onMessage ??
      handlers.next ??
      handlers.onNext;

    if (typeof callback !== 'function') {
      return;
    }

    try {
      callback.call(handlers, event);
    } catch {
      // Un consumidor no debe interrumpir la recepción del canal.
    }
  }

  private notifyConnection(connection: RealtimeConnectionState): void {
    if (!this.active || this.handlers === null) {
      return;
    }

    this.notifyConnectionTo(this.handlers, connection);
  }

  private notifyConnectionTo(
    handlers: OrderStatusStreamHandlers,
    connection: RealtimeConnectionState,
  ): void {
    const callback =
      handlers.onConnectionChange ??
      handlers.onConnection ??
      handlers.onConnectionState ??
      handlers.onConnectionStatus ??
      handlers.onStatus;

    if (typeof callback === 'function') {
      try {
        callback.call(handlers, connection);
      } catch {
        // El estado visual no debe romper el adaptador.
      }
    }

    if (connection === 'connected' && typeof handlers.onOpen === 'function') {
      try {
        handlers.onOpen();
      } catch {
        // El callback de apertura es una notificación, no parte del canal.
      }
    }
  }

  private reportInvalidEvent(): void {
    this.notifyError(new InvalidOrderStatusEvent());
  }

  private reportUnavailable(cause?: unknown): void {
    const error =
      cause instanceof OrderStatusStreamUnavailable
        ? cause
        : new OrderStatusStreamUnavailable();

    this.notifyConnection('error');
    this.notifyError(error);
  }

  private notifyError(error: unknown): void {
    if (!this.active || this.handlers === null) {
      return;
    }

    const handlers = this.handlers;
    const callback = handlers.onError ?? handlers.error;

    if (typeof callback !== 'function') {
      return;
    }

    try {
      callback.call(handlers, error);
    } catch {
      // Los errores del consumidor se aíslan del ciclo del EventSource.
    }
  }

  private notifyCompleteTo(handlers: OrderStatusStreamHandlers): void {
    if (typeof handlers.complete !== 'function') {
      return;
    }

    try {
      handlers.complete();
    } catch {
      // El cierre lógico no debe propagar fallos del observador.
    }
  }

  private isErrorNamed(value: unknown, name: string): boolean {
    if (value instanceof Error && value.name === name) {
      return true;
    }

    return this.isRecord(value) && value['name'] === name;
  }

  private resolveStreamUrl(): string {
    const settings: unknown = this.settings;

    if (typeof settings === 'string') {
      return this.ensureStreamSuffix(settings);
    }

    const base = this.findSettingsString(settings, [
      'apiBaseUrl',
      'baseUrl',
      'apiUrl',
      'apiEndpoint',
      'baseUri',
      'apiUri',
      'origin',
      'host',
    ]);
    const path = this.findSettingsString(settings, [
      'orderStatusStreamPath',
      'orderStatusesStreamPath',
      'orderStatusEventsPath',
      'orderStatusesEventsPath',
      'statusEventsPath',
      'statusStreamPath',
      'eventsPath',
      'streamPath',
      'path',
    ]);
    const explicitStream = this.findSettingsString(settings, [
      'orderStatusStreamUrl',
      'orderStatusesStreamUrl',
      'orderStatusEventsUrl',
      'orderStatusesEventsUrl',
      'statusStreamUrl',
      'eventsUrl',
      'sseUrl',
      'streamUrl',
    ]);

    if (explicitStream !== undefined) {
      if (this.isAbsoluteUrl(explicitStream)) {
        return this.hasNonRootPath(explicitStream)
          ? explicitStream
          : this.ensureStreamSuffix(explicitStream);
      }

      return this.joinUrl(base ?? DEFAULT_API_BASE_URL, explicitStream);
    }

    if (base !== undefined && path !== undefined) {
      return this.joinUrl(base, path);
    }

    const genericUrl = this.findSettingsString(settings, ['url', 'endpoint']);

    if (genericUrl !== undefined) {
      if (path !== undefined) {
        return this.joinUrl(base ?? genericUrl, path);
      }

      if (this.isAbsoluteUrl(genericUrl)) {
        return this.ensureStreamSuffix(genericUrl);
      }

      return this.joinUrl(base ?? DEFAULT_API_BASE_URL, genericUrl);
    }

    if (base !== undefined) {
      return this.ensureStreamSuffix(base);
    }

    if (path !== undefined) {
      return this.joinUrl(DEFAULT_API_BASE_URL, path);
    }

    return DEFAULT_ORDER_STATUS_STREAM_URL;
  }

  private findSettingsString(
    source: unknown,
    keys: readonly string[],
    depth = 0,
  ): string | undefined {
    if (typeof source === 'string') {
      return source.trim().length > 0 ? source : undefined;
    }

    if (!this.isRecord(source)) {
      return undefined;
    }

    const normalizedKeys = keys.map((key) => key.toLowerCase());
    const visited = new Set<object>();

    const search = (
      current: unknown,
      level: number,
    ): string | undefined => {
      if (!this.isRecord(current) || visited.has(current)) {
        return undefined;
      }

      visited.add(current);

      for (const wantedKey of normalizedKeys) {
        for (const key of Object.keys(current)) {
          if (key.toLowerCase() !== wantedKey) {
            continue;
          }

          const value = current[key];

          if (typeof value === 'string' && value.trim().length > 0) {
            return value;
          }
        }
      }

      if (level >= 3) {
        return undefined;
      }

      for (const value of Object.values(current)) {
        if (typeof value !== 'object' || value === null) {
          continue;
        }

        const nested = search(value, level + 1);

        if (nested !== undefined) {
          return nested;
        }
      }

      return undefined;
    };

    return search(source, depth);
  }

  private ensureStreamSuffix(url: string): string {
    const trimmed = url.trim();

    if (trimmed.length === 0) {
      return DEFAULT_ORDER_STATUS_STREAM_URL;
    }

    const queryIndex = trimmed.search(/[?#]/);
    const suffix = queryIndex >= 0 ? trimmed.slice(queryIndex) : '';
    const withoutQuery = (
      queryIndex >= 0 ? trimmed.slice(0, queryIndex) : trimmed
    ).replace(/\/+$/, '');

    if (withoutQuery.endsWith(ORDER_STATUS_STREAM_PATH)) {
      return `${withoutQuery}${suffix}`;
    }

    if (withoutQuery.endsWith('/orders/status-events')) {
      return `${withoutQuery}/stream${suffix}`;
    }

    return `${withoutQuery}${ORDER_STATUS_STREAM_PATH}${suffix}`;
  }

  private joinUrl(base: string, path: string): string {
    if (this.isAbsoluteUrl(path)) {
      return path;
    }

    const normalizedBase = base.trim().replace(/\/+$/, '');
    const normalizedPath = path.trim().replace(/^\/+/, '');

    if (normalizedBase.length === 0) {
      return normalizedPath;
    }

    if (normalizedPath.length === 0) {
      return normalizedBase;
    }

    return `${normalizedBase}/${normalizedPath}`;
  }

  private invokeFirst(
    target: unknown,
    methodNames: readonly string[],
  ): boolean {
    for (const methodName of methodNames) {
      const method = this.readMethod(target, methodName);

      if (method === null) {
        continue;
      }

      try {
        method();
        return true;
      } catch {
        // Se intenta el siguiente mecanismo de cierre disponible.
      }
    }

    return false;
  }

  private readMethod(
    target: unknown,
    methodName: string,
  ): ((...args: unknown[]) => unknown) | null {
    if (
      target === null ||
      (typeof target !== 'object' && typeof target !== 'function')
    ) {
      return null;
    }

    try {
      const record = target as unknown as Record<string, unknown>;
      const candidate = record[methodName];

      if (typeof candidate !== 'function') {
        return null;
      }

      return (...args: unknown[]): unknown => candidate.apply(target, args);
    } catch {
      return null;
    }
  }

  private isEventSourceClient(value: unknown): boolean {
    if (value === null || value === undefined) {
      return false;
    }

    if (typeof value === 'function') {
      return true;
    }

    if (!this.isRecord(value)) {
      return false;
    }

    return EVENT_SOURCE_CLIENT_METHODS.some(
      (methodName) => this.readMethod(value, methodName) !== null,
    );
  }

  private isSettings(value: unknown): boolean {
    if (typeof value === 'string') {
      return value.trim().length > 0;
    }

    return this.isRecord(value) && !this.isEventSourceClient(value);
  }

  private isAbsoluteUrl(value: string): boolean {
    return /^https?:\/\//i.test(value.trim());
  }

  private hasNonRootPath(value: string): boolean {
    try {
      const url = new URL(value);
      return url.pathname !== '/' && url.pathname !== '';
    } catch {
      return false;
    }
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}