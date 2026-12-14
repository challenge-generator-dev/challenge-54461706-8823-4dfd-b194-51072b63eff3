import type { ApiEnvironment } from '../config/api-environment';
import {
  DEFAULT_KAFKA_BROKERS,
  DEFAULT_ORDER_STATUS_TOPIC,
  firstKafkaEnvironmentText,
  firstKafkaEnvironmentValue,
  parseKafkaBoolean,
  parseKafkaBrokers,
  parseKafkaInteger,
  parseKafkaNumber,
  type KafkaConnectionSettings,
  type KafkaRetrySettings,
} from './kafka-producer-settings';

// El consumidor desactiva autoCommit y confirma offsets únicamente después de
// procesar el evento. Estos valores describen la suscripción, no el arranque.

export const DEFAULT_KAFKA_CONSUMER_CLIENT_ID = 'order-status-api-consumer';
export const DEFAULT_KAFKA_CONSUMER_GROUP_ID = 'order-status-realtime-group';

export interface KafkaConsumerSettingsInput {
  clientId?: string;
  brokers?: string | readonly string[];
  groupId?: string;
  topic?: string;
  fromBeginning?: boolean;
  sessionTimeoutMs?: number;
  heartbeatIntervalMs?: number;
  rebalanceTimeoutMs?: number;
  maxBytesPerPartition?: number;
  minBytes?: number;
  maxBytes?: number;
  maxWaitTimeInMs?: number;
  partitionsConsumedConcurrently?: number;
  allowAutoTopicCreation?: boolean;
  retries?: number;
  initialRetryTimeMs?: number;
  maxRetryTimeMs?: number;
  retryFactor?: number;
  retryMultiplier?: number;
  connectionTimeoutMs?: number;
  requestTimeoutMs?: number;
}

export interface KafkaConsumerClientConfig {
  readonly groupId: string;
  readonly sessionTimeout: number;
  readonly rebalanceTimeout: number;
  readonly heartbeatInterval: number;
  readonly maxBytesPerPartition: number;
  readonly minBytes: number;
  readonly maxBytes: number;
  readonly maxWaitTimeInMs: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaConsumerSubscriptionSettings {
  readonly topic: string;
  readonly fromBeginning: boolean;
}

export interface KafkaConsumerRunSettings {
  readonly autoCommit: boolean;
  readonly partitionsConsumedConcurrently: number;
}

export interface KafkaConsumerSettingsSnapshot {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly groupId: string;
  readonly topic: string;
  readonly fromBeginning: boolean;
  readonly autoCommit: boolean;
  readonly sessionTimeoutMs: number;
  readonly heartbeatIntervalMs: number;
  readonly rebalanceTimeoutMs: number;
  readonly maxBytesPerPartition: number;
  readonly minBytes: number;
  readonly maxBytes: number;
  readonly maxWaitTimeInMs: number;
  readonly partitionsConsumedConcurrently: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retries: number;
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

const CONSUMER_CLIENT_ID_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_CLIENT_ID',
  'KAFKA_CLIENT_ID',
  'kafkaConsumerClientId',
  'consumerClientId',
  'kafkaClientId',
  'clientId',
  'getClientId',
];

const GROUP_ID_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_GROUP_ID',
  'KAFKA_GROUP_ID',
  'kafkaConsumerGroupId',
  'consumerGroupId',
  'consumerGroup',
  'kafkaGroupId',
  'groupId',
  'getConsumerGroupId',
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

const FROM_BEGINNING_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_FROM_BEGINNING',
  'KAFKA_FROM_BEGINNING',
  'fromBeginning',
];
const SESSION_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_SESSION_TIMEOUT_MS',
  'KAFKA_SESSION_TIMEOUT_MS',
  'sessionTimeoutMs',
  'sessionTimeout',
];
const HEARTBEAT_INTERVAL_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_HEARTBEAT_INTERVAL_MS',
  'KAFKA_HEARTBEAT_INTERVAL_MS',
  'heartbeatIntervalMs',
  'heartbeatInterval',
];
const REBALANCE_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_REBALANCE_TIMEOUT_MS',
  'KAFKA_REBALANCE_TIMEOUT_MS',
  'rebalanceTimeoutMs',
  'rebalanceTimeout',
];
const MAX_BYTES_PER_PARTITION_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_MAX_BYTES_PER_PARTITION',
  'maxBytesPerPartition',
];
const MIN_BYTES_KEYS: readonly string[] = ['KAFKA_CONSUMER_MIN_BYTES', 'minBytes'];
const MAX_BYTES_KEYS: readonly string[] = ['KAFKA_CONSUMER_MAX_BYTES', 'maxBytes'];
const MAX_WAIT_TIME_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_MAX_WAIT_TIME_MS',
  'maxWaitTimeInMs',
];
const PARTITIONS_CONCURRENTLY_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_PARTITIONS_CONCURRENTLY',
  'partitionsConsumedConcurrently',
];
const ALLOW_AUTO_TOPIC_KEYS: readonly string[] = [
  'KAFKA_ALLOW_AUTO_TOPIC_CREATION',
  'allowAutoTopicCreation',
];
const RETRIES_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_RETRIES',
  'KAFKA_RETRIES',
  'consumerRetries',
  'retries',
];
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

