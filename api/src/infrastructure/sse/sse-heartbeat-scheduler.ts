/**
 * Puerto de salida para programar heartbeats de conexiones SSE.
 *
 * La capa de aplicación no debe conocer setInterval ni los timers de Node:
 * solo necesita un contrato que programe una señal periódica y devuelva un
 * handle capaz de cancelarla cuando el cliente cierra la conexión. Mantener
 * esta abstracción permite probar el feed con un scheduler en memoria.
 */
export interface SseHeartbeatRequest {
  /** Intervalo entre señales, en milisegundos. Debe ser finito y mayor que cero. */
  readonly intervalMs: number;
  /** Acción que emite el heartbeat hacia la respuesta SSE abierta. */
  readonly onHeartbeat: () => void;
  /** Manejador opcional para errores del callback sin detener el timer. */
  readonly onHeartbeatError?: (error: unknown) => void;
  /** Ejecuta la primera señal de inmediato, antes del primer intervalo. */
  readonly runImmediately?: boolean;
  /** Etiqueta diagnóstica opcional; no altera el comportamiento. */
  readonly label?: string;
}

/**
 * Handle devuelto por el scheduler. La cancelación es idempotente: cuando el
 * consumidor SSE cierra el stream, llamar cancel varias veces no debe fallar
 * ni dejar timers activos.
 */
export interface SseHeartbeatHandle {
  readonly id: string;
  readonly intervalMs: number;
  readonly label: string | undefined;
  readonly active: boolean;
  readonly executions: number;
  cancel(): void;
}

/**
 * Puerto que programa y administra heartbeats. Cada conexión SSE debe tener
 * su propio handle para que el cierre de un cliente no cancele heartbeats de
 * otros clientes conectados al mismo feed.
 */
export interface SseHeartbeatScheduler {
  schedule(request: SseHeartbeatRequest): SseHeartbeatHandle;
  cancelAll(): void;
  readonly activeCount: number;
}

export type SseHeartbeatSchedulerPort = SseHeartbeatScheduler;
export type ISseHeartbeatScheduler = SseHeartbeatScheduler;

export const SSE_HEARTBEAT_SCHEDULER = Symbol('SseHeartbeatScheduler');
export const SSE_HEARTBEAT_SCHEDULER_PORT = SSE_HEARTBEAT_SCHEDULER;