import type { ApiEnvironment } from '../config/api-environment';

// La configuración se resuelve desde el entorno con valores locales por defecto:
// la ausencia de variables nunca debe impedir el arranque de la aplicación.

export const DEFAULT_KAFKA_BROKERS: readonly string[] = ['localhost:9092'];
export const DEFAULT_KAFKA_PRODUCER_CLIENT_ID = 'order-status-api-producer';
export const DEFAULT_ORDER_STATUS_TOPIC = 'order-status-events';

export type KafkaEnvironmentSource = ApiEnvironment | Record<string, unknown> | NodeJS.ProcessEnv;

export interface KafkaRetrySettings {
  readonly retries: number;
  readonly initialRetryTime: number;
  readonly maxRetryTime: number;
  readonly factor: number;
  readonly multiplier: number;
}

export interface KafkaConnectionSettings {
  readonly clientId: string;
  readonly brokers: string[];
  readonly connectionTimeout: number;
  readonly requestTimeout: number;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaProducerClientSettings {
  readonly maxInFlightRequests: number;
  readonly idempotent: boolean;
  readonly metadataMaxAge: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaProducerSettingsInput {
  clientId?: string;
  brokers?: string | readonly string[];
  topic?: string;
  acks?: number;
  retries?: number;
  idempotent?: boolean;
  connectionTimeoutMs?: number;
  requestTimeoutMs?: number;
  metadataMaxAgeMs?: number;
  maxInFlightRequests?: number;
  allowAutoTopicCreation?: boolean;
  initialRetryTimeMs?: number;
  maxRetryTimeMs?: number;
  retryFactor?: number;
  retryMultiplier?: number;
}

export interface KafkaProducerSettingsSnapshot {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
  readonly acks: number;
  readonly retries: number;
  readonly idempotent: boolean;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
  readonly metadataMaxAgeMs: number;
  readonly maxInFlightRequests: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retry: KafkaRetrySettings;
}

const BROKER_KEYS: readonly string[] = [
  'KAFKA_BROKERS',
  'KAFKA_BROKER',
  'kafkaBrokers',
  'kafkaBrokerList',
  'brokers',
  'bootstrapServers',
  'getKafkaBrokers',
  'getBrokers',
];

const PRODUCER_CLIENT_ID_KEYS: readonly string[] = [
  'KAFKA_PRODUCER_CLIENT_ID',
  'KAFKA_CLIENT_ID',
  'kafkaProducerClientId',
  'producerClientId',
  'kafkaClientId',
  'clientId',
  'getClientId',
];

const TOPIC_KEYS: readonly string[] = [
  'KAFKA_ORDER_STATUS_TOPIC',
  'KAFKA_TOPIC',
  'kafkaOrderStatusTopic',
  'orderStatusTopic',
  'orderStatusEventsTopic',
  'kafkaTopic',
  'topic',
  'topicName',
  'getOrderStatusTopic',
  'getKafkaTopic',
];

const ACKS_KEYS: readonly string[] = ['KAFKA_PRODUCER_ACKS', 'KAFKA_ACKS', 'producerAcks', 'acks'];
const RETRIES_KEYS: readonly string[] = ['KAFKA_PRODUCER_RETRIES', 'producerRetries', 'retries'];
const IDEMPOTENT_KEYS: readonly string[] = ['KAFKA_PRODUCER_IDEMPOTENT', 'producerIdempotent', 'idempotent'];
const CONNECTION_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_CONNECTION_TIMEOUT_MS',
  'connectionTimeoutMs',
  'connectionTimeout',
];
const REQUEST_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_REQUEST_TIMEOUT_MS',
  'requestTimeoutMs',
  'requestTimeout',
];
const METADATA_MAX_AGE_KEYS: readonly string[] = [
  'KAFKA_METADATA_MAX_AGE_MS',
  'metadataMaxAgeMs',
  'metadataMaxAge',
];
const MAX_IN_FLIGHT_KEYS: readonly string[] = [
  'KAFKA_MAX_IN_FLIGHT_REQUESTS',
  'maxInFlightRequests',
];
const ALLOW_AUTO_TOPIC_KEYS: readonly string[] = [
  'KAFKA_ALLOW_AUTO_TOPIC_CREATION',
  'allowAutoTopicCreation',
];
const INITIAL_RETRY_KEYS: readonly string[] = [
  'KAFKA_RETRY_INITIAL_MS',
  'initialRetryTimeMs',
  'initialRetryTime',
];
const MAX_RETRY_KEYS: readonly string[] = ['KAFKA_RETRY_MAX_MS', 'maxRetryTimeMs', 'maxRetryTime'];
const RETRY_FACTOR_KEYS: readonly string[] = ['KAFKA_RETRY_FACTOR', 'retryFactor', 'factor'];
const RETRY_MULTIPLIER_KEYS: readonly string[] = [
  'KAFKA_RETRY_MULTIPLIER',
  'retryMultiplier',
  'multiplier',
];

