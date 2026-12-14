export type EnvironmentSource = Record<string, string | undefined>;

export const DEFAULT_PORT = 3000;
export const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
export const DEFAULT_KAFKA_BROKERS: readonly string[] = ['localhost:9092'];
export const DEFAULT_ORDER_STATUS_TOPIC = 'order-status-events';
export const DEFAULT_KAFKA_ORDER_STATUS_TOPIC = DEFAULT_ORDER_STATUS_TOPIC;
export const DEFAULT_KAFKA_CONSUMER_GROUP_ID = 'order-status-consumer';
export const DEFAULT_KAFKA_CLIENT_ID = 'order-status-api';

export const API_ENVIRONMENT = Symbol('API_ENVIRONMENT');
export const API_ENVIRONMENT_TOKEN = API_ENVIRONMENT;

export interface KafkaEnvironment {
  readonly clientId: string;
  readonly brokers: string[];
  readonly topic: string;
  readonly orderStatusTopic: string;
  readonly consumerGroupId: string;
  readonly groupId: string;
}

/**
 * Configuración no secreta de la API. La lectura es tolerante: si una variable
 * no existe o tiene un formato inválido se usa el valor local por defecto, de
 * modo que la aplicación puede arrancar sin depender de servicios externos.
 */
export class ApiEnvironment {
  readonly port: number;
  readonly corsOrigin: string;
  readonly kafkaBrokers: string[];
  readonly orderStatusTopic: string;
  readonly consumerGroupId: string;
  readonly corsOrigins?: string[];
  readonly kafkaClientId?: string;
  readonly kafka?: KafkaEnvironment;

  constructor(source: EnvironmentSource = process.env) {
    this.port = parsePort(
      readFirst(source, ['PORT'], String(DEFAULT_PORT)),
    );
    this.corsOrigin = readFirst(
      source,
      ['CORS_ORIGIN'],
      DEFAULT_CORS_ORIGIN,
    );
    this.corsOrigins = splitCsv(this.corsOrigin, [DEFAULT_CORS_ORIGIN]);
    this.kafkaBrokers = splitCsv(
      readFirst(
        source,
        ['KAFKA_BROKERS', 'KAFKA_BROKER'],
        DEFAULT_KAFKA_BROKERS.join(','),
      ),
      DEFAULT_KAFKA_BROKERS,
    );
    this.orderStatusTopic = readFirst(
      source,
      ['KAFKA_ORDER_STATUS_TOPIC', 'KAFKA_TOPIC'],
      DEFAULT_ORDER_STATUS_TOPIC,
    );
    this.consumerGroupId = readFirst(
      source,
      ['KAFKA_CONSUMER_GROUP_ID', 'KAFKA_GROUP_ID'],
      DEFAULT_KAFKA_CONSUMER_GROUP_ID,
    );
    this.kafkaClientId = readFirst(
      source,
      ['KAFKA_CLIENT_ID'],
      DEFAULT_KAFKA_CLIENT_ID,
    );
    this.kafka = {
      clientId: this.kafkaClientId,
      brokers: [...this.kafkaBrokers],
      topic: this.orderStatusTopic,
      orderStatusTopic: this.orderStatusTopic,
      consumerGroupId: this.consumerGroupId,
      groupId: this.consumerGroupId,
    };
  }

  static load(source?: EnvironmentSource): ResolvedApiEnvironment {
    return loadApiEnvironment(source);
  }

  static from(source?: EnvironmentSource): ResolvedApiEnvironment {
    return loadApiEnvironment(source);
  }

  static fromEnvironment(source?: EnvironmentSource): ResolvedApiEnvironment {
    return loadApiEnvironment(source);
  }
}

export interface ResolvedApiEnvironment extends ApiEnvironment {
  readonly corsOrigins: string[];
  readonly kafkaClientId: string;
  readonly kafka: KafkaEnvironment;
}

export type ApiEnvironmentConfig = ApiEnvironment;

export function loadApiEnvironment(
  source: EnvironmentSource = process.env,
): ResolvedApiEnvironment {
  return new ApiEnvironment(source) as ResolvedApiEnvironment;
}

export const readApiEnvironment = loadApiEnvironment;
export const getApiEnvironment = loadApiEnvironment;
export const resolveApiEnvironment = loadApiEnvironment;

function readFirst(
  source: EnvironmentSource,
  names: readonly string[],
  fallback: string,
): string {
  for (const name of names) {
    const value = source[name];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return fallback;
}

function splitCsv(
  value: string,
  fallback: readonly string[],
): string[] {
  const values = value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  return values.length > 0
    ? Array.from(new Set(values))
    : [...fallback];
}

function parsePort(rawValue: string): number {
  if (!/^\d+$/.test(rawValue)) {
    return DEFAULT_PORT;
  }

  const port = Number(rawValue);
  return Number.isInteger(port) && port >= 1 && port <= 65535
    ? port
    : DEFAULT_PORT;
}

export default loadApiEnvironment;