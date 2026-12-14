import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  type Signal,
} from '@angular/core';
import type { OrderStatus } from '../../core/models/order-status-event';
import type {
  OrderStatusViewState,
  RealtimeConnectionState,
} from '../../core/models/order-status-view-state';
import {
  ORDER_STATUS_VIEW_PORT,
  type OrderStatusViewPort,
} from '../../core/ports/order-status-view.port';

/** Fila de presentación derivada del último evento conocido de una orden. */
export interface OrderStatusRow {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;
}

const CONNECTION_LABELS: Readonly<Record<RealtimeConnectionState, string>> = {
  idle: 'Sin iniciar',
  connecting: 'Conectando',
  connected: 'Conectado',
  disconnected: 'Desconectado',
  error: 'Error de conexión',
};

@Component({
  selector: 'app-order-status-dashboard',
  standalone: true,
  templateUrl: undefined,
  template: `
    <section class="dashboard" aria-labelledby="order-status-title">
      <header class="dashboard__header">
        <div>
          <p class="eyebrow">Operación en tiempo real</p>
          <h2 id="order-status-title">Estados de las órdenes</h2>
        </div>

        <p
          class="connection"
          [attr.data-connection]="connection()"
          role="status"
          aria-live="polite"
        >
          <span class="connection__indicator" aria-hidden="true"></span>
          <span>Estado de conexión:</span>
          <strong>{{ connectionLabel() }}</strong>
        </p>
      </header>

      <p class="connection__description">{{ connectionDescription() }}</p>

      @if (isConnectionDegraded()) {
        <div class="connection-warning" role="alert">
          <strong>No hay conexión en tiempo real.</strong>
          @if (rows().length > 0) {
            <span>Se conservan visibles los últimos estados conocidos.</span>
          } @else {
            <span>Todavía no se han recibido estados de órdenes.</span>
          }
          @if (state().error; as connectionError) {
            <span class="connection-warning__detail">{{ connectionError }}</span>
          }
        </div>
      }

      @if (rows().length === 0) {
        <div class="empty-state" role="status">
          <h3>No hay órdenes para mostrar</h3>
          <p>
            Cuando el canal reciba un evento, la orden y su estado aparecerán
            automáticamente en esta sección.
          </p>
        </div>
      } @else {
        <div class="table-container">
          <table>
            <caption>
              Último estado conocido por orden, actualizado sin recargar la página
            </caption>
            <thead>
              <tr>
                <th scope="col">Orden</th>
                <th scope="col">Estado</th>
                <th scope="col">Versión</th>
                <th scope="col">Última actualización</th>
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track trackByOrderId($index, row)) {
                <tr [attr.data-order-id]="row.orderId">
                  <th scope="row">{{ row.orderId }}</th>
                  <td>
                    <span
                      class="order-status"
                      [attr.data-status]="row.status"
                    >
                      {{ row.status }}
                    </span>
                  </td>
                  <td>{{ row.version }}</td>
                  <td>
                    <time [attr.datetime]="row.occurredAt">
                      {{ row.occurredAt }}
                    </time>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
  styles: `
    :host {
      display: block;
      color: #172033;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .dashboard {
      display: grid;
      gap: 1rem;
      padding: clamp(1rem, 3vw, 2rem);
    }

    .dashboard__header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .eyebrow {
      margin: 0 0 0.25rem;
      color: #475569;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    h2,
    h3,
    p {
      margin-top: 0;
    }

    h2 {
      margin-bottom: 0;
    }

    .connection {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem;
      margin: 0;
      padding: 0.55rem 0.8rem;
      border: 1px solid #cbd5e1;
      border-radius: 999px;
      background: #f8fafc;
    }

    .connection__indicator {
      width: 0.65rem;
      height: 0.65rem;
      border-radius: 50%;
      background: #64748b;
    }

    .connection[data-connection="connected"] .connection__indicator {
      background: #15803d;
    }

    .connection[data-connection="connecting"] .connection__indicator {
      background: #a16207;
    }

    .connection[data-connection="error"] .connection__indicator,
    .connection[data-connection="disconnected"] .connection__indicator {
      background: #b91c1c;
    }

    .connection__description {
      margin-bottom: 0;
      color: #475569;
    }

    .connection-warning {
      display: grid;
      gap: 0.3rem;
      padding: 0.9rem 1rem;
      border-left: 4px solid #b45309;
      border-radius: 0.35rem;
      background: #fffbeb;
      color: #78350f;
    }

    .connection-warning__detail {
      overflow-wrap: anywhere;
      font-size: 0.9rem;
    }

    .empty-state {
      padding: 2rem 1rem;
      border: 1px dashed #94a3b8;
      border-radius: 0.5rem;
      text-align: center;
      background: #f8fafc;
    }

    .empty-state h3 {
      margin-bottom: 0.5rem;
    }

    .empty-state p {
      margin-bottom: 0;
      color: #475569;
    }

    .table-container {
      overflow-x: auto;
      border: 1px solid #dbe2ea;
      border-radius: 0.5rem;
    }

    table {
      width: 100%;
      min-width: 42rem;
      border-collapse: collapse;
      text-align: left;
    }

    caption {
      padding: 0.75rem 1rem;
      color: #475569;
      text-align: left;
      background: #f8fafc;
    }

    th,
    td {
      padding: 0.8rem 1rem;
      border-top: 1px solid #e2e8f0;
      vertical-align: middle;
    }

    thead th {
      border-top: 0;
      font-size: 0.85rem;
      color: #334155;
      background: #f1f5f9;
    }

    tbody th {
      overflow-wrap: anywhere;
    }

    .order-status {
      display: inline-block;
      padding: 0.25rem 0.55rem;
      border: 1px solid #94a3b8;
      border-radius: 0.3rem;
      font-weight: 700;
      overflow-wrap: anywhere;
      background: #ffffff;
    }

    time {
      font-variant-numeric: tabular-nums;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderStatusDashboardComponent implements OnInit, OnDestroy {
  readonly orderStatusView: OrderStatusViewPort = inject(
    ORDER_STATUS_VIEW_PORT,
  );

  readonly state: Signal<OrderStatusViewState> = this.orderStatusView.state;
  readonly viewState: Signal<OrderStatusViewState> = this.state;

  readonly rows = computed<readonly OrderStatusRow[]>(() =>
    Object.values(this.state().orders)
      .map((event) => ({
        eventId: event.eventId,
        orderId: event.orderId,
        status: event.status,
        version: event.version,
        occurredAt: event.occurredAt,
      }))
      .sort((left, right) => left.orderId.localeCompare(right.orderId)),
  );

  readonly connection = computed(() => this.state().connection);

  readonly connectionLabel = computed(
    () => CONNECTION_LABELS[this.connection()],
  );

  readonly isConnectionDegraded = computed(() => {
    const connection = this.connection();
    return connection === 'disconnected' || connection === 'error';
  });

  readonly connectionDescription = computed(() => {
    switch (this.connection()) {
      case 'connected':
        return 'El tablero está recibiendo actualizaciones en tiempo real.';
      case 'connecting':
        return 'Se está estableciendo la conexión con el canal de eventos.';
      case 'error':
        return 'La conexión se interrumpió; los datos recibidos no se descartan.';
      case 'disconnected':
        return 'El canal está desconectado; se muestran los últimos datos disponibles.';
      case 'idle':
        return 'La suscripción se iniciará cuando el tablero esté activo.';
    }
  });

  ngOnInit(): void {
    this.orderStatusView.connect();
  }

  ngOnDestroy(): void {
    this.orderStatusView.disconnect();
  }

  trackByOrderId(_index: number, row: OrderStatusRow): string {
    return row.orderId;
  }
}