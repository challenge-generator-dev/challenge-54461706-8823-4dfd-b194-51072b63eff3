import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Min,
  validateSync,
} from 'class-validator';
import { PublishOrderStatus } from '../../application/publish-order-status';
import { OrderStatusEvent } from '../../domain/models/order-status-event';
import {
  PublishOrderStatusCommand,
  PublishOrderStatusRequest,
} from '../../domain/models/publish-order-status-command';

class PublishOrderStatusHttpDto {
  @IsString({ message: 'orderId debe ser un texto.' })
  @IsNotEmpty({ message: 'orderId es obligatorio.' })
  @Matches(/\S/, { message: 'orderId no puede contener solo espacios.' })
  orderId!: string;

  @IsString({ message: 'eventId debe ser un texto.' })
  @IsNotEmpty({ message: 'eventId es obligatorio.' })
  @Matches(/\S/, { message: 'eventId no puede contener solo espacios.' })
  eventId!: string;

  @IsString({ message: 'status debe ser un texto.' })
  @IsNotEmpty({ message: 'status es obligatorio.' })
  @Matches(/\S/, { message: 'status no puede contener solo espacios.' })
  status!: string;

  @IsInt({ message: 'version debe ser un número entero.' })
  @Min(0, { message: 'version debe ser mayor o igual que cero.' })
  version!: number;
}

/**
 * Adaptador HTTP de entrada para la publicación de estados de órdenes.
 * Valida la forma del request y delega la regla de negocio en el caso de uso;
 * no conoce Kafka ni ningún detalle del mecanismo de publicación.
 */
@Controller('orders')
export class OrderStatusPublicationController {
  constructor(private readonly publishOrderStatus: PublishOrderStatus) {}

  @Post('status-events')
  @HttpCode(HttpStatus.CREATED)
  async publish(
    @Body() body: PublishOrderStatusRequest,
  ): Promise<OrderStatusEvent> {
    const request = this.validateRequest(body);
    const command = PublishOrderStatusCommand.fromRequest(request);
    const event = command.toDomainEvent();

    await this.publishOrderStatus.execute(command);

    return event;
  }

  private validateRequest(
    body: PublishOrderStatusRequest,
  ): PublishOrderStatusRequest {
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      throw this.invalidRequest([
        'El cuerpo de la solicitud debe ser un objeto JSON.',
      ]);
    }

    const dto = plainToInstance(PublishOrderStatusHttpDto, body);
    const errors = validateSync(dto, {
      forbidNonWhitelisted: false,
      skipMissingProperties: false,
      whitelist: true,
    });

    if (errors.length > 0) {
      const details = errors.flatMap((error) =>
        Object.values(error.constraints ?? {}),
      );
      throw this.invalidRequest(
        details.length > 0
          ? details
          : ['La solicitud no cumple el contrato de publicación.'],
      );
    }

    return {
      orderId: dto.orderId.trim(),
      eventId: dto.eventId.trim(),
      status: dto.status.trim(),
      version: dto.version,
    };
  }

  private invalidRequest(details: string[]): BadRequestException {
    return new BadRequestException({
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      message: 'La solicitud de publicación de estado no es válida.',
      details,
    });
  }
}

export default OrderStatusPublicationController;