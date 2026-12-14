import { DynamicModule, Module } from '@nestjs/common';
import type { Provider } from '@nestjs/common';

import { OrderStatusBatchProjector } from './application/order-status-batch-projector';
import { OrderStatusFeed } from './application/order-status-feed';
import { PublishOrderStatus } from './application/publish-order-status';
import type { LiveOrderStatusStream } from './domain/ports/live-order-status-stream.port';
import type { OrderStatusEventErrorReporter } from './domain/ports/order-status-event-error-reporter.port';
import {
  ORDER_STATUS_EVENT_PUBLISHER,
  type OrderStatusEventPublisher,
} from './domain/ports/order-status-event-publisher.port';
import {
  ORDER_STATUS_EVENT_SINK,
  type OrderStatusEventSink,
} from './domain/ports/order-status-event-sink.port';
import { ApiEnvironment } from './infrastructure/config/api-environment';
import { HealthController } from './infrastructure/http/health.controller';
import { OrderStatusPublicationController } from './infrastructure/http/order-status-publication.controller';
import { KafkaConsumerClient } from './infrastructure/kafka/kafka-consumer-client';
import {
  KafkaConsumerLifecycle,
  type KafkaOrderStatusConsumerPort,
  type KafkaTopicProvisionerPort,
} from './infrastructure/kafka/kafka-consumer-lifecycle';
import { KafkaConsumerSettings } from './infrastructure/kafka/kafka-consumer-settings';
import { KafkaOrderStatusConsumer } from './infrastructure/kafka/kafka-order-status-consumer';
import { KafkaOrderStatusProducer } from './infrastructure/kafka/kafka-order-status-producer';
import { KafkaProducerClient } from './infrastructure/kafka/kafka-producer-client';
import { KafkaProducerSettings } from './infrastructure/kafka/kafka-producer-settings';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';
import { LoggingOrderStatusEventErrorReporter } from './infrastructure/kafka/logging-order-status-event-error-reporter';
import { OrderStatusEventCodec } from './infrastructure/kafka/order-status-event-codec';
import { OrderStatusEventsController } from './infrastructure/sse/order-status-events.controller';
import { IntervalSseHeartbeatScheduler } from './infrastructure/sse/interval-sse-heartbeat-scheduler';
import type { SseHeartbeatScheduler } from './infrastructure/sse/sse-heartbeat-scheduler';

function createOrderStatusFeed(): OrderStatusFeed {
  const feed = new OrderStatusFeed();
  const liveStream: LiveOrderStatusStream = feed;
  feed.attachLiveStream(liveStream);
  return feed;
}

/**
 * Adapta el provisioner concreto al puerto que consume el ciclo de vida.
 * El puerto declara una firma de índice abierta, así que se expone un objeto
 * plano con todas las operaciones del provisioner enlazadas a su instancia.
 */
function toKafkaTopicProvisionerPort(
  provisioner: KafkaTopicProvisioner,
): KafkaTopicProvisionerPort {
  const target = provisioner as unknown as object;
  const port: Record<string, unknown> = {
    provisioner,
    topicProvisioner: provisioner,
  };

  const visited = new Set<object>();
  let current: object | null = target;
  while (current && current !== Object.prototype && !visited.has(current)) {
    visited.add(current);
    for (const name of Object.getOwnPropertyNames(current)) {
      if (name === 'constructor' || name in port) continue;
      const descriptor = Object.getOwnPropertyDescriptor(current, name);
      if (!descriptor) continue;
      if (typeof descriptor.value === 'function') {
        port[name] = (descriptor.value as (...args: unknown[]) => unknown).bind(provisioner);
      } else if ('value' in descriptor && typeof descriptor.value !== 'function') {
        port[name] = descriptor.value;
      }
    }
    current = Object.getPrototypeOf(current) as object | null;
  }

  return port as unknown as KafkaTopicProvisionerPort;
}

const applicationProviders: Provider[] = [
  {
    provide: OrderStatusFeed,
    useFactory: createOrderStatusFeed,
  },
  {
    provide: ORDER_STATUS_EVENT_SINK,
    useFactory: (feed: OrderStatusFeed): OrderStatusEventSink => feed,
    inject: [OrderStatusFeed],
  },
  {
    provide: OrderStatusBatchProjector,
    useClass: OrderStatusBatchProjector,
  },
  {
    provide: PublishOrderStatus,
    useFactory: (publisher: OrderStatusEventPublisher): PublishOrderStatus =>
      new PublishOrderStatus(publisher),
    inject: [ORDER_STATUS_EVENT_PUBLISHER],
  },
];

const kafkaProviders: Provider[] = [
  {
    provide: KafkaProducerSettings,
    useFactory: (environment: ApiEnvironment): KafkaProducerSettings =>
      new KafkaProducerSettings(environment),
    inject: [ApiEnvironment],
  },
  {
    provide: KafkaProducerClient,
    useFactory: (settings: KafkaProducerSettings): KafkaProducerClient =>
      new KafkaProducerClient(settings),
    inject: [KafkaProducerSettings],
  },
  {
    provide: KafkaOrderStatusProducer,
    useFactory: (
      producerClient: KafkaProducerClient,
      settings: KafkaProducerSettings,
    ): KafkaOrderStatusProducer => new KafkaOrderStatusProducer(producerClient, settings),
    inject: [KafkaProducerClient, KafkaProducerSettings],
  },
  {
    provide: ORDER_STATUS_EVENT_PUBLISHER,
    useExisting: KafkaOrderStatusProducer,
  },
  {
    provide: KafkaConsumerSettings,
    useFactory: (environment: ApiEnvironment): KafkaConsumerSettings =>
      new KafkaConsumerSettings(environment),
    inject: [ApiEnvironment],
  },
  {
    provide: OrderStatusEventCodec,
    useClass: OrderStatusEventCodec,
  },
  {
    provide: LoggingOrderStatusEventErrorReporter,
    useFactory: (): OrderStatusEventErrorReporter =>
      new LoggingOrderStatusEventErrorReporter('OrderStatusConsumer'),
  },
  {
    provide: KafkaConsumerClient,
    useFactory: (settings: KafkaConsumerSettings): KafkaConsumerClient =>
      new KafkaConsumerClient(settings),
    inject: [KafkaConsumerSettings],
  },
  {
    provide: KafkaOrderStatusConsumer,
    useFactory: (
      client: KafkaConsumerClient,
      settings: KafkaConsumerSettings,
      codec: OrderStatusEventCodec,
      sink: OrderStatusEventSink,
      reporter: OrderStatusEventErrorReporter,
    ): KafkaOrderStatusConsumer =>
      new KafkaOrderStatusConsumer(client, settings, codec, sink, reporter),
    inject: [
      KafkaConsumerClient,
      KafkaConsumerSettings,
      OrderStatusEventCodec,
      ORDER_STATUS_EVENT_SINK,
      LoggingOrderStatusEventErrorReporter,
    ],
  },
  {
    provide: KafkaTopicProvisioner,
    useClass: KafkaTopicProvisioner,
  },
  {
    provide: KafkaConsumerLifecycle,
    useFactory: (
      provisioner: KafkaTopicProvisioner,
      consumer: KafkaOrderStatusConsumerPort,
    ): KafkaConsumerLifecycle =>
      new KafkaConsumerLifecycle(toKafkaTopicProvisionerPort(provisioner), consumer),
    inject: [KafkaTopicProvisioner, KafkaOrderStatusConsumer],
  },
];

const sseProviders: Provider[] = [
  {
    provide: IntervalSseHeartbeatScheduler,
    useFactory: (): SseHeartbeatScheduler => new IntervalSseHeartbeatScheduler(),
  },
];

@Module({})
export class AppModule {
  static register(environment: ApiEnvironment): DynamicModule {
    return {
      module: AppModule,
      controllers: [
        HealthController,
        OrderStatusPublicationController,
        OrderStatusEventsController,
      ],
      providers: [
        {
          provide: ApiEnvironment,
          useValue: environment,
        },
        ...applicationProviders,
        ...kafkaProviders,
        ...sseProviders,
      ],
      exports: [
        ApiEnvironment,
        OrderStatusFeed,
        OrderStatusBatchProjector,
        ORDER_STATUS_EVENT_SINK,
        ORDER_STATUS_EVENT_PUBLISHER,
      ],
    };
  }
}