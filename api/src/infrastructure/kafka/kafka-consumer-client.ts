import { Injectable, Logger, Optional, type OnModuleDestroy } from '@nestjs/common';
import { Kafka, type Consumer } from 'kafkajs';

import { ApiEnvironment } from '../config/api-environment';
import { KafkaConsumerSettings } from './kafka-consumer-settings';

export interface KafkaConsumerOffset {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string | number;
}

export interface KafkaConsumerSubscription {
  readonly topic?: string;
  readonly fromBeginning?: boolean;
}

export interface KafkaConsumerRunOptions extends KafkaConsumerSubscription {
  readonly autoCommit?: boolean;
  readonly partitionsConsumedConcurrently?: number;
  readonly eachMessage?: (payload: unknown) => unknown;
  readonly eachBatch?: (payload: unknown) => unknown;
}

export type KafkaConsumerMessageHandler = (payload: unknown) => unknown;

export interface KafkaConsumerClientState {
  readonly connected: boolean;
  readonly running: boolean;
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly groupId: string;
  readonly topic: string;
}

/**
 * Adaptador fino sobre el consumidor de KafkaJS. La conexión se establece de
 * forma perezosa: si el broker no está disponible, el cliente reintenta en
 * segundo plano y nunca tumba el arranque de la aplicación.
 */
@Injectable()
export class KafkaConsumerClient implements OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerClient.name);
  private readonly settings: KafkaConsumerSettings;

  private kafka?: Kafka;
  private consumer?: Consumer;
  private connecting?: Promise<Consumer>;
  private loopPromise?: Promise<void>;
  private reconnectTimer?: NodeJS.Timeout;
  private reconnectAttempts = 0;
  private connected = false;
  private running = false;
  private destroyed = false;
  private handler?: KafkaConsumerMessageHandler;
  private subscription: KafkaConsumerSubscription = {};
  private runOptions: KafkaConsumerRunOptions = {};
  private readonly pendingOffsets = new Map<string, KafkaConsumerOffset>();

  constructor(
    @Optional() settings?: KafkaConsumerSettings,
    @Optional() kafka?: Kafka,
  ) {
    this.settings = settings ?? new KafkaConsumerSettings();
    this.kafka = kafka;
  }

  static fromEnvironment(
    environment?: ApiEnvironment,
    env?: NodeJS.ProcessEnv,
  ): KafkaConsumerClient {
    const resolved = environment ?? ApiEnvironment.load(env);
    return new KafkaConsumerClient(new KafkaConsumerSettings(resolved));
  }

  getSettings(): KafkaConsumerSettings {
    return this.settings;
  }

  isConnected(): boolean {
    return this.connected;
  }

  getState(): KafkaConsumerClientState {
    return {
      connected: this.connected,
      running: this.running,
      clientId: this.settings.clientId,
      brokers: this.settings.brokers,
      groupId: this.settings.groupId,
      topic: this.settings.topic,
    };
  }

  /**
   * Intenta abrir la conexión sin propagar el fallo. El ciclo de consumo se
   * encarga de reintentar; el proceso HTTP puede seguir atendiendo.
   */
  async connect(): Promise<void> {
    if (this.destroyed) return;
    try {
      await this.ensureConsumer();
    } catch (error) {
      this.connected = false;
      this.logger.warn(
        `No fue posible conectar el consumidor Kafka: ${this.errorMessage(error)}`,
      );
      this.scheduleReconnect();
    }
  }

  async subscribe(
    subscription: KafkaConsumerSubscription | string,
    handler?: KafkaConsumerMessageHandler,
  ): Promise<void> {
    if (typeof subscription === 'string') {
      this.subscription = { ...this.subscription, topic: subscription };
    } else if (subscription && typeof subscription === 'object') {
      this.subscription = { ...this.subscription, ...subscription };
    }
    if (handler) this.handler = handler;
  }

  async run(options?: KafkaConsumerRunOptions | KafkaConsumerMessageHandler): Promise<void> {
    if (typeof options === 'function') {
      this.handler = options;
    } else if (options && typeof options === 'object') {
      this.runOptions = { ...this.runOptions, ...options };
      if (typeof options.eachMessage === 'function') {
        this.handler = options.eachMessage;
      } else if (typeof options.eachBatch === 'function') {
        this.handler = options.eachBatch;
      }
    }

    this.running = true;
    if (this.destroyed) return;

    void this.runLoop().catch((error) => {
      this.logger.error(
        `El ciclo de consumo Kafka terminó inesperadamente: ${this.errorMessage(error)}`,
      );
    });
  }

  async onMessage(handler: KafkaConsumerMessageHandler): Promise<void> {
    this.handler = handler;
  }

  async consume(handler: KafkaConsumerMessageHandler): Promise<void> {
    await this.onMessage(handler);
  }

  async listen(handler: KafkaConsumerMessageHandler): Promise<void> {
    await this.onMessage(handler);
  }

  async commitOffset(
    topicOrOffset: string | KafkaConsumerOffset,
    partition?: number,
    offset?: string | number,
  ): Promise<void> {
    const entry: KafkaConsumerOffset =
      typeof topicOrOffset === 'string'
        ? {
            topic: topicOrOffset,
            partition: partition ?? 0,
            offset: offset ?? '0',
          }
        : topicOrOffset;

    await this.commitOffsets([entry]);
  }

  async commitOffsets(offsets: Iterable<KafkaConsumerOffset>): Promise<void> {
    const normalized = Array.from(offsets)
      .filter((entry) => entry && typeof entry.topic === 'string')
      .map((entry) => ({
        topic: entry.topic,
        partition: Number.isFinite(entry.partition) ? Math.trunc(entry.partition) : 0,
        offset: String(entry.offset),
      }));

    if (normalized.length === 0) return;

    const consumer = await this.ensureConsumer();
    await consumer.commitOffsets(normalized);
    for (const entry of normalized) {
      this.pendingOffsets.delete(`${entry.topic}:${entry.partition}`);
    }
  }

  async commit(): Promise<void> {
    if (this.pendingOffsets.size === 0) return;
    await this.commitOffsets(Array.from(this.pendingOffsets.values()));
  }

  async disconnect(): Promise<void> {
    this.running = false;
    this.clearReconnectTimer();

    const consumer = this.consumer;
    this.consumer = undefined;
    this.connected = false;

    if (!consumer) return;
    try {
      await consumer.disconnect();
    } catch (error) {
      this.logger.warn(
        `No fue posible desconectar el consumidor Kafka: ${this.errorMessage(error)}`,
      );
    }
  }

  async stop(): Promise<void> {
    await this.disconnect();
  }

  async close(): Promise<void> {
    await this.disconnect();
  }

  async onModuleDestroy(): Promise<void> {
    this.destroyed = true;
    await this.disconnect();
  }

  private async runLoop(): Promise<void> {
    if (this.loopPromise) return this.loopPromise;

    this.loopPromise = this.consumeLoop().finally(() => {
      this.loopPromise = undefined;
    });
    return this.loopPromise;
  }

  private async consumeLoop(): Promise<void> {
    while (this.running && !this.destroyed) {
      try {
        const consumer = await this.ensureConsumer();
        const topic = this.runOptions.topic ?? this.subscription.topic ?? this.settings.topic;
        if (!topic) {
          throw new Error('No se configuró el topic Kafka para consumir eventos de órdenes.');
        }

        const fromBeginning =
          this.runOptions.fromBeginning ??
          this.subscription.fromBeginning ??
          this.settings.fromBeginning;

        await consumer.subscribe({ topic, fromBeginning });
        await consumer.run({
          autoCommit: this.runOptions.autoCommit ?? this.settings.autoCommit ?? false,
          partitionsConsumedConcurrently:
            this.runOptions.partitionsConsumedConcurrently ??
            this.settings.partitionsConsumedConcurrently,
          eachMessage: async (payload) => {
            await this.dispatch(payload);
          },
        });
        return;
      } catch (error) {
        this.connected = false;
        this.logger.error(
          `Fallo en el consumo Kafka; se reintentará en segundo plano: ${this.errorMessage(error)}`,
        );
        await this.waitBeforeRetry();
      }
    }
  }

  private async dispatch(payload: unknown): Promise<void> {
    const handler = this.handler ?? this.runOptions.eachMessage;
    if (!handler) return;

    this.rememberOffset(payload);
    try {
      await handler(payload);
    } catch (error) {
      // El offset queda pendiente: al reiniciar, el broker vuelve a entregar
      // el mensaje. Se registra para no dejar rechazos sin manejar en Node.
      this.logger.error(
        `El manejador del evento Kafka falló; el offset no se confirmará: ${this.errorMessage(error)}`,
      );
    }
  }

  private rememberOffset(payload: unknown): void {
    if (!payload || typeof payload !== 'object') return;
    const record = payload as Record<string, unknown>;
    const message = (record.message ?? {}) as Record<string, unknown>;
    const topic = typeof record.topic === 'string' ? record.topic : undefined;
    const partition =
      typeof record.partition === 'number' ? Math.trunc(record.partition) : undefined;
    const rawOffset = message.offset ?? record.offset;
    const offset =
      typeof rawOffset === 'string' || typeof rawOffset === 'number'
        ? String(rawOffset)
        : undefined;

    if (!topic || partition === undefined || offset === undefined) return;
    this.pendingOffsets.set(`${topic}:${partition}`, { topic, partition, offset });
  }

  private async ensureConsumer(): Promise<Consumer> {
    if (this.consumer && this.connected) return this.consumer;
    if (this.connecting) return this.connecting;

    this.connecting = this.openConsumer().finally(() => {
      this.connecting = undefined;
    });
    return this.connecting;
  }

  private async openConsumer(): Promise<Consumer> {
    if (!this.kafka) {
      this.kafka = new Kafka({
        clientId: this.settings.clientId,
        brokers: [...this.settings.brokers],
        connectionTimeout: this.settings.connectionTimeoutMs,
        requestTimeout: this.settings.requestTimeoutMs,
        retry: {
          retries: this.settings.retries,
          initialRetryTime: this.settings.retry.initialRetryTime,
          maxRetryTime: this.settings.retry.maxRetryTime,
        },
      });
    }

    const consumer = this.kafka.consumer({
      groupId: this.settings.groupId,
      sessionTimeout: this.settings.sessionTimeoutMs,
      rebalanceTimeout: this.settings.rebalanceTimeoutMs,
      heartbeatInterval: this.settings.heartbeatIntervalMs,
      maxBytesPerPartition: this.settings.maxBytesPerPartition,
      minBytes: this.settings.minBytes,
      maxBytes: this.settings.maxBytes,
      maxWaitTimeInMs: this.settings.maxWaitTimeInMs,
      allowAutoTopicCreation: this.settings.allowAutoTopicCreation,
    });

    await consumer.connect();
    this.consumer = consumer;
    this.connected = true;
    this.reconnectAttempts = 0;
    this.clearReconnectTimer();
    this.logger.log(
      `Consumidor Kafka conectado (grupo ${this.settings.groupId}, brokers ${this.settings.brokers.join(', ')}).`,
    );
    return consumer;
  }

  private scheduleReconnect(): void {
    if (this.destroyed || this.reconnectTimer) return;
    const delay = this.retryDelay();
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = undefined;
      void this.connect();
    }, delay);
    this.reconnectTimer.unref?.();
  }

  private clearReconnectTimer(): void {
    if (!this.reconnectTimer) return;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = undefined;
  }

  private retryDelay(): number {
    const initial = this.settings.retry.initialRetryTime;
    const maximum = this.settings.retry.maxRetryTime;
    const factor = this.settings.retry.factor || this.settings.retry.multiplier || 2;
    this.reconnectAttempts += 1;
    return Math.min(maximum, initial * Math.pow(factor, Math.min(this.reconnectAttempts, 8)));
  }

  private async waitBeforeRetry(): Promise<void> {
    const delay = this.retryDelay();
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, delay);
      timer.unref?.();
    });
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}