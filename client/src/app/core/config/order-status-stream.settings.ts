import { InjectionToken } from '@angular/core';

export interface OrderStatusStreamRetryPolicy {
  readonly maxAttempts: number;
  readonly initialDelayMs: number;
  readonly maxDelayMs: number;
  readonly backoffMultiplier: number;
}

export interface OrderStatusStreamBufferLimits {
  readonly maxEvents: number;
  readonly flushIntervalMs: number;
}

export interface OrderStatusStreamSettings {
  readonly apiBaseUrl: string;
  readonly streamPath: string;
  readonly streamUrl: string;
  readonly eventName: string;
  readonly retry: OrderStatusStreamRetryPolicy;
  readonly buffer: OrderStatusStreamBufferLimits;
}

export const DEFAULT_ORDER_STATUS_STREAM_SETTINGS: OrderStatusStreamSettings = {
  apiBaseUrl: 'http://localhost:3000',
  streamPath: '/orders/status-events/stream',
  streamUrl: 'http://localhost:3000/orders/status-events/stream',
  eventName: 'order-status',
  retry: {
    maxAttempts: 5,
    initialDelayMs: 500,
    maxDelayMs: 10_000,
    backoffMultiplier: 2,
  },
  buffer: {
    maxEvents: 200,
    flushIntervalMs: 100,
  },
};

export type OrderStatusStreamRetrySettings = OrderStatusStreamRetryPolicy;
export type OrderStatusStreamBufferSettings = OrderStatusStreamBufferLimits;
export type OrderStatusStreamConfig = OrderStatusStreamSettings;

export const ORDER_STATUS_STREAM_DEFAULTS =
  DEFAULT_ORDER_STATUS_STREAM_SETTINGS;
export const ORDER_STATUS_STREAM_SETTINGS_DEFAULTS =
  DEFAULT_ORDER_STATUS_STREAM_SETTINGS;

export const ORDER_STATUS_STREAM_SETTINGS =
  new InjectionToken<OrderStatusStreamSettings>(
    'ORDER_STATUS_STREAM_SETTINGS',
    {
      providedIn: 'root',
      factory: () => DEFAULT_ORDER_STATUS_STREAM_SETTINGS,
    },
  );

export const ORDER_STATUS_STREAM_CONFIG = ORDER_STATUS_STREAM_SETTINGS;