export function readKafkaEnvironmentValue(source: unknown, keys: readonly string[]): unknown {
  for (const key of keys) {
    const value = readKafkaProperty(source, key);
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }
  return undefined;
}

export function toKafkaText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return undefined;
}

export function readKafkaEnvironmentText(
  source: unknown,
  keys: readonly string[],
): string | undefined {
  return toKafkaText(readKafkaEnvironmentValue(source, keys));
}

export function firstKafkaEnvironmentValue(
  environment: unknown,
  env: unknown,
  keys: readonly string[],
): unknown {
  const environmentValue = readKafkaEnvironmentValue(environment, keys);
  return environmentValue !== undefined
    ? environmentValue
    : readKafkaEnvironmentValue(env, keys);
}

export function firstKafkaEnvironmentText(
  environment: unknown,
  env: unknown,
  keys: readonly string[],
): string | undefined {
  return toKafkaText(firstKafkaEnvironmentValue(environment, env, keys));
}

export function parseKafkaBrokers(value: unknown): string[] {
  if (Array.isArray(value)) {
    return Array.from(new Set(value.flatMap((entry) => parseKafkaBrokers(entry))));
  }
  if (typeof value !== 'string') {
    return [];
  }
  return Array.from(
    new Set(
      value
        .split(',')
        .map((entry) (entry.trim()))
        .filter((entry) => entry.length > 0),
    ),
  );
}

export function parseKafkaBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value !== 0;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'y', 'on'].includes(normalized)) {
      return true;
    }
    if (['false', '0', 'no', 'n', 'off', ''].includes(normalized)) {
      return false;
    }
  }
  return fallback;
}

export function parseKafkaNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  const parsed =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return fallback;
  }
  return parsed;
}

export function parseKafkaInteger(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  return Math.trunc(parseKafkaNumber(value, fallback, min, max));
}

function readKafkaProperty(source: unknown, key: string): unknown {
  if (source === null || source === undefined) {
    return undefined;
  }
  const visited = new Set<unknown>();
  let current: unknown = source;
  while (current !== null && current !== undefined && !visited.has(current)) {
    visited.add(current);
    if (typeof current !== 'object' && typeof current !== 'function') {
      return undefined;
    }
    const descriptor = Object.getOwnPropertyDescriptor(current, key);
    if (descriptor) {
      try {
        if (typeof descriptor.get === 'function') {
          return descriptor.get.call(source);
        }
        const value = descriptor.value;
        if (typeof value === 'function' && value.length === 0) {
          return (value as () => unknown).call(source);
        }
        return value;
      } catch {
        return undefined;
      }
    }
    current = Object.getPrototypeOf(current) as unknown;
  }
  return undefined;
}

function parseAcks(value: unknown): number {
  const parsed = parseKafkaInteger(value, -1, -1, 1);
  return parsed === -1 || parsed === 0 || parsed === 1 ? parsed : -1;
}

