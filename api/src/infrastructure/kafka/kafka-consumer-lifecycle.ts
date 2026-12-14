import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  OnModuleDestroy,
} from '@nestjs/common';

/**
 * Tokens de inyección con los que el módulo provee las dependencias de Kafka.
 * Deben coincidir exactamente con los `provide` declarados en AppModule.
 */
export const KAFKA_TOPIC_PROVISIONER = 'KAFKA_TOPIC_PROVISIONER';
export const KAFKA_ORDER_STATUS_CONSUMER = 'KAFKA_ORDER_STATUS_CONSUMER';

const RETRY_DELAY_MS = 5_000;

const PROVISION_OPERATIONS = [
  'provision',
  'ensureTopic',
  'ensureTopicExists',
  'provisionTopic',
  'createTopicIfNotExists',
] as const;

/**
 * Contrato mínimo que el ciclo de vida necesita del consumidor de Kafka.
 * Se declara aquí (capa de infraestructura) para no depender de una
 * exportación nombrada de otro módulo.
 */
export interface KafkaOrderStatusConsumerPort {
  start(): Promise<void>;
  stop(): Promise<void>;
}

/**
 * Contrato mínimo del aprovisionador de topics. Se consume por duck typing
 * sobre las operaciones de aprovisionamiento compatibles.
 */
export interface KafkaTopicProvisionerPort {
  [operation: string]: unknown;
}

/**
 * Coordina el aprovisionamiento y el arranque del consumidor sin bloquear el
 * bootstrap HTTP. Kafka puede no estar disponible durante el arranque: en ese
 * caso se reintenta en segundo plano y la API permanece escuchando.
 */
@Injectable()
export class KafkaConsumerLifecycle
  implements OnApplicationBootstrap, OnModuleDestroy, OnApplicationShutdown
{
  private readonly logger = new Logger(KafkaConsumerLifecycle.name);
  private startupTask: Promise<void> | null = null;
  private shutdownTask: Promise<void> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private releaseRetryWait: (() => void) | null = null;
  private stopping = false;
  private startAttempted = false;

  constructor(
    @Inject(KAFKA_TOPIC_PROVISIONER)
    private readonly topicProvisioner: KafkaTopicProvisionerPort,
    @Inject(KAFKA_ORDER_STATUS_CONSUMER)
    private readonly orderStatusConsumer: KafkaOrderStatusConsumerPort,
  ) {}

  onApplicationBootstrap(): void {
    if (this.startupTask !== null) {
      return;
    }

    this.stopping = false;
    this.startupTask = this.startConsumerWhenReady()
      .catch((error: unknown) => {
        this.logger.error(
          `Fallo no controlado al iniciar el consumo de Kafka: ${this.errorMessage(error)}`,
          error instanceof Error ? error.stack : undefined,
        );
      })
      .finally(() => {
        this.startupTask = null;
      });
  }

  onModuleDestroy(): Promise<void> {
    return this.shutdown();
  }

  onApplicationShutdown(): Promise<void> {
    return this.shutdown();
  }

  private async startConsumerWhenReady(): Promise<void> {
    let attempt = 0;

    while (!this.stopping) {
      attempt += 1;

      try {
        await this.provisionTopic();

        if (this.stopping) {
          return;
        }

        this.startAttempted = true;
        await this.orderStatusConsumer.start();
        this.logger.log('Consumidor de estados de órdenes iniciado.');
        return;
      } catch (error) {
        if (this.stopping) {
          return;
        }

        this.logger.warn(
          `No se pudo iniciar el consumidor Kafka (intento ${attempt}): ` +
            `${this.errorMessage(error)}. Se reintentará en ${RETRY_DELAY_MS / 1_000} segundos.`,
        );
        await this.waitForRetry();
      }
    }
  }

  private async provisionTopic(): Promise<void> {
    const provisioner = this.topicProvisioner as unknown as Record<string, unknown>;

    for (const operationName of PROVISION_OPERATIONS) {
      const operation = provisioner[operationName];

      if (typeof operation === 'function') {
        await (operation as (...args: unknown[]) => unknown).call(this.topicProvisioner);
        return;
      }
    }

    throw new Error(
      'KafkaTopicProvisioner no expone una operación de aprovisionamiento compatible.',
    );
  }

  private waitForRetry(): Promise<void> {
    if (this.stopping) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      this.retryTimer = setTimeout(() => {
        this.retryTimer = null;
        this.releaseRetryWait = null;
        resolve();
      }, RETRY_DELAY_MS);

      this.releaseRetryWait = () => {
        if (this.retryTimer !== null) {
          clearTimeout(this.retryTimer);
          this.retryTimer = null;
        }
        this.releaseRetryWait = null;
        resolve();
      };
    });
  }

  private shutdown(): Promise<void> {
    if (this.shutdownTask !== null) {
      return this.shutdownTask;
    }

    this.stopping = true;
    this.releaseRetryWait?.();

    const pendingStartup = this.startupTask;
    this.shutdownTask = this.finishShutdown(pendingStartup);
    return this.shutdownTask;
  }

  private async finishShutdown(pendingStartup: Promise<void> | null): Promise<void> {
    if (pendingStartup !== null) {
      try {
        await pendingStartup;
      } catch {
        // El arranque en segundo plano ya registró el fallo correspondiente.
      }
    }

    await this.stopConsumer();
  }

  private async stopConsumer(): Promise<void> {
    if (!this.startAttempted) {
      return;
    }

    try {
      await this.orderStatusConsumer.stop();
      this.startAttempted = false;
      this.logger.log('Consumidor de estados de órdenes detenido.');
    } catch (error) {
      this.logger.warn(
        `No se pudo detener limpiamente el consumidor Kafka: ${this.errorMessage(error)}`,
      );
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}