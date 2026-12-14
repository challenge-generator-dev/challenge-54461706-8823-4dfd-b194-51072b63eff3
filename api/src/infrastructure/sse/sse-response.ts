import type { ServerResponse } from 'http';

import type { OrderStatusEvent } from '../../domain/models/order-status-event';

export const ORDER_STATUS_SSE_EVENT_NAME = 'order-status';
export const DEFAULT_SSE_HEARTBEAT_COMMENT = 'heartbeat';

const SSE_HEADERS: Readonly<Record<string, string>> = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
};

export interface SseResponseOptions {
  eventName?: string;
  heartbeatComment?: string;
}

function sanitizeField(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function formatData(payload: string): string {
  return payload
    .split(/\r\n|\r|\n/)
    .map((line) => `data: ${line}`)
    .join('\n');
}

/**
 * Adaptador de infraestructura que encapsula el formato SSE sobre una respuesta
 * HTTP de Node. Es responsable de las cabeceras, los marcos de eventos y los
 * comentarios de heartbeat; no conoce el origen de los eventos ni administra
 * suscripciones o temporizadores.
 */
export class SseResponse {
  private readonly eventName: string;
  private readonly heartbeatComment: string;
  private openedState = false;
  private closedState = false;

  constructor(
    private readonly response: ServerResponse,
    options: SseResponseOptions | string = {},
  ) {
    const settings: SseResponseOptions =
      typeof options === 'string' ? { eventName: options } : options;

    this.eventName =
      sanitizeField(settings.eventName ?? ORDER_STATUS_SSE_EVENT_NAME) ||
      ORDER_STATUS_SSE_EVENT_NAME;
    this.heartbeatComment =
      sanitizeField(settings.heartbeatComment ?? DEFAULT_SSE_HEARTBEAT_COMMENT) ||
      DEFAULT_SSE_HEARTBEAT_COMMENT;
  }

  get isOpen(): boolean {
    return this.openedState && !this.isClosed;
  }

  get isClosed(): boolean {
    return (
      this.closedState || this.response.writableEnded || this.response.destroyed
    );
  }

  open(): this {
    if (this.openedState || this.closedState) {
      return this;
    }

    if (this.response.writableEnded || this.response.destroyed) {
      this.closedState = true;
      return this;
    }

    if (!this.response.headersSent) {
      this.response.statusCode = 200;
      for (const [name, value] of Object.entries(SSE_HEADERS)) {
        this.response.setHeader(name, value);
      }
    }

    this.openedState = true;
    this.response.flushHeaders();
    return this;
  }

  initialize(): this {
    return this.open();
  }

  init(): this {
    return this.open();
  }

  send(event: OrderStatusEvent): void {
    const payload = JSON.stringify(event.toPrimitives());
    const eventId = sanitizeField(event.eventId);
    const frame = [
      `id: ${eventId}`,
      `event: ${this.eventName}`,
      formatData(payload),
      '',
      '',
    ].join('\n');

    this.writeFrame(frame);
  }

  writeEvent(event: OrderStatusEvent): void {
    this.send(event);
  }

  write(event: OrderStatusEvent): void {
    this.send(event);
  }

  heartbeat(timestamp: Date = new Date()): void {
    if (!Number.isFinite(timestamp.getTime())) {
      throw new RangeError('El heartbeat SSE requiere una fecha válida.');
    }

    this.writeFrame(
      `: ${this.heartbeatComment} ${timestamp.toISOString()}\n\n`,
    );
  }

  writeHeartbeat(timestamp: Date = new Date()): void {
    this.heartbeat(timestamp);
  }

  close(): void {
    if (this.closedState) {
      return;
    }

    this.closedState = true;
    if (!this.response.writableEnded && !this.response.destroyed) {
      this.response.end();
    }
  }

  end(): void {
    this.close();
  }

  private writeFrame(frame: string): void {
    if (this.isClosed) {
      this.closedState = true;
      return;
    }

    this.open();
    if (!this.isClosed) {
      this.response.write(frame);
    }
  }
}

export { SseResponse as SseResponseWriter };
export default SseResponse;