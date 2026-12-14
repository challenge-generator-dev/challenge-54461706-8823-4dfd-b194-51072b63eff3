import {
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

export type HealthState = 'ok';

export interface HealthStatus {
  readonly status: HealthState;
  readonly timestamp: string;
}

/**
 * Endpoint de liveness del servicio. Responde únicamente con el estado del
 * proceso HTTP y no consulta Kafka ni otras dependencias externas, de modo
 * que una falla de infraestructura no se confunda con una caída del proceso.
 */
@Controller('health')
export class HealthController {
  @Get()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  getHealth(): HealthStatus {
    return {
      status: 'ok',
      timestamp: this.currentTimestamp(),
    };
  }

  private currentTimestamp(): string {
    return new Date().toISOString();
  }
}