export class KafkaProducerSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
  readonly acks: number;
  readonly retries: number;
  readonly idempotent: boolean;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
  readonly metadataMaxAgeMs: number;
  readonly maxInFlightRequests: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retry: KafkaRetrySettings;

  constructor(
    input: KafkaProducerSettingsInput | ApiEnvironment = {},
    env: NodeJS.ProcessEnv = process.env,
  ) {
    const source: unknown = input ?? {};
    const brokers = parseKafkaBrokers(firstKafkaEnvironmentValue(source, env, BROKER_KEYS));
    const retries = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, RETRIES_KEYS),
      5,
      0,
      1000,
    );

    this.clientId =
      firstKafkaEnvironmentText(source, env, PRODUCER_CLIENT_ID_KEYS) ??
      DEFAULT_KAFKA_PRODUCER_CLIENT_ID;
    this.brokers = Object.freeze(
      brokers.length > 0 ? brokers : [...DEFAULT_KAFKA_BROKERS],
    );
    this.topic =
      firstKafkaEnvironmentText(source, env, TOPIC_KEYS) ?? DEFAULT_ORDER_STATUS_TOPIC;
    this.acks = parseAcks(firstKafkaEnvironmentValue(source, env, ACKS_KEYS));
    this.retries = retries;
    this.idempotent = parseKafkaBoolean(
      firstKafkaEnvironmentValue(source, env, IDEMPOTENT_KEYS),
      true,
    );
    this.connectionTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, CONNECTION_TIMEOUT_KEYS),
      10000,
      1,
      300000,
    );
    this.requestTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, REQUEST_TIMEOUT_KEYS),
      30000,
      1,
      300000,
    );
    this.metadataMaxAgeMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, METADATA_MAX_AGE_KEYS),
      300000,
      1000,
      3600000,
    );
    this.maxInFlightRequests = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MAX_IN_FLIGHT_KEYS),
      5,
      1,
      5,
    );
    this.allowAutoTopicCreation = parseKafkaBoolean(
      firstKafkaEnvironmentValue(source, env, ALLOW_AUTO_TOPIC_KEYS),
      false,
    );
    this.retry = Object.freeze({
      retries,
      initialRetryTime: parseKafkaInteger(
        firstKafkaEnvironmentValue(source, env, INITIAL_RETRY_KEYS),
        300,
        1,
        60000,
      ),
      maxRetryTime: parseKafkaInteger(
        firstKafkaEnvironmentValue(source, env, MAX_RETRY_KEYS),
        30000,
        100,
        300000,
      ),
      factor: parseKafkaNumber(
        firstKafkaEnvironmentValue(source, env, RETRY_FACTOR_KEYS),
        0.2,
        0,
        1,
      ),
      multiplier: parseKafkaNumber(
        firstKafkaEnvironmentValue(source, env, RETRY_MULTIPLIER_KEYS),
        2,
        1,
        10,
      ),
    });
  }

  get topicName(): string {
    return this.topic;
  }

  get producerClientId(): string {
    return this.clientId;
  }

  get bootstrapServers(): string {
    return this.brokers.join(',');
  }

  get connectionTimeout(): number {
    return this.connectionTimeoutMs;
  }

  get requestTimeout(): number {
    return this.requestTimeoutMs;
  }

  get metadataMaxAge(): number {
    return this.metadataMaxAgeMs;
  }

  get clientConfig(): KafkaConnectionSettings {
    return this.toKafkaConfig();
  }

  get producerConfig(): KafkaProducerClientSettings {
    return this.toProducerConfig();
  }

  toKafkaConfig(): KafkaConnectionSettings {
    return {
      clientId: this.clientId,
      brokers: [...this.brokers],
      connectionTimeout: this.connectionTimeoutMs,
      requestTimeout: this.requestTimeoutMs,
      retry: { ...this.retry },
    };
  }

  toClientConfig(): KafkaConnectionSettings {
    return this.toKafkaConfig();
  }

  toProducerConfig(): KafkaProducerClientSettings {
    return {
      maxInFlightRequests: this.maxInFlightRequests,
      idempotent: this.idempotent,
      metadataMaxAge: this.metadataMaxAgeMs,
      allowAutoTopicCreation: this.allowAutoTopicCreation,
      retry: { ...this.retry },
    };
  }

  toSendDefaults(): { readonly acks: number; readonly timeout: number } {
    return { acks: this.acks, timeout: this.requestTimeoutMs };
  }

  toPrimitives(): KafkaProducerSettingsSnapshot {
    return {
      clientId: this.clientId,
      brokers: [...this.brokers],
      topic: this.topic,
      acks: this.acks,
      retries: this.retries,
      idempotent: this.idempotent,
      connectionTimeoutMs: this.connectionTimeoutMs,
      requestTimeoutMs: this.requestTimeoutMs,
      metadataMaxAgeMs: this.metadataMaxAgeMs,
      maxInFlightRequests: this.maxInFlightRequests,
      allowAutoTopicCreation: this.allowAutoTopicCreation,
      retry: { ...this.retry },
    };
  }

  static fromEnvironment(
    environment?: KafkaEnvironmentSource,
    env: NodeJS.ProcessEnv = process.env,
  ): KafkaProducerSettings {
    return new KafkaProducerSettings(
      (environment ?? {}) as KafkaProducerSettingsInput,
      env,
    );
  }

  static fromEnv(
    environment?: KafkaEnvironmentSource,
    env: NodeJS.ProcessEnv = process.env,
  ): KafkaProducerSettings {
    return KafkaProducerSettings.fromEnvironment(environment, env);
  }

  static resolve(
    value?: KafkaProducerSettings | KafkaProducerSettingsInput | ApiEnvironment | null,
  ): KafkaProducerSettings {
    if (value instanceof KafkaProducerSettings) {
      return value;
    }
    return KafkaProducerSettings.fromEnvironment(
      (value ?? {}) as KafkaEnvironmentSource,
    );
  }
}

export function createKafkaProducerSettings(
  environment?: KafkaEnvironmentSource,
  env: NodeJS.ProcessEnv = process.env,
): KafkaProducerSettings {
  return KafkaProducerSettings.fromEnvironment(environment, env);
}

export default KafkaProducerSettings;