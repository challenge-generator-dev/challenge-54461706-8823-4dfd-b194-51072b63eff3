import 'reflect-metadata';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { ApiEnvironment } from './infrastructure/config/api-environment';
import { OrderStatusExceptionFilter } from './infrastructure/http/order-status-exception.filter';

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return error.stack ?? error.message;
  }
  return String(error);
}

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const environment = ApiEnvironment.load();

  const app = await NestFactory.create(AppModule.register(environment), {
    logger: ['log', 'warn', 'error'],
  });

  app.useGlobalFilters(new OrderStatusExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
    }),
  );

  const configuredOrigins = environment.corsOrigins;
  app.enableCors({
    origin: configuredOrigins.includes('*') ? true : configuredOrigins,
    credentials: true,
  });

  app.enableShutdownHooks();

  await app.listen(environment.port, '0.0.0.0');

  logger.log(`API de eventos escuchando en http://localhost:${environment.port}`);
  logger.log(`Topic de órdenes: ${environment.kafka.topic}`);
  logger.log(`Grupo de consumo: ${environment.kafka.consumerGroupId}`);
}

void bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');
  logger.error(`No fue posible iniciar la API: ${describeError(error)}`);
  process.exitCode = 1;
});