import { Injectable, OnModuleDestroy } from '@nestjs/common';
import {
  SseHeartbeatHandle,
  SseHeartbeatRequest,
  SseHeartbeatScheduler,
} from './sse-heartbeat-scheduler';

/**
 * Error de configuración para intervalos o callbacks inválidos. Se lanza al
 * programar, no en un timer, para que el adaptador SSE reciba un fallo
 * sincrónico y pueda cerrar la respuesta antes de dejar recursos colgados.
 */
export class SseHeartbeatConfigurationError extends RangeError {
  constructor(message: string) {
    super(message);
    this.name = 'SseHeartbeatConfigurationError';
  }
}

interface ActiveHeartbeat {
  readonly handle: IntervalSseHeartbeatHandle;
  readonly timer: NodeJS.Timeout;
}

class IntervalSseHeartbeatHandle implements SseHeartbeatHandle {
  private activeFlag = true;
  private executionCount = 0;

  constructor(
    readonly id: string,
    readonly intervalMs: number,
    readonly label: string | undefined,
    private readonly onCancel: (handle: IntervalSseHeartbeatHandle) => void,
  ) {}

  get active(): boolean {
    return this.activeFlag;
  }

  get executions(): number {
    return this.executionCount;
  }

  registerExecution(): void {
    this.executionCount += 1;
  }

  deactivate(): void {
    this.activeFlag = false;
  }

  cancel(): void {
    if (!this.activeFlag) {
      return;
    }
    this.activeFlag = false;
    this.onCancel(this);
  }
}

/**
 * Adaptador de infraestructura basado en setInterval. Cada heartbeat queda
 * registrado en un mapa para poder cancelarlo de forma individual al cerrar
 * una conexión SSE y de forma masiva durante el apagado del módulo.
 *
 * Los errores del callback se aíslan del timer: un fallo al escribir sobre una
 * respuesta no debe convertirse en una excepción no controlada ni detener los
 * heartbeats de otras conexiones.
 */
@Injectable()
export class IntervalSseHeartbeatScheduler
  implements SseHeartbeatScheduler, OnModuleDestroy
{
  private readonly activeHeartbeats = new Map<string, ActiveHeartbeat>();
  private sequence = 0;
  private failureCount = 0;
  private lastFailure: unknown;

  get activeCount(): number {
    return this.activeHeartbeats.size;
  }

  get failures(): number {
    return this.failureCount;
  }

  get lastError(): unknown {
    return this.lastFailure;
  }

  schedule(request: SseHeartbeatRequest): SseHeartbeatHandle {
    const intervalMs = this.normalizeInterval(request.intervalMs);
    const onHeartbeat = this.normalizeCallback(request.onHeartbeat);
    const onError = request.onHeartbeatError;
    const label =
      typeof request.label === 'string' && request.label.trim().length > 0
        ? request.label.trim()
        : undefined;

    const id = `sse-heartbeat-${++this.sequence}`;
    const handle = new IntervalSseHeartbeatHandle(
      id,
      intervalMs,
      label,
      (cancelled) => this.release(cancelled.id),
    );

    const timer = setInterval(() => {
      if (!handle.active) {
        return;
      }
      handle.registerExecution();
      this.invokeSafely(onHeartbeat, onError, handle);
    }, intervalMs);

    // El heartbeat no debe mantener vivo el proceso cuando el servidor HTTP
    // ya cerró; el socket SSE es el recurso que realmente sostiene la espera.
    if (typeof timer.unref === 'function') {
      timer.unref();
    }

    this.activeHeartbeats.set(id, { handle, timer });

    if (request.runImmediately === true && handle.active) {
      handle.registerExecution();
      this.invokeSafely(onHeartbeat, onError, handle);
    }

    return handle;
  }

  cancelAll(): void {
    for (const { handle, timer } of this.activeHeartbeats.values()) {
      clearInterval(timer);
      handle.deactivate();
    }
    this.activeHeartbeats.clear();
  }

  onModuleDestroy(): void {
    this.cancelAll();
  }

  private release(id: string): void {
    const active = this.activeHeartbeats.get(id);
    if (!active) {
      return;
    }
    clearInterval(active.timer);
    active.handle.deactivate();
    this.activeHeartbeats.delete(id);
  }

  private invokeSafely(
    onHeartbeat: () => void,
    onError: ((error: unknown) => void) | undefined,
    handle: IntervalSseHeartbeatHandle,
  ): void {
    try {
      onHeartbeat();
    } catch (error) {
      this.failureCount += 1;
      this.lastFailure = error;
      if (typeof onError !== 'function') {
        return;
      }
      try {
        onError(error);
      } catch {
        // Un manejador de errores defectuoso no debe detener el heartbeat ni
        // convertirse en una excepción no controlada dentro del timer.
      }
    }
  }

  private normalizeInterval(intervalMs: number): number {
    if (
      typeof intervalMs !== 'number' ||
      !Number.isFinite(intervalMs) ||
      intervalMs <= 0
    ) {
      throw new SseHeartbeatConfigurationError(
        'El intervalo de heartbeat debe ser un número finito mayor que cero.',
      );
    }
    return Math.max(1, Math.floor(intervalMs));
  }

  private normalizeCallback(onHeartbeat: () => void): () => void {
    if (typeof onHeartbeat !== 'function') {
      throw new SseHeartbeatConfigurationError(
        'El heartbeat requiere un callback ejecutable para emitir la señal.',
      );
    }
    return onHeartbeat;
  }
}