export class KafkaConsumerSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly groupId: string;
  readonly topic: string;
  readonly fromBeginning: boolean;
  readonly autoCommit: boolean;
  readonly sessionTimeoutMs: number;
  readonly heartbeatIntervalMs: number;
  readonly rebalanceTimeoutMs: number;
  readonly maxBytesPerPartition: number;
  readonly minBytes: number;
  readonly maxBytes: number;
  readonly maxWaitTimeInMs: number;
  readonly partitionsConsumedConcurrently: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retries: number;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
  readonly retry: KafkaRetrySettings;

  constructor(
    input: KafkaConsumerSettingsInput | ApiEnvironment = {},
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
    const sessionTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, SESSION_TIMEOUT_KEYS),
      30000,
      1000,
      300000,
    );

    this.clientId =
      firstKafkaEnvironmentText(source, env, CONSUMER_CLIENT_ID_KEYS) ??
      DEFAULT_KAFKA_CONSUMER_CLIENT_ID;
    this.brokers = Object.freeze(
      brokers.length > 0 ? brokers : [...DEFAULT_KAFKA_BROKERS],
    );
    this.groupId =
      firstKafkaEnvironmentText(source, env, GROUP_ID_KEYS) ??
      DEFAULT_KAFKA_CONSUMER_GROUP_ID;
    this.topic =
      firstKafkaEnvironmentText(source, env, TOPIC_KEYS) ?? DEFAULT_ORDER_STATUS_TOPIC;
    this.fromBeginning = parseKafkaBoolean(
      firstKafkaEnvironmentValue(source, env, FROM_BEGINNING_KEYS),
      false,
    );
    this.autoCommit = false;
    this.sessionTimeoutMs = sessionTimeoutMs;
    this.heartbeatIntervalMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, HEARTBEAT_INTERVAL_KEYS),
      3000,
      100,
      Math.max(100, Math.floor(sessionTimeoutMs / 3)),
    );
    this.rebalanceTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, REBALANCE_TIMEOUT_KEYS),
      60000,
      sessionTimeoutMs,
      600000,
    );
    this.maxBytesPerPartition = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MAX_BYTES_PER_PARTITION_KEYS),
      1048576,
      1024,
      104857600,
    );
    this.minBytes = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MIN_BYTES_KEYS),
      1,
      0,
      10485760,
    );
    this.maxBytes = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MAX_BYTES_KEYS),
      10485760,
      1024,
      1048576000,
    );
    this.maxWaitTimeInMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MAX_WAIT_TIME_KEYS),
      5000,
      1,
      120000,
    );
    this.partitionsConsumedConcurrently = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, PARTITIONS_CONCURRENTLY_KEYS),
      1,
      1,
      100,
    );
    this.allowAutoTopicCreation = parseKafkaBoolean(
      firstKafkaEnvironmentValue(source, env, ALLOW_AUTO_TOPIC_KEYS),
      false,
    );
    this.retries = retries;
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

  get consumerGroupId(): string {
    return this.groupId;
  }

  get kafkaConsumerGroupId(): string {
    return this.groupId;
  }

  get consumerGroup(): string {
    return this.groupId;
  }

  get bootstrapServers(): string {
    return this.brokers.join(',');
  }

  get sessionTimeout(): number {
    return this.sessionTimeoutMs;
  }

  get heartbeatInterval(): number {
    return this.heartbeatIntervalMs;
  }

  get rebalanceTimeout(): number {
    return this.rebalanceTimeoutMs;
  }

  get connectionTimeout(): number {
    return this.connectionTimeoutMs;
  }

  get requestTimeout(): number {
    return this.requestTimeoutMs;
  }

  get autoCommitEnabled(): boolean {
    return false;
  }

  get clientConfig(): KafkaConnectionSettings {
    return this.toKafkaConfig();
  }

  get consumerConfig(): KafkaConsumerClientConfig {
    return this.toConsumerConfig();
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

  toConsumerConfig(): KafkaConsumerClientConfig {
    return {
      groupId: this.groupId,
      sessionTimeout: this.sessionTimeoutMs,
      rebalanceTimeout: this.rebalanceTimeoutMs,
      heartbeatInterval: this.heartbeatIntervalMs,
      maxBytesPerPartition: this.maxBytesPerPartition,
      minBytes: this.minBytes,
      maxBytes: this.maxBytes,
      maxWaitTimeInMs: this.maxWaitTimeInMs,
      allowAutoTopicCreation: this.allowAutoTopicCreation,
      retry: { ...this.retry },
    };
  }

  toSubscription(): KafkaConsumerSubscriptionSettings {
    return { topic: this.topic, fromBeginning: this.fromBeginning };
  }

  toConsumerRunConfig(): KafkaConsumerRunSettings {
    return {
      autoCommit: false,
      partitionsConsumedConcurrently: this.partitionsConsumedConcurrently,
    };
  }

  toPrimitives(): KafkaConsumerSettingsSnapshot {
    return {
      clientId: this.clientId,
      brokers: [...this.brokers],
      groupId: this.groupId,
      topic: this.topic,
      fromBeginning: this.fromBeginning,
      autoCommit: this.autoCommit,
      sessionTimeoutMs: this.sessionTimeoutMs,
      heartbeatIntervalMs: this.heartbeatIntervalMs,
      rebalanceTimeoutMs: this.rebalanceTimeoutMs,
      maxBytesPerPartition: this.maxBytesPerPartition,
      minBytes: this.minBytes,
      maxBytes: this.maxBytes,
      maxWaitTimeInMs: this.maxWaitTimeInMs,
      partitionsConsumedConcurrently: this.partitionsConsumedConcurrently,
      allowAutoTopicCreation: this.allowAutoTopicCreation,
      retries: this.retries,
      retry: { ...this.retry },
    };
  }

  static fromEnvironment(
    environment?: ApiEnvironment | Record<string, unknown> | NodeJS.ProcessEnv,
    env: NodeJS.ProcessEnv = process.env,
  ): KafkaConsumerSettings {
    return new KafkaConsumerSettings(
      (environment ?? {}) as KafkaConsumerSettingsInput,
      env,
    );
  }

  static fromEnv(
    environment?: ApiEnvironment | Record<string, unknown> | NodeJS.ProcessEnv,
    env: NodeJS.ProcessEnv = process.env,
  ): KafkaConsumerSettings {
    return KafkaConsumerSettings.fromEnvironment(environment, env);
  }

  static resolve(
    value?: KafkaConsumerSettings | KafkaConsumerSettingsInput | ApiEnvironment | null,
  ): KafkaConsumerSettings {
    if (value instanceof KafkaConsumerSettings) {
      return value;
    }
    return KafkaConsumerSettings.fromEnvironment(
      (value ?? {}) as ApiEnvironment | Record<string, unknown>,
    );
  }
}

export function createKafkaConsumerSettings(
  environment?: ApiEnvironment | Record<string, unknown> | NodeJS.ProcessEnv,
  env: NodeJS.ProcessEnv = process.env,
): KafkaConsumerSettings {
  return KafkaConsumerSettings.fromEnvironment(environment, env);
}

export default KafkaConsumerSettings;