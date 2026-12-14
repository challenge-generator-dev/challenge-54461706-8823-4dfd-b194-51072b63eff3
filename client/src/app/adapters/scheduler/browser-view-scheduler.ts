import { Injectable } from '@angular/core';
import type {
  ViewScheduledTask,
  ViewScheduler,
} from '../../core/ports/view-scheduler.port';

/**
 * Planifica actualizaciones visuales en el navegador sin bloquear el hilo
 * principal. Todas las tareas pendientes se ejecutan en el mismo frame y una
 * misma referencia de tarea no se encola dos veces.
 */
@Injectable({ providedIn: 'root' })
export class BrowserViewScheduler implements ViewScheduler {
  private static readonly FALLBACK_DELAY_MS = 16;

  private readonly pendingTasks = new Set<ViewScheduledTask>();
  private animationFrameId: number | null = null;
  private fallbackTimerId: ReturnType<typeof setTimeout> | null = null;
  private frameGeneration = 0;
  private destroyed = false;

  schedule(task: ViewScheduledTask): void {
    if (this.destroyed || typeof task !== 'function') {
      return;
    }

    const alreadyPending = this.pendingTasks.has(task);
    this.pendingTasks.add(task);

    if (alreadyPending || this.hasPendingFrame()) {
      return;
    }

    this.requestNextFrame();
  }

  /**
   * Descarta las tareas pendientes e invalida cualquier callback que el
   * navegador ya hubiera encolado. El scheduler puede reutilizarse después.
   */
  cancel(): void {
    this.frameGeneration += 1;
    this.pendingTasks.clear();
    this.cancelPendingFrame();
  }

  private hasPendingFrame(): boolean {
    return this.animationFrameId !== null || this.fallbackTimerId !== null;
  }

  private requestNextFrame(): void {
    const generation = this.frameGeneration;
    const callback = (): void => this.runFrame(generation);
    const requestFrame = globalThis.requestAnimationFrame;

    if (typeof requestFrame === 'function') {
      try {
        this.animationFrameId = requestFrame.call(globalThis, callback);
        return;
      } catch {
        this.animationFrameId = null;
      }
    }

    this.fallbackTimerId = setTimeout(
      callback,
      BrowserViewScheduler.FALLBACK_DELAY_MS,
    );
  }

  private runFrame(generation: number): void {
    if (generation !== this.frameGeneration || this.destroyed) {
      return;
    }

    // Invalida callbacks duplicados del mismo frame antes de ejecutar tareas.
    this.frameGeneration += 1;
    this.animationFrameId = null;
    this.fallbackTimerId = null;

    const tasks = Array.from(this.pendingTasks);
    this.pendingTasks.clear();

    const failures: unknown[] = [];

    for (const task of tasks) {
      if (this.destroyed) {
        break;
      }

      try {
        task();
      } catch (error) {
        failures.push(error);
      }
    }

    if (failures.length === 1) {
      throw failures[0];
    }

    if (failures.length > 1) {
      throw new AggregateError(
        failures,
        'Fallaron varias tareas planificadas para actualizar la vista.',
      );
    }
  }

  private cancelPendingFrame(): void {
    const animationFrameId = this.animationFrameId;
    this.animationFrameId = null;

    if (animationFrameId !== null) {
      const cancelFrame = globalThis.cancelAnimationFrame;

      if (typeof cancelFrame === 'function') {
        cancelFrame.call(globalThis, animationFrameId);
      }
    }

    if (this.fallbackTimerId !== null) {
      clearTimeout(this.fallbackTimerId);
      this.fallbackTimerId = null;
    }
  }
}