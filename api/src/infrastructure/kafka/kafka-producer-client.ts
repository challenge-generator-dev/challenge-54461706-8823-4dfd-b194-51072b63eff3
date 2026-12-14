import { Injectable, Logger, Optional } from '@nestjs/common';
import type { OnModuleDestroy } from '@nestjs/common';
import { Kafka } from 'kafkajs';
import type { Producer, ProducerRecord, RecordMetadata } from 'kafkajs';
import type { ApiEnvironment } from '../config/api-environment';
import { KafkaProducerSettings } from './kafka-producer-settings';

type KafkaMessage = ProducerRecord['messages'][number];

export interface KafkaProducerClientState {
  readonly connected: boolean;
  readonly connecting: boolean;
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
}

// El cliente se conecta de forma perezosa: el proceso puede arrancar aunque el
// broker no esté disponible y los reintentos se ejecutan fuera del arranque.
@Injectable()
export class KafkaProducerClient implements OnModuleDestroy {
  private readonly logger = new Logger(KafkaProducerClient.name);
  private readonly settings: KafkaProducerSettings;
  private kafka?: Kafka;
  private producer?: Producer;
  private connecting?: Promise<void>;
  private connected = false;
  private destroyed = false;
  private reconnectTimer?: NodeJS.Timeout;
  private reconnectAttempts = 0;

  constructor(@Optional() settings?: KafkaProducerSettings) {
    this.settings = KafkaProducerSettings.resolve(settings);
  }

  static fromEnvironment(
    environment?: ApiEnvironment,
    env?: NodeJS.ProcessEnv,
  ): KafkaProducerClient {
    return new KafkaProducerClient(KafkaProducerSettings.fromEnvironment(environment, env));
  }

  async connect(): Promise<void> {
    if (this.destroyed) {
      throw new Error('Kafka producer client has been destroyed.');
    }
    if (this.connected && this.producer) {
      return;
    }
    if (this.connecting) {
      return this.connecting;
    }
    const pending = this.openConnection();
    this.connecting = pending;
    void pending.then(
      () => {
        if (this.connecting === pending) {
          this.connecting = undefined;
        }
      },
      () => {
        if (this.connecting === pending) {
          this.connecting = undefined;
        }
      },
    );
    return pending;
  }

  async send(
    recordOrTopic: ProducerRecord | string,
    messages?: ProducerRecord['messages'],
  ): Promise<RecordMetadata[]> {
    const record = this.normalizeRecord(recordOrTopic, messages);
    const producer = await this.ensureConnected();
    const payload: ProducerRecord = {
      ...record,
      acks: record.acks ?? this.settings.acks,
      timeout: record.timeout ?? this.settings.requestTimeoutMs,
    };
    try {
      const metadata = await producer.send(payload);
      this.logger.debug(
        `Published ${payload.messages.length} Kafka message(s) to ${payload.topic}`,
      );
      return metadata;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Kafka producer send failed for topic ${payload.topic}: ${message}`);
      throw error;
    }
  }

  async publish(
    recordOrTopic: ProducerRecord | string,
    messages?: ProducerRecord['messages'],
  ): Promise<RecordMetadata[]> {
    return this.send(recordOrTopic, messages);
  }

  async produce(
    recordOrTopic: ProducerRecord | string,
    messages?: ProducerRecord['messages'],
  ): Promise<RecordMetadata[]> {
    return this.send(recordOrTopic, messages);
  }

  async sendBatch(
    batch: { topicMessages: ProducerRecord[] } | ProducerRecord[],
  ): Promise<RecordMetadata[]> {
    const records: ProducerRecord[] = Array.isArray(batch)
      ? batch
      : (batch as { topicMessages: ProducerRecord[] }).topicMessages;
    if (!Array.isArray(records) || records.length === 0) {
      throw new Error('Kafka producer batch must contain at least one record.');
    }
    const metadata: RecordMetadata[] = [];
    for (const record of records) {
      metadata.push(...(await this.send(record)));
    }
    return metadata;
  }

  isConnected(): boolean {
    return this.connected && this.producer !== undefined;
  }

  getState(): KafkaProducerClientState {
    return {
      connected: this.isConnected(),
      connecting: this.connecting !== undefined,
      clientId: this.settings.clientId,
      brokers: [...this.settings.brokers],
      topic: this.settings.topic,
    };
  }

  getSettings(): KafkaProducerSettings {
    return this.settings;
  }

  getProducer(): Producer | undefined {
    return this.producer;
  }

  async disconnect(): Promise<void> {
    this.clearReconnectTimer();
    const pending = this.connecting;
    if (pending) {
      try {
        await pending;
      } catch {
        // El fallo de conexión ya fue registrado por el intento en curso.
      }
    }
    this.clearReconnectTimer();
    const producer = this.producer;
    this.producer = undefined;
    this.connected = false;
    await this.safeDisconnect(producer);
  }

  async close(): Promise<void> {
    return this.disconnect();
  }

  async stop(): Promise<void> {
    return this.disconnect();
  }

  async onModuleDestroy(): Promise<void> {
    this.destroyed = true;
    await this.disconnect();
  }

  private async openConnection(): Promise<void> {
    let producer: Producer | undefined;
    try {
      const created = this.createProducer();
      producer = created;
      await created.connect();
      this.producer = created;
      this.connected = true;
      this.reconnectAttempts = 0;
      this.clearReconnectTimer();
      this.logger.log(
        `Kafka producer connected (clientId=${this.settings.clientId}, brokers=${this.settings.brokers.join(',')})`,
      );
    } catch (error) {
      this.connected = false;
      if (this.producer === producer) {
        this.producer = undefined;
      }
      await this.safeDisconnect(producer);
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Kafka producer connection failed: ${message}`);
      this.scheduleReconnect();
      throw error;
    }
  }

  private createProducer(): Producer {
    if (!this.kafka) {
      this.kafka = new Kafka(this.settings.toKafkaConfig());
    }
    return this.kafka.producer(this.settings.toProducerConfig());
  }

  private async ensureConnected(): Promise<Producer> {
    await this.connect();
    if (!this.producer || !this.connected) {
      throw new Error('Kafka producer is not connected.');
    }
    return this.producer;
  }

  private normalizeRecord(
    recordOrTopic: ProducerRecord | string,
    messages?: ProducerRecord['messages'],
  ): ProducerRecord {
    if (typeof recordOrTopic === 'string') {
      return this.buildRecord(recordOrTopic, messages);
    }
    if (recordOrTopic === null || typeof recordOrTopic !== 'object') {
      throw new Error('Kafka producer record must be an object or a topic name.');
    }
    const candidate = recordOrTopic as ProducerRecord & {
      messages?: unknown;
      topic?: unknown;
      acks?: unknown;
      timeout?: unknown;
      value?: unknown;
    };
    const rawMessages = candidate.messages ?? candidate.value;
    return this.buildRecord(candidate.topic, rawMessages, candidate.acks, candidate.timeout);
  }

  private buildRecord(
    topicValue: unknown,
    rawMessages: unknown,
    acks?: unknown,
    timeout?: unknown,
  ): ProducerRecord {
    const configuredTopic =
      typeof topicValue === 'string' && topicValue.trim().length > 0
        ? topicValue.trim()
        : this.settings.topic;
    if (typeof configuredTopic !== 'string' || configuredTopic.trim().length === 0) {
      throw new Error('Kafka topic is required to publish messages.');
    }
    const normalizedMessages = this.normalizeMessages(rawMessages);
    if (normalizedMessages.length === 0) {
      throw new Error(`Kafka topic ${configuredTopic} requires at least one message.`);
    }
    const record: ProducerRecord = {
      topic: configuredTopic,
      messages: normalizedMessages,
    };
    if (typeof acks === 'number') {
      record.acks = acks;
    }
    if (typeof timeout === 'number') {
      record.timeout = timeout;
    }
    return record;
  }

  private normalizeMessages(rawMessages: unknown): KafkaMessage[] {
    const values = Array.isArray(rawMessages)
      ? rawMessages
      : rawMessages === undefined || rawMessages === null
        ? []
        : [rawMessages];
    return values.map((value, index) => this.normalizeMessage(value, index));
  }

  private normalizeMessage(value: unknown, index: number): KafkaMessage {
    if (typeof value === 'string' || Buffer.isBuffer(value)) {
      return { value };
    }
    if (value instanceof Uint8Array) {
      return { value: Buffer.from(value) };
    }
    if (value === null || value === undefined) {
      throw new Error(`Kafka message at index ${index} is empty.`);
    }
    if (typeof value !== 'object') {
      return { value: String(value) };
    }
    const candidate = value as {
      key?: unknown;
      value?: unknown;
      payload?: unknown;
      body?: unknown;
      headers?: unknown;
      partition?: unknown;
      timestamp?: unknown;
    };
    const rawValue = candidate.value ?? candidate.payload ?? candidate.body;
    if (rawValue === undefined || rawValue === null) {
      throw new Error(`Kafka message at index ${index} does not contain a value.`);
    }
    let normalizedValue: string | Buffer;
    if (typeof rawValue === 'string' || Buffer.isBuffer(rawValue)) {
      normalizedValue = rawValue;
    } else if (rawValue instanceof Uint8Array) {
      normalizedValue = Buffer.from(rawValue);
    } else {
      const serialized = JSON.stringify(rawValue);
      normalizedValue = serialized === undefined ? String(rawValue) : serialized;
    }
    const message: KafkaMessage = { value: normalizedValue };
    if (typeof candidate.key === 'string' || Buffer.isBuffer(candidate.key)) {
      message.key = candidate.key;
    } else if (candidate.key instanceof Uint8Array) {
      message.key = Buffer.from(candidate.key);
    } else if (candidate.key !== undefined && candidate.key !== null) {
      message.key = String(candidate.key);
    }
    if (candidate.headers !== null && typeof candidate.headers === 'object') {
      message.headers = candidate.headers as KafkaMessage['headers'];
    }
    if (typeof candidate.partition === 'number') {
      message.partition = candidate.partition;
    }
    if (typeof candidate.timestamp === 'string') {
      message.timestamp = candidate.timestamp;
    }
    return message;
  }

  private scheduleReconnect(): void {
    if (this.destroyed || this.connected || this.reconnectTimer) {
      return;
    }
    const delay = Math.min(1000 * 2 ** Math.min(this.reconnectAttempts, 5), 30000);
    this.reconnectAttempts = Math.min(this.reconnectAttempts + 1, 10);
    const timer = setTimeout(() => {
      if (this.reconnectTimer === timer) {
        this.reconnectTimer = undefined;
      }
      if (this.destroyed || this.connected) {
        return;
      }
      void this.connect().catch(() => undefined);
    }, delay);
    timer.unref?.();
    this.reconnectTimer = timer;
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = undefined;
    }
  }

  private async safeDisconnect(producer: Producer | undefined): Promise<void> {
    if (!producer) {
      return;
    }
    try {
      await producer.disconnect();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.debug(`Kafka producer disconnect completed with a warning: ${message}`);
    }
  }
}

export default KafkaProducerClient;