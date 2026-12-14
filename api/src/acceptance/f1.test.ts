import 'reflect-metadata';

import { OrderStatusPublishError } from '../domain/errors/order-status-publish.error';
import { OrderStatusValidationError } from '../domain/errors/order-status-validation.error';
import { OrderStatusEvent } from '../domain/models/order-status-event';
import { PublishOrderStatusCommand } from '../domain/models/publish-order-status-command';
import { OrderStatusEventPublisher } from '../domain/ports/order-status-event-publisher.port';
import { PublishOrderStatus } from '../application/publish-order-status';
import { KafkaOrderStatusProducer } from '../infrastructure/kafka/kafka-order-status-producer';

type ProducerClient = ConstructorParameters<typeof KafkaOrderStatusProducer>[0];
type ProducerSettings = ConstructorParameters<typeof KafkaOrderStatusProducer>[1];
type EventCodec = ConstructorParameters<typeof KafkaOrderStatusProducer>[2];

interface CapturedRecord {
  topic: string;
  messages: Array<{ key: string; value: string | Uint8Array }>;
}

function commandWith(
  overrides: {
    orderId?: string;
    eventId?: string;
    status?: string;
    version?: number;
  } = {},
): PublishOrderStatusCommand {
  return {
    orderId: 'order-1',
    eventId: 'evt-1',
    status: 'CONFIRMED',
    version: 1,
    ...overrides,
  } as unknown as PublishOrderStatusCommand;
}

function domainEvent(): OrderStatusEvent {
  return new OrderStatusEvent({
    eventId: 'evt-1',
    orderId: 'order-42',
    status: 'CONFIRMED',
    version: 2,
    occurredAt: '2026-01-15T10:30:00.000Z',
  });
}

async function captureRejection(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Se esperaba que la operación fuera rechazada.');
}

describe('PublishOrderStatus', () => {
  it('publica un evento valido desde un comando valido', async () => {
    const publish = jest.fn(async (_event: OrderStatusEvent): Promise<void> => undefined);
    const publisher: OrderStatusEventPublisher = { publish };
    const useCase = new PublishOrderStatus(publisher);

    await useCase.execute(commandWith());

    expect(publish).toHaveBeenCalledTimes(1);
    const event = publish.mock.calls[0][0];
    expect(event).toBeInstanceOf(OrderStatusEvent);
    expect(event.eventId).toBe('evt-1');
    expect(event.orderId).toBe('order-1');
    expect(event.status).toBe('CONFIRMED');
    expect(event.version).toBe(1);
    expect(Number.isNaN(Date.parse(event.occurredAt))).toBe(false);
  });

  it('rechaza un comando sin orderId', async () => {
    const publish = jest.fn(async (_event: OrderStatusEvent): Promise<void> => undefined);
    const publisher: OrderStatusEventPublisher = { publish };
    const useCase = new PublishOrderStatus(publisher);

    const error = await captureRejection(useCase.execute(commandWith({ orderId: '' })));

    expect(error).toBeInstanceOf(OrderStatusValidationError);
    expect((error as Error).message).toMatch(/orderId/);
    expect(publish).not.toHaveBeenCalled();
  });

  it('rechaza un estado no soportado', async () => {
    const publish = jest.fn(async (_event: OrderStatusEvent): Promise<void> => undefined);
    const publisher: OrderStatusEventPublisher = { publish };
    const useCase = new PublishOrderStatus(publisher);

    const error = await captureRejection(
      useCase.execute(commandWith({ status: 'STATUS_QUE_NO_EXISTE' })),
    );

    expect(error).toBeInstanceOf(OrderStatusValidationError);
    expect((error as Error).message).toMatch(/estado/i);
    expect((error as Error).message).toMatch(/no est[aá] soportado/i);
    expect(publish).not.toHaveBeenCalled();
  });

  it('no reporta exito si falla el publicador', async () => {
    const publishError = Reflect.construct(OrderStatusPublishError, [
      'Kafka no disponible',
      {},
    ]) as Error;
    const publish = jest.fn(async (_event: OrderStatusEvent): Promise<void> => {
      throw publishError;
    });
    const publisher: OrderStatusEventPublisher = { publish };
    const useCase = new PublishOrderStatus(publisher);

    const error = await captureRejection(useCase.execute(commandWith()));

    expect(error).toBe(publishError);
    expect(publish).toHaveBeenCalledTimes(1);
  });
});

describe('KafkaOrderStatusProducer', () => {
  it('envia el evento al topic configurado con orderId como clave', async () => {
    const send = jest.fn(async (_record: unknown): Promise<void> => undefined);
    const disconnect = jest.fn(async (): Promise<void> => undefined);
    const client = { send, disconnect } as unknown as ProducerClient;
    const settings = { topic: 'orders.status-events' } as unknown as ProducerSettings;
    const encode = jest.fn((value: OrderStatusEvent) => JSON.stringify(value.toPrimitives()));
    const codec = { encode } as unknown as EventCodec;
    const producer = new KafkaOrderStatusProducer(client, settings, codec);
    const event = domainEvent();

    await producer.publish(event);

    expect(send).toHaveBeenCalledTimes(1);
    expect(encode).toHaveBeenCalledWith(event);
    const record = send.mock.calls[0][0] as CapturedRecord;
    expect(record.topic).toBe('orders.status-events');
    expect(record.messages).toHaveLength(1);
    expect(record.messages[0].key).toBe('order-42');
    expect(typeof record.messages[0].value).toBe('string');
    expect(JSON.parse(record.messages[0].value as string)).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-42',
      status: 'CONFIRMED',
      version: 2,
      occurredAt: event.occurredAt,
    });
  });

  it('resuelve la publicacion solo tras el ack del broker', async () => {
    let acknowledge: (() => void) | undefined;
    const ack = new Promise<void>((resolve) => {
      acknowledge = () => resolve();
    });
    const send = jest.fn((_record: unknown) => ack);
    const client = { send } as unknown as ProducerClient;
    const settings = { topic: 'orders.status-events' } as unknown as ProducerSettings;
    const codec = {
      encode: (value: OrderStatusEvent) => JSON.stringify(value.toPrimitives()),
    } as unknown as EventCodec;
    const producer = new KafkaOrderStatusProducer(client, settings, codec);

    let settled = false;
    const publication = producer.publish(domainEvent()).then(() => {
      settled = true;
    });

    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(send).toHaveBeenCalledTimes(1);
    expect(settled).toBe(false);

    acknowledge?.();
    await publication;
    expect(settled).toBe(true);
  });

  it('traduce un fallo del broker en error de publicacion', async () => {
    const brokerError = new Error('broker unavailable');
    const send = jest.fn(async (_record: unknown): Promise<void> => {
      throw brokerError;
    });
    const client = { send } as unknown as ProducerClient;
    const settings = { topic: 'orders.status-events' } as unknown as ProducerSettings;
    const codec = {
      encode: (value: OrderStatusEvent) => JSON.stringify(value.toPrimitives()),
    } as unknown as EventCodec;
    const producer = new KafkaOrderStatusProducer(client, settings, codec);

    const error = await captureRejection(producer.publish(domainEvent()));

    expect(error).toBeInstanceOf(OrderStatusPublishError);
    expect((error as { cause?: unknown }).cause).toBe(brokerError);
  });
});