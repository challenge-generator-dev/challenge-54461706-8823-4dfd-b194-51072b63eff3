import type { OrderStatusConsumptionError } from '../errors/order-status-consumption.error';

/**
 * Contexto opcional que ayuda a diagnosticar un fallo sin acoplar el dominio
 * a las estructuras internas del cliente Kafka.
 */
export interface OrderStatusEventErrorContext {
  readonly topic?: string;
  readonly partition?: number;
  readonly offset?: string;
  readonly key?: string;
  readonly operation?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export type OrderStatusEventErrorReporterResult = void | Promise<void>;

/**
 * Puerto de salida para reportar fallos de consumo. El adaptador puede
 * registrar el error, enviarlo a una plataforma de observabilidad o persistirlo,
 * pero debe completar su trabajo antes de resolver la promesa.
 *
 * El consumidor utiliza esta confirmación para decidir si puede avanzar el
 * offset. Por eso, una promesa rechazada representa un reporte no confirmado.
 */
export interface OrderStatusEventErrorReporter {
  report(
    error: OrderStatusConsumptionError,
    context?: OrderStatusEventErrorContext,
  ): OrderStatusEventErrorReporterResult;
}

export interface OrderStatusEventErrorReporterPort extends OrderStatusEventErrorReporter {}

export type IOrderStatusEventErrorReporter = OrderStatusEventErrorReporter;
export type OrderStatusErrorReporter = OrderStatusEventErrorReporter;

export const ORDER_STATUS_EVENT_ERROR_REPORTER = Symbol('OrderStatusEventErrorReporter');
export const ORDER_STATUS_EVENT_ERROR_REPORTER_PORT = ORDER_STATUS_EVENT_ERROR_REPORTER;
export const ORDER_STATUS_CONSUMPTION_ERROR_REPORTER = ORDER_STATUS_EVENT_ERROR_REPORTER;