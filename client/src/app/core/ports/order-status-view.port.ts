import { InjectionToken, type Signal } from '@angular/core';
import type { OrderStatusViewState } from '../models/order-status-view-state';

/**
 * Puerto que consume la presentación. La señal permite lecturas reactivas y
 * connect/disconnect delimitan la suscripción sin exponer el store concreto
 * ni el adaptador de navegador.
 */
export interface OrderStatusViewPort {
  readonly state: Signal<OrderStatusViewState>;
  connect(): void;
  disconnect(): void;
}

export type OrderStatusView = OrderStatusViewPort;
export type OrderDashboardViewPort = OrderStatusViewPort;

export const ORDER_STATUS_VIEW_PORT =
  new InjectionToken<OrderStatusViewPort>('ORDER_STATUS_VIEW_PORT');

export const ORDER_STATUS_VIEW = ORDER_STATUS_VIEW_PORT;
export const ORDER_DASHBOARD_VIEW_PORT = ORDER_STATUS_VIEW_PORT;