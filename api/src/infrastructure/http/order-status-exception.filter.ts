import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { OrderStatusConsumptionError } from '../../domain/errors/order-status-consumption.error';
import { OrderStatusPublishError } from '../../domain/errors/order-status-publish.error';
import { OrderStatusValidationError } from '../../domain/errors/order-status-validation.error';

interface ResolvedError {
  statusCode: number;
  error: string;
  message: string | string[];
  code?: string;
  details?: unknown;
}

interface ApiErrorResponse {
  statusCode: number;
  error: string;
  message: string | string[];
  code?: string;
  details?: unknown;
  timestamp: string;
  path: string;
}

/**
 * Traduce los errores del dominio a respuestas HTTP estables. Los fallos de
 * publicación y consumo no exponen mensajes internos del broker ni del cliente.
 */
@Catch()
@Injectable()
export class OrderStatusExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(OrderStatusExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request | undefined>();

    if (response.headersSent) {
      return;
    }

    const resolved = this.resolve(exception);
    const path = request?.originalUrl ?? request?.url ?? '';

    if (resolved.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      const method = request?.method ?? 'HTTP';
      const message = Array.isArray(resolved.message)
        ? resolved.message.join(' | ')
        : resolved.message;
      const detail =
        exception instanceof Error
          ? exception.stack ?? exception.message
          : String(exception);
      this.logger.error(
        `${method} ${path || '/'} -> ${resolved.statusCode}: ${message}`,
        detail,
      );
    }

    const payload: ApiErrorResponse = {
      statusCode: resolved.statusCode,
      error: resolved.error,
      message: resolved.message,
      timestamp: new Date().toISOString(),
      path,
    };

    if (resolved.code !== undefined) {
      payload.code = resolved.code;
    }
    if (resolved.details !== undefined) {
      payload.details = resolved.details;
    }

    response.status(resolved.statusCode).json(payload);
  }

  private resolve(exception: unknown): ResolvedError {
    if (exception instanceof HttpException) {
      return this.fromHttpException(exception);
    }

    if (exception instanceof OrderStatusValidationError) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message:
          exception.message ||
          'El evento de estado de la orden no cumple las reglas de validación.',
        code:
          this.readStringProperty(exception, 'code') ??
          'ORDER_STATUS_VALIDATION_ERROR',
        details: this.readDetails(exception),
      };
    }

    if (exception instanceof OrderStatusPublishError) {
      return {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        error: 'Service Unavailable',
        message:
          'No fue posible publicar el evento de estado de la orden. Intenta nuevamente.',
        code:
          this.readStringProperty(exception, 'code') ??
          'ORDER_STATUS_PUBLISH_ERROR',
      };
    }

    if (exception instanceof OrderStatusConsumptionError) {
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        error: 'Internal Server Error',
        message: 'No fue posible procesar el evento de estado de la orden.',
        code:
          this.readStringProperty(exception, 'code') ??
          'ORDER_STATUS_CONSUMPTION_ERROR',
      };
    }

    if (
      exception instanceof SyntaxError ||
      exception instanceof RangeError ||
      exception instanceof TypeError
    ) {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: 'La solicitud no tiene un formato válido.',
      };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: 'Ocurrió un error interno al procesar la solicitud.',
    };
  }

  private fromHttpException(exception: HttpException): ResolvedError {
    const statusCode = exception.getStatus();
    const raw = exception.getResponse();
    let message: string | string[] = exception.message;
    let error = this.reasonPhrase(statusCode);
    let code: string | undefined;
    let details: unknown;

    if (typeof raw === 'string') {
      message = raw;
    } else if (this.isRecord(raw)) {
      const rawMessage = raw.message;
      if (
        typeof rawMessage === 'string' ||
        this.isStringArray(rawMessage)
      ) {
        message = rawMessage;
      }
      if (typeof raw.error === 'string' && raw.error.trim().length > 0) {
        error = raw.error;
      }
      if (typeof raw.code === 'string' && raw.code.trim().length > 0) {
        code = raw.code;
      }
      if (raw.details !== undefined) {
        details = raw.details;
      } else if (raw.errors !== undefined) {
        details = raw.errors;
      }
    }

    return { statusCode, error, message, code, details };
  }

  private readStringProperty(
    source: object,
    property: string,
  ): string | undefined {
    const value = (source as Record<string, unknown>)[property];
    return typeof value === 'string' && value.trim().length > 0
      ? value
      : undefined;
  }

  private readDetails(source: object): unknown {
    const record = source as Record<string, unknown>;
    for (const property of ['details', 'errors', 'context']) {
      if (record[property] !== undefined) {
        return record[property];
      }
    }
    return undefined;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private isStringArray(value: unknown): value is string[] {
    return (
      Array.isArray(value) && value.every((item) => typeof item === 'string')
    );
  }

  private reasonPhrase(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'Bad Request';
      case HttpStatus.UNAUTHORIZED:
        return 'Unauthorized';
      case HttpStatus.FORBIDDEN:
        return 'Forbidden';
      case HttpStatus.NOT_FOUND:
        return 'Not Found';
      case HttpStatus.CONFLICT:
        return 'Conflict';
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return 'Unprocessable Entity';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'Too Many Requests';
      case HttpStatus.BAD_GATEWAY:
        return 'Bad Gateway';
      case HttpStatus.SERVICE_UNAVAILABLE:
        return 'Service Unavailable';
      case HttpStatus.GATEWAY_TIMEOUT:
        return 'Gateway Timeout';
      default:
        return statusCode >= HttpStatus.INTERNAL_SERVER_ERROR
          ? 'Internal Server Error'
          : 'Request Error';
    }
  }
}

export default OrderStatusExceptionFilter;