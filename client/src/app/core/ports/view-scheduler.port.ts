import { InjectionToken } from '@angular/core';

export type ViewScheduledTask = () => void;

/**
 * Abstrae la planificación de una actualización visual. El buffer decide
 * cuándo coalescer; el adaptador decide si usa requestAnimationFrame,
 * una cola de microtareas o un scheduler de pruebas.
 */
export interface ViewSchedulerPort {
  schedule(task: ViewScheduledTask): void;
}

export type ViewScheduler = ViewSchedulerPort;
export type ViewUpdateScheduler = ViewSchedulerPort;

export const VIEW_SCHEDULER_PORT =
  new InjectionToken<ViewSchedulerPort>('VIEW_SCHEDULER_PORT');

export const VIEW_SCHEDULER = VIEW_SCHEDULER_PORT;
export const VIEW_UPDATE_SCHEDULER = VIEW_SCHEDULER_PORT;