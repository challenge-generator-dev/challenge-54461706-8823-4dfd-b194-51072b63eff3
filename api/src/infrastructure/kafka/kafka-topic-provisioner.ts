import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import { ApiEnvironment } from '../config/api-environment';
import { KafkaProducerClient } from './kafka-producer-client';

type UnknownRecord = Record<string, unknown>;

export const KAFKA_TOPIC_PROVISIONER_LOGGER = Symbol(
  'KAFKA_TOPIC_PROVISIONER_LOGGER',
);

export const DEFAULT_KAFKA_ORDER_STATUS_TOPIC = 'order-status-events';
export const DEFAULT_KAFKA_TOPIC_PARTITIONS = 3;
export const DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR = 1;

export interface KafkaTopicConfigEntry {
  name: string;
  value: string;
}

export interface KafkaTopicProvisionerLogger {
  log?(entry: unknown): void;
  warn?(entry: unknown): void;
  error?(entry: unknown, ...optionalParams: unknown[]): void;
  debug?(entry: unknown): void;
}

export interface KafkaTopicProvisioningOptions {
  topic?: string;
  numPartitions?: number;
  partitions?: number;
  replicationFactor?: number;
  configEntries?:
    | KafkaTopicConfigEntry[]
    | Array<{ name?: string; key?: string; value: unknown }>
    | Record<string, unknown>;
  waitForLeaders?: boolean;
  timeout?: number;
}

export interface ResolvedKafkaTopicSettings {
  topic: string;
  numPartitions: number;
  replicationFactor: number;
  configEntries: KafkaTopicConfigEntry[];
  waitForLeaders: boolean;
  timeout: number;
}

interface BoundMethod {
  owner: object;
  name: string;
  fn: (...args: unknown[]) => unknown;
  invoke: (...args: unknown[]) => unknown;
}

interface ResolvedAdmin {
  admin: unknown;
  owned: boolean;
}

export class KafkaTopicProvisioningError extends Error {
  readonly code = 'KAFKA_TOPIC_PROVISIONING_FAILED';
  readonly topic?: string;
  readonly cause?: unknown;

  constructor(
    message: string,
    options: { topic?: string; cause?: unknown } = {},
  ) {
    super(message);
    this.name = 'KafkaTopicProvisioningError';
    this.topic = options.topic;
    this.cause = options.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function isObjectLike(value: unknown): value is object {
  return (
    (typeof value === 'object' && value !== null) || typeof value === 'function'
  );
}

function readMember(source: unknown, key: string): unknown {
  if (!isObjectLike(source)) {
    return undefined;
  }

  let current: unknown = source;
  while (current !== null && current !== undefined && current !== Object.prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(current, key);
    if (descriptor) {
      if ('value' in descriptor) {
        return descriptor.value;
      }
      if (descriptor.get) {
        try {
          return descriptor.get.call(source);
        } catch {
          return undefined;
        }
      }
    }
    current = Object.getPrototypeOf(current);
  }

  return undefined;
}

function findMethod(target: unknown, names: string[]): BoundMethod | undefined {
  if (!isObjectLike(target)) {
    return undefined;
  }

  let current: unknown = target;
  while (current !== null && current !== undefined && current !== Object.prototype) {
    for (const name of names) {
      const descriptor = Object.getOwnPropertyDescriptor(current, name);
      if (!descriptor) {
        continue;
      }

      let candidate: unknown;
      if ('value' in descriptor) {
        candidate = descriptor.value;
      } else if (descriptor.get) {
        try {
          candidate = descriptor.get.call(target);
        } catch {
          candidate = undefined;
        }
      }

      if (typeof candidate === 'function') {
        const fn = candidate as (...args: unknown[]) => unknown;
        return {
          owner: target,
          name,
          fn,
          invoke: (...args: unknown[]) => fn.apply(target, args),
        };
      }
    }
    current = Object.getPrototypeOf(current);
  }

  return undefined;
}

function toText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : undefined;
  }
  if (typeof value === 'number' || typeof value === 'bigint') {
    return String(value);
  }
  return undefined;
}

function firstText(...values: unknown[]): string | undefined {
  for (const value of values) {
    const text = toText(value);
    if (text !== undefined) {
      return text;
    }
  }
  return undefined;
}

function toInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : undefined;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isInteger(parsed) ? parsed : undefined;
  }
  return undefined;
}

function firstInteger(...values: unknown[]): number | undefined {
  for (const value of values) {
    const parsed = toInteger(value);
    if (parsed !== undefined) {
      return parsed;
    }
  }
  return undefined;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return (
    firstText(
      readMember(error, 'message'),
      readMember(error, 'reason'),
      typeof error === 'string' ? error : undefined,
    ) ?? 'Error desconocido del cliente Kafka.'
  );
}

function isPromiseLike(value: unknown): value is Promise<unknown> {
  return (
    isObjectLike(value) &&
    typeof readMember(value, 'then') === 'function' &&
    typeof readMember(value, 'catch') === 'function'
  );
}

function hasAdminCapabilities(value: unknown): boolean {
  return (
    findMethod(value, [
      'createTopics',
      'createTopic',
      'listTopics',
      'fetchTopicMetadata',
      'createPartitions',
    ]) !== undefined
  );
}

function looksLikeEnvironment(value: unknown): boolean {
  if (!isObjectLike(value)) {
    return false;
  }

  const directMarkers = [
    'kafkaBrokers',
    'kafkaOrderStatusTopic',
    'orderStatusTopic',
    'consumerGroupId',
    'corsOrigin',
    'port',
    'brokers',
  ];
  if (directMarkers.some((key) => readMember(value, key) !== undefined)) {
    return true;
  }

  const kafka = readMember(value, 'kafka');
  return (
    isObjectLike(kafka) &&
    ['brokers', 'topic', 'orderStatusTopic', 'consumerGroupId'].some(
      (key) => readMember(kafka, key) !== undefined,
    )
  );
}

function looksLikeProducerClient(value: unknown): boolean {
  if (!isObjectLike(value)) {
    return false;
  }

  if (
    findMethod(value, [
      'send',
      'getProducer',
      'getAdmin',
      'createAdmin',
      'ensureTopic',
      'createTopics',
    ]) !== undefined
  ) {
    return true;
  }

  return (
    readMember(value, 'producer') !== undefined ||
    readMember(value, 'admin') !== undefined
  );
}

function normalizeConfigEntries(value: unknown): KafkaTopicConfigEntry[] {
  let source = value;

  if (typeof source === 'string' && source.trim().length > 0) {
    try {
      source = JSON.parse(source);
    } catch {
      return [];
    }
  }

  if (Array.isArray(source)) {
    const entries: KafkaTopicConfigEntry[] = [];
    for (const item of source) {
      const name = firstText(
        readMember(item, 'name'),
        readMember(item, 'key'),
      );
      const entryValue = readMember(item, 'value');
      if (name !== undefined && entryValue !== undefined) {
        entries.push({ name, value: String(entryValue) });
      }
    }
    return entries;
  }

  if (isObjectLike(source)) {
    return Object.entries(source as UnknownRecord)
      .filter(([, entryValue]) => entryValue !== undefined)
      .map(([name, entryValue]) => ({ name, value: String(entryValue) }));
  }

  return [];
}

function extractTopicNames(value: unknown): string[] | undefined {
  if (Array.isArray(value)) {
    const names: string[] = [];
    for (const item of value) {
      const name = firstText(
        typeof item === 'string' ? item : undefined,
        readMember(item, 'name'),
        readMember(item, 'topic'),
      );
      if (name !== undefined) {
        names.push(name);
      }
    }
    return names;
  }

  if (!isObjectLike(value)) {
    return undefined;
  }

  const topics = readMember(value, 'topics');
  if (topics !== undefined && topics !== value) {
    return extractTopicNames(topics);
  }

  const directName = firstText(
    readMember(value, 'name'),
    readMember(value, 'topic'),
  );
  return directName !== undefined ? [directName] : undefined;
}

function findTopicMetadata(
  value: unknown,
  topic: string,
): UnknownRecord | undefined {
  const topics = Array.isArray(value)
    ? value
    : readMember(value, 'topics');

  if (!Array.isArray(topics)) {
    return undefined;
  }

  for (const item of topics) {
    const name = firstText(
      readMember(item, 'name'),
      readMember(item, 'topic'),
    );
    if (name === topic && isObjectLike(item)) {
      return item as UnknownRecord;
    }
  }

  return undefined;
}

function isAlreadyExistsError(error: unknown): boolean {
  const code = readMember(error, 'code');
  const type = firstText(readMember(error, 'type'));
  const message = errorMessage(error).toLowerCase();

  return (
    code === 36 ||
    code === 'TOPIC_ALREADY_EXISTS' ||
    type === 'TOPIC_ALREADY_EXISTS' ||
    message.includes('already exists') ||
    message.includes('topic_already_exists')
  );
}

function isUnknownTopicError(error: unknown): boolean {
  const code = readMember(error, 'code');
  const type = firstText(readMember(error, 'type'));
  const message = errorMessage(error).toLowerCase();

  return (
    code === 3 ||
    code === 'UNKNOWN_TOPIC_OR_PARTITION' ||
    type === 'UNKNOWN_TOPIC_OR_PARTITION' ||
    message.includes('unknown topic') ||
    message.includes('does not exist') ||
    message.includes('unknown_topic_or_partition')
  );
}

/**
 * Provisionamiento idempotente del topic. La operación se expone para ser
 * invocada explícitamente o desde un arranque en segundo plano: nunca bloquea
 * el bootstrap ni propaga una caída del broker al proceso principal.
 */
@Injectable()
export class KafkaTopicProvisioner
  implements OnModuleInit, OnApplicationBootstrap
{
  private readonly environment: ApiEnvironment;
  private readonly producerClient: KafkaProducerClient;
  private readonly logger: KafkaTopicProvisionerLogger;
  private backgroundProvisioningStarted = false;

  constructor(
    environment: ApiEnvironment,
    producerClient: KafkaProducerClient,
    @Optional()
    @Inject(KAFKA_TOPIC_PROVISIONER_LOGGER)
    logger?: KafkaTopicProvisionerLogger,
  ) {
    let resolvedEnvironment = environment;
    let resolvedClient = producerClient;

    const firstIsEnvironment = looksLikeEnvironment(environment);
    const secondIsEnvironment = looksLikeEnvironment(producerClient);

    if (!firstIsEnvironment && secondIsEnvironment) {
      resolvedEnvironment = producerClient as unknown as ApiEnvironment;
      resolvedClient = environment as unknown as KafkaProducerClient;
    } else if (
      !firstIsEnvironment &&
      !secondIsEnvironment &&
      looksLikeProducerClient(environment) &&
      !looksLikeProducerClient(producerClient)
    ) {
      resolvedEnvironment = producerClient as unknown as ApiEnvironment;
      resolvedClient = environment as unknown as KafkaProducerClient;
    }

    this.environment = resolvedEnvironment;
    this.producerClient = resolvedClient;
    this.logger = logger ?? new Logger(KafkaTopicProvisioner.name);
  }

  onModuleInit(): void {
    this.startBackgroundProvisioning();
  }

  onApplicationBootstrap(): void {
    this.startBackgroundProvisioning();
  }

  async ensureTopic(
    options?: KafkaTopicProvisioningOptions | string,
    numPartitions?: number,
    replicationFactor?: number,
  ): Promise<void> {
    const settings = this.resolveSettings(
      options,
      numPartitions,
      replicationFactor,
    );
    let resolvedAdmin: ResolvedAdmin | undefined;

    try {
      resolvedAdmin = await this.resolveAdmin();

      if (!resolvedAdmin) {
        const provisionedByClient =
          await this.tryProvisionThroughClient(settings);
        if (provisionedByClient) {
          return;
        }
        throw new Error(
          'El cliente Kafka no expone una API de administración ni una operación de provisionamiento.',
        );
      }

      await this.provisionWithAdmin(resolvedAdmin.admin, settings);
    } catch (error) {
      if (error instanceof KafkaTopicProvisioningError) {
        throw error;
      }
      throw new KafkaTopicProvisioningError(
        `No fue posible asegurar el topic ${settings.topic}: ${errorMessage(error)}`,
        { topic: settings.topic, cause: error },
      );
    } finally {
      if (resolvedAdmin?.owned) {
        await this.disconnectAdmin(resolvedAdmin.admin);
      }
    }
  }

  async provision(
    options?: KafkaTopicProvisioningOptions | string,
    numPartitions?: number,
    replicationFactor?: number,
  ): Promise<void> {
    await this.ensureTopic(options, numPartitions, replicationFactor);
  }

  async provisionTopic(
    options?: KafkaTopicProvisioningOptions | string,
    numPartitions?: number,
    replicationFactor?: number,
  ): Promise<void> {
    await this.ensureTopic(options, numPartitions, replicationFactor);
  }

  async ensureTopicExists(
    options?: KafkaTopicProvisioningOptions | string,
    numPartitions?: number,
    replicationFactor?: number,
  ): Promise<void> {
    await this.ensureTopic(options, numPartitions, replicationFactor);
  }

  async ensureConfiguredTopic(): Promise<void> {
    await this.ensureTopic();
  }

  getTopicSettings(): ResolvedKafkaTopicSettings {
    return this.resolveSettings();
  }

  private startBackgroundProvisioning(): void {
    if (this.backgroundProvisioningStarted) {
      return;
    }
    this.backgroundProvisioningStarted = true;

    if (!this.isStartupProvisioningEnabled()) {
      return;
    }

    void this.ensureTopic().catch((error: unknown) => {
      this.writeLog('warn', {
        timestamp: new Date().toISOString(),
        level: 'warn',
        message:
          'El provisionamiento en segundo plano del topic Kafka no pudo completarse.',
        topic: this.safeTopicName(),
        error: errorMessage(error),
      });
    });
  }

  private isStartupProvisioningEnabled(): boolean {
    const configured =
      readMember(this.environment, 'kafkaTopicProvisionOnStartup') ??
      readMember(this.environment, 'provisionTopicOnStartup') ??
      process.env.KAFKA_TOPIC_PROVISION_ON_STARTUP ??
      process.env.KAFKA_PROVISION_TOPIC_ON_STARTUP;

    return !(
      configured === false ||
      configured === 'false' ||
      configured === '0'
    );
  }

  private safeTopicName(): string {
    try {
      return this.resolveSettings().topic;
    } catch {
      return DEFAULT_KAFKA_ORDER_STATUS_TOPIC;
    }
  }

  private resolveSettings(
    options?: KafkaTopicProvisioningOptions | string,
    partitionOverride?: number,
    replicationOverride?: number,
  ): ResolvedKafkaTopicSettings {
    const optionRecord =
      typeof options === 'object' && options !== null ? options : undefined;

    const topic =
      firstText(
        typeof options === 'string' ? options : undefined,
        optionRecord?.topic,
        this.readEnvironmentValue(
          'kafkaOrderStatusTopic',
          'orderStatusTopic',
          'orderStatusEventsTopic',
          'topic',
        ),
        process.env.KAFKA_ORDER_STATUS_TOPIC,
      ) ?? DEFAULT_KAFKA_ORDER_STATUS_TOPIC;

    const numPartitions =
      firstInteger(
        partitionOverride,
        optionRecord?.numPartitions,
        optionRecord?.partitions,
        this.readEnvironmentValue(
          'kafkaOrderStatusTopicPartitions',
          'orderStatusTopicPartitions',
          'topicPartitions',
          'partitions',
        ),
        process.env.KAFKA_ORDER_STATUS_TOPIC_PARTITIONS,
      ) ?? DEFAULT_KAFKA_TOPIC_PARTITIONS;

    const replicationFactor =
      firstInteger(
        replicationOverride,
        optionRecord?.replicationFactor,
        this.readEnvironmentValue(
          'kafkaOrderStatusTopicReplicationFactor',
          'orderStatusTopicReplicationFactor',
          'topicReplicationFactor',
          'replicationFactor',
        ),
        process.env.KAFKA_ORDER_STATUS_TOPIC_REPLICATION_FACTOR,
      ) ?? DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR;

    if (numPartitions < 1) {
      throw new RangeError('numPartitions debe ser un entero mayor que cero.');
    }
    if (replicationFactor < 1) {
      throw new RangeError(
        'replicationFactor debe ser un entero mayor que cero.',
      );
    }

    const configuredEntries =
      optionRecord?.configEntries ??
      this.readEnvironmentValue(
        'kafkaOrderStatusTopicConfig',
        'topicConfigEntries',
        'configEntries',
      ) ??
      process.env.KAFKA_ORDER_STATUS_TOPIC_CONFIG;

    const timeout =
      firstInteger(
        optionRecord?.timeout,
        this.readEnvironmentValue('kafkaTopicProvisionTimeout'),
        process.env.KAFKA_TOPIC_PROVISION_TIMEOUT,
      ) ?? 30000;

    if (timeout < 1) {
      throw new RangeError('timeout debe ser un entero mayor que cero.');
    }

    return {
      topic,
      numPartitions,
      replicationFactor,
      configEntries: normalizeConfigEntries(configuredEntries),
      waitForLeaders: optionRecord?.waitForLeaders !== false,
      timeout,
    };
  }

  private readEnvironmentValue(...keys: string[]): unknown {
    const root = this.environment as unknown;
    const nestedSources = [
      readMember(root, 'kafka'),
      readMember(root, 'config'),
      readMember(root, 'kafkaConfig'),
    ];

    for (const key of keys) {
      const direct = readMember(root, key);
      if (direct !== undefined) {
        return direct;
      }

      for (const source of nestedSources) {
        const nested = readMember(source, key);
        if (nested !== undefined) {
          return nested;
        }
      }
    }

    return undefined;
  }

  private async resolveAdmin(): Promise<ResolvedAdmin | undefined> {
    const client = this.producerClient as unknown;
    if (!isObjectLike(client)) {
      return undefined;
    }

    for (const methodName of ['createAdmin', 'getAdmin', 'admin']) {
      const factory = findMethod(client, [methodName]);
      if (!factory) {
        continue;
      }

      try {
        const candidate = await factory.invoke();
        const admin = this.unwrapAdmin(candidate);
        if (admin !== undefined) {
          return { admin, owned: true };
        }
      } catch {
        // Se intenta la siguiente forma de obtener el administrador.
      }
    }

    if (hasAdminCapabilities(client)) {
      const isProducer =
        findMethod(client, ['send', 'getProducer']) !== undefined;
      return { admin: client, owned: !isProducer };
    }

    const directAdmin = this.unwrapAdmin(readMember(client, 'admin'));
    if (directAdmin !== undefined) {
      return { admin: directAdmin, owned: true };
    }

    const candidates: unknown[] = [
      readMember(client, 'kafka'),
      readMember(client, 'kafkaClient'),
      readMember(client, 'client'),
      readMember(client, 'connection'),
      readMember(client, 'kafkaAdmin'),
    ];

    for (const methodName of [
      'getKafka',
      'getKafkaClient',
      'getClient',
      'getConnection',
    ]) {
      const getter = findMethod(client, [methodName]);
      if (!getter) {
        continue;
      }
      try {
        candidates.push(await getter.invoke());
      } catch {
        // Un getter no disponible no invalida las demás alternativas.
      }
    }

    const visited = new Set<unknown>();
    for (const candidate of candidates) {
      if (!isObjectLike(candidate) || visited.has(candidate)) {
        continue;
      }
      visited.add(candidate);

      if (hasAdminCapabilities(candidate)) {
        return { admin: candidate, owned: true };
      }

      const adminFactory = findMethod(candidate, ['admin']);
      if (!adminFactory) {
        continue;
      }

      try {
        const admin = this.unwrapAdmin(await adminFactory.invoke());
        if (admin !== undefined) {
          return { admin, owned: true };
        }
      } catch {
        // Se continúa con el siguiente candidato.
      }
    }

    return undefined;
  }

  private unwrapAdmin(candidate: unknown): unknown | undefined {
    if (candidate === undefined || candidate === null) {
      return undefined;
    }
    if (hasAdminCapabilities(candidate)) {
      return candidate;
    }

    const nested = readMember(candidate, 'admin');
    return hasAdminCapabilities(nested) ? nested : undefined;
  }

  private async tryProvisionThroughClient(
    settings: ResolvedKafkaTopicSettings,
  ): Promise<boolean> {
    const client = this.producerClient as unknown;
    const method = findMethod(client, [
      'ensureTopic',
      'provisionTopic',
      'createTopicIfNotExists',
      'createTopic',
    ]);

    if (!method) {
      return false;
    }

    const topicConfiguration = {
      topic: settings.topic,
      numPartitions: settings.numPartitions,
      replicationFactor: settings.replicationFactor,
      configEntries: settings.configEntries,
    };

    let result: unknown;
    if (method.name === 'createTopic' && method.fn.length <= 1) {
      result = await method.invoke(topicConfiguration);
    } else if (method.fn.length >= 2) {
      result = await method.invoke(
        settings.topic,
        settings.numPartitions,
        settings.replicationFactor,
      );
    } else {
      result = await method.invoke(settings.topic);
    }

    if (result === false) {
      throw new Error(
        `El cliente Kafka no confirmó el provisionamiento de ${settings.topic}.`,
      );
    }

    this.writeLog('log', {
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Topic Kafka asegurado mediante el cliente.',
      topic: settings.topic,
      operation: method.name,
    });
    return true;
  }

  private async provisionWithAdmin(
    admin: unknown,
    settings: ResolvedKafkaTopicSettings,
  ): Promise<void> {
    const connect = findMethod(admin, ['connect']);
    if (connect) {
      await connect.invoke();
    }

    const exists = await this.topicExists(admin, settings.topic);
    if (!exists) {
      await this.createTopic(admin, settings);
      this.writeLog('log', {
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'Topic Kafka creado.',
        topic: settings.topic,
        partitions: settings.numPartitions,
        replicationFactor: settings.replicationFactor,
      });
      return;
    }

    await this.ensureExistingConfiguration(admin, settings);
    this.writeLog('log', {
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'El topic Kafka ya existe; configuración verificada.',
      topic: settings.topic,
    });
  }

  private async topicExists(
    admin: unknown,
    topic: string,
  ): Promise<boolean> {
    const listTopics = findMethod(admin, ['listTopics']);
    if (listTopics) {
      const result = await listTopics.invoke();
      const names = extractTopicNames(result);
      if (names !== undefined) {
        return names.includes(topic);
      }
    }

    const metadataMethod = findMethod(admin, [
      'fetchTopicMetadata',
      'describeTopics',
    ]);
    if (!metadataMethod) {
      return false;
    }

    try {
      const metadata = await metadataMethod.invoke({ topics: [topic] });
      return findTopicMetadata(metadata, topic) !== undefined;
    } catch (error) {
      if (isUnknownTopicError(error)) {
        return false;
      }
      throw error;
    }
  }

  private async createTopic(
    admin: unknown,
    settings: ResolvedKafkaTopicSettings,
  ): Promise<void> {
    const topicConfiguration = {
      topic: settings.topic,
      numPartitions: settings.numPartitions,
      replicationFactor: settings.replicationFactor,
      configEntries: settings.configEntries,
    };

    const createTopics = findMethod(admin, ['createTopics']);
    if (!createTopics) {
      const createTopic = findMethod(admin, ['createTopic']);
      if (!createTopic) {
        throw new Error(
          'La API de administración no permite crear topics.',
        );
      }
      await createTopic.invoke(topicConfiguration);
      return;
    }

    try {
      const result = await createTopics.invoke({
        topics: [topicConfiguration],
        waitForLeaders: settings.waitForLeaders,
        timeout: settings.timeout,
      });

      if (result === false) {
        throw new Error(
          `El broker no confirmó la creación de ${settings.topic}.`,
        );
      }

      const topicErrors = readMember(result, 'topicErrors');
      if (Array.isArray(topicErrors)) {
        for (const topicError of topicErrors) {
          const error = readMember(topicError, 'error');
          const code = readMember(error, 'code');
          if (
            error !== undefined &&
            error !== null &&
            code !== undefined &&
            code !== 0 &&
            code !== '0'
          ) {
            if (isAlreadyExistsError(error)) {
              return;
            }
            throw new Error(errorMessage(error));
          }
        }
      }
    } catch (error) {
      if (isAlreadyExistsError(error)) {
        return;
      }
      throw error;
    }
  }

  private async ensureExistingConfiguration(
    admin: unknown,
    settings: ResolvedKafkaTopicSettings,
  ): Promise<void> {
    const metadataMethod = findMethod(admin, ['fetchTopicMetadata']);
    if (!metadataMethod) {
      return;
    }

    let metadataResult: unknown;
    try {
      metadataResult = await metadataMethod.invoke({
        topics: [settings.topic],
      });
    } catch (error) {
      this.writeLog('warn', {
        timestamp: new Date().toISOString(),
        level: 'warn',
        message:
          'No fue posible inspeccionar la configuración actual del topic.',
        topic: settings.topic,
        error: errorMessage(error),
      });
      return;
    }

    const metadata = findTopicMetadata(metadataResult, settings.topic);
    if (!metadata) {
      return;
    }

    const partitionMetadata =
      readMember(metadata, 'partitions') ??
      readMember(metadata, 'partitionMetadata');
    const currentPartitions = Array.isArray(partitionMetadata)
      ? partitionMetadata.length
      : firstInteger(
          readMember(metadata, 'numPartitions'),
          readMember(metadata, 'partitionCount'),
        );

    if (
      currentPartitions !== undefined &&
      currentPartitions > 0 &&
      settings.numPartitions > currentPartitions
    ) {
      const createPartitions = findMethod(admin, ['createPartitions']);
      if (createPartitions) {
        await createPartitions.invoke({
          topicPartitions: [
            {
              topic: settings.topic,
              count: settings.numPartitions,
            },
          ],
          timeout: settings.timeout,
        });
      } else {
        this.writeLog('warn', {
          timestamp: new Date().toISOString(),
          level: 'warn',
          message:
            'El topic tiene menos particiones de las configuradas y el cliente no permite ampliarlas.',
          topic: settings.topic,
          currentPartitions,
          desiredPartitions: settings.numPartitions,
        });
      }
    }

    if (settings.configEntries.length === 0) {
      return;
    }

    const alterConfigs = findMethod(admin, ['alterConfigs']);
    if (!alterConfigs) {
      return;
    }

    await alterConfigs.invoke({
      resources: [
        {
          resourceType: 2,
          resourceName: settings.topic,
          configEntries: settings.configEntries,
        },
      ],
      validateOnly: false,
    });
  }

  private async disconnectAdmin(admin: unknown): Promise<void> {
    const disconnect = findMethod(admin, ['disconnect']);
    if (!disconnect) {
      return;
    }

    try {
      await disconnect.invoke();
    } catch (error) {
      this.writeLog('warn', {
        timestamp: new Date().toISOString(),
        level: 'warn',
        message: 'No fue posible cerrar el administrador Kafka.',
        error: errorMessage(error),
      });
    }
  }

  private writeLog(
    level: 'log' | 'warn' | 'error' | 'debug',
    entry: UnknownRecord,
  ): void {
    const method = this.logger[level];
    if (typeof method !== 'function') {
      return;
    }

    try {
      const result = method.call(this.logger, entry);
      if (isPromiseLike(result)) {
        void result.catch(() => undefined);
      }
    } catch {
      // La observabilidad nunca debe interrumpir el provisionamiento.
    }
  }
}

export default KafkaTopicProvisioner;