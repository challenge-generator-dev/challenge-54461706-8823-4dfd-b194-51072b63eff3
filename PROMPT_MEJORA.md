# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/application/publish-order-status.ts` — La pieza p1 (fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/order-status-batch-projector.ts` — La pieza p9 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/app/core/order-status-change-buffer.ts` — La pieza p10 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | Apache Kafka |
| `client` | `client/` | chapter, support | client | Angular | Angular |
| `infra-local` | (raiz) | support | infra | Compose local | Apache Kafka |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
3. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `POST /orders/status-events`
  - `GET /orders/status-events/stream`
  - `GET /health`
- `client` expone http (api: http://localhost:3000):
  - `POST /orders/status-events`
  - `GET /orders/status-events/stream`
  - `GET /health`

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.onEvent`: Se invoca `onEvent` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.onConnectionChange`: Se invoca `onConnectionChange` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.onError`: Se invoca `onError` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.onOpen`: Se invoca `onOpen` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.complete`: Se invoca `complete` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2

### Brecha de conocimiento
Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c2-2)

### Misión / candidato
Mostrar en vivo el estado de las ordenes

### Reto
- Tema: Consumo de eventos en tiempo real con Kafka
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de un sistema de eventos en tiempo real con Kafka
- Tiempo estimado: 10 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración del entorno y publicación de eventos — objetivo: Configurar el entorno de desarrollo y publicar eventos en un topic Kafka. — entregable (NO resolver): Entorno de desarrollo configurado y lógica para publicar eventos en Kafka.
- Fase 3: Optimización y escalabilidad — objetivo: Optimizar la implementación para mejorar la escalabilidad y el rendimiento. — entregable (NO resolver): Optimizaciones integradas al flujo: compactación de eventos por lote antes de difundirlos y agrupación de notificaciones de estado antes de actualizar la vista, ambas cubiertas con pruebas deterministas.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1",
    "express": "5.3.0",
    "kafkajs": "2.2.4",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/domain/models/order-status-event.ts ===
export type OrderStatus = string;

export interface OrderStatusEventProps {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
  occurredAt: string;
}

export interface OrderStatusEventInput {
  eventId: string;
  orderId: string;
  status: OrderStatus;
  version: number;
  occurredAt?: string | Date;
}

function requireText(value: string, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`El campo ${field} del evento es obligatorio.`);
  }
  return value.trim();
}

function normalizeOccurredAt(value?: string | Date): string {
  const date = value === undefined ? new Date() : value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) {
    throw new RangeError('occurredAt debe ser una fecha válida.');
  }
  return date.toISOString();
}

/**
 * Evento de dominio inmutable que representa un cambio de estado de una orden.
 * La fecha se normaliza a ISO-8601 UTC para que todos los adaptadores compartan
 * exactamente el mismo contrato de serialización.
 */
export class OrderStatusEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;

  constructor(input: OrderStatusEventInput);
  constructor(
    eventId: string,
    orderId: string,
    status: OrderStatus,
    version: number,
    occurredAt?: string | Date,
  );
  constructor(
    inputOrEventId: OrderStatusEventInput | string,
    orderId?: string,
    status?: OrderStatus,
    version?: number,
    occurredAt?: string | Date,
  ) {
    const input: OrderStatusEventInput =
      typeof inputOrEventId === 'string'
        ? {
            eventId: inputOrEventId,
            orderId: orderId as string,
            status: status as OrderStatus,
            version: version as number,
            occurredAt,
          }
        : inputOrEventId;

    if (!Number.isInteger(input.version) || input.version < 0) {
      throw new RangeError('version debe ser un entero mayor o igual que cero.');
    }

    this.eventId = requireText(input.eventId, 'eventId');
    this.orderId = requireText(input.orderId, 'orderId');
    this.status = requireText(input.status, 'status');
    this.version = input.version;
    this.occurredAt = normalizeOccurredAt(input.occurredAt);
    Object.freeze(this);
  }

  static create(input: OrderStatusEventInput): OrderStatusEvent {
    return new OrderStatusEvent(input);
  }

  static from(input: OrderStatusEventInput): OrderStatusEvent {
    return new OrderStatusEvent(input);
  }

  toPrimitives(): OrderStatusEventProps {
    return {
      eventId: this.eventId,
      orderId: this.orderId,
      status: this.status,
      version: this.version,
      occurredAt: this.occurredAt,
    };
  }

  toJSON(): OrderStatusEventProps {
    return this.toPrimitives();
  }

  equals(other: OrderStatusEvent): boolean {
    return (
      other instanceof OrderStatusEvent &&
      this.eventId === other.eventId &&
      this.orderId === other.orderId &&
      this.status === other.status &&
      this.version === other.version &&
      this.occurredAt === other.occurredAt
    );
  }
}

export type OrderStatusEventSnapshot = OrderStatusEventProps;

// === ARCHIVO: api/src/domain/models/publish-order-status-command.ts ===
import { OrderStatus, OrderStatusEvent } from './order-status-event';

export interface PublishOrderStatusRequest {
  orderId: string;
  eventId: string;
  status: OrderStatus;
  version: number;
}

export type PublishOrderStatusCommandProps = PublishOrderStatusRequest;

function requiredText(value: string, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new TypeError(`El comando requiere ${field}.`);
  }
  return value.trim();
}

/**
 * Comando de aplicación que transporta la intención de publicar un estado.
 * No contiene occurredAt: el instante de ocurrencia se asigna al crear el
 * evento, manteniendo la entrada HTTP separada del hecho ya ocurrido.
 */
export class PublishOrderStatusCommand {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: OrderStatus;
  readonly version: number;

  constructor(input: PublishOrderStatusCommandProps);
  constructor(orderId: string, eventId: string, status: OrderStatus, version: number);
  constructor(
    inputOrOrderId: PublishOrderStatusCommandProps | string,
    eventId?: string,
    status?: OrderStatus,
    version?: number,
  ) {
    const input: PublishOrderStatusCommandProps =
      typeof inputOrOrderId === 'string'
        ? {
            orderId: inputOrOrderId,
            eventId: eventId as string,
            status: status as OrderStatus,
            version: version as number,
          }
        : inputOrOrderId;

    if (!Number.isInteger(input.version) || input.version < 0) {
      throw new RangeError('version debe ser un entero mayor o igual que cero.');
    }

    this.orderId = requiredText(input.orderId, 'orderId');
    this.eventId = requiredText(input.eventId, 'eventId');
    this.status = requiredText(input.status, 'status');
    this.version = input.version;
    Object.freeze(this);
  }

  static create(input: PublishOrderStatusCommandProps): PublishOrderStatusCommand {
    return new PublishOrderStatusCommand(input);
  }

  static fromRequest(request: PublishOrderStatusRequest): PublishOrderStatusCommand {
    return new PublishOrderStatusCommand(request);
  }

  toEvent(occurredAt: string | Date = new Date()): OrderStatusEvent {
    return new OrderStatusEvent({
      eventId: this.eventId,
      orderId: this.orderId,
      status: this.status,
      version: this.version,
      occurredAt,
    });
  }

  toDomainEvent(occurredAt: string | Date = new Date()): OrderStatusEvent {
    return this.toEvent(occurredAt);
  }

  toPrimitives(): PublishOrderStatusRequest {
    return {
      orderId: this.orderId,
      eventId: this.eventId,
      status: this.status,
      version: this.version,
    };
  }
}

// === ARCHIVO: api/src/domain/models/order-status-event-batch.ts ===
import {
  OrderStatusEvent,
  OrderStatusEventInput,
  OrderStatusEventProps,
} from './order-status-event';

/**
 * Colección inmutable de eventos consumidos. La compactación conserva el
 * último evento de cada orden sin alterar el lote recibido y respeta la
 * posición en la que cada orden apareció por primera vez.
 */
export class OrderStatusEventBatch {
  private readonly items: readonly OrderStatusEvent[];

  constructor(events: Iterable<OrderStatusEvent | OrderStatusEventInput> = []) {
    const materialized: OrderStatusEvent[] = [];
    for (const event of events) {
      materialized.push(
        event instanceof OrderStatusEvent ? event : new OrderStatusEvent(event),
      );
    }
    this.items = Object.freeze(materialized);
    Object.freeze(this);
  }

  static empty(): OrderStatusEventBatch {
    return new OrderStatusEventBatch();
  }

  static from(
    events: Iterable<OrderStatusEvent | OrderStatusEventInput> | OrderStatusEventBatch,
  ): OrderStatusEventBatch {
    return events instanceof OrderStatusEventBatch
      ? new OrderStatusEventBatch(events.items)
      : new OrderStatusEventBatch(events);
  }

  get events(): readonly OrderStatusEvent[] {
    return this.items;
  }

  get size(): number {
    return this.items.length;
  }

  get length(): number {
    return this.items.length;
  }

  get isEmpty(): boolean {
    return this.items.length === 0;
  }

  at(index: number): OrderStatusEvent | undefined {
    return this.items[index];
  }

  toArray(): readonly OrderStatusEvent[] {
    return this.items;
  }

  groupByOrderId(): ReadonlyMap<string, readonly OrderStatusEvent[]> {
    const grouped = new Map<string, OrderStatusEvent[]>();
    for (const event of this.items) {
      const current = grouped.get(event.orderId);
      if (current) {
        current.push(event);
      } else {
        grouped.set(event.orderId, [event]);
      }
    }
    for (const [orderId, events] of grouped) {
      grouped.set(orderId, Object.freeze([...events]));
    }
    return grouped;
  }

  compact(): OrderStatusEvent[] {
    const latestByOrder = new Map<string, OrderStatusEvent>();
    for (const event of this.items) {
      latestByOrder.set(event.orderId, event);
    }
    return Array.from(latestByOrder.values());
  }

  compactByOrderId(): OrderStatusEvent[] {
    return this.compact();
  }

  toLatestByOrder(): OrderStatusEvent[] {
    return this.compact();
  }

  compacted(): OrderStatusEventBatch {
    return new OrderStatusEventBatch(this.compact());
  }

  toJSON(): OrderStatusEventProps[] {
    return this.items.map((event) => event.toPrimitives());
  }

  [Symbol.iterator](): Iterator<OrderStatusEvent> {
    return this.items[Symbol.iterator]();
  }
}

// === ARCHIVO: api/src/domain/models/order-status-observer.ts ===
import { OrderStatusEvent } from './order-status-event';

export type OrderStatusEventObserverResult = void | Promise<void>;

/**
 * Contrato de observador del dominio. Los productores de notificaciones no
 * conocen SSE, HTTP ni ningún detalle de transporte; solo invocan update y
 * respetan la finalización de la promesa cuando el observador es asíncrono.
 */
export interface OrderStatusEventObserver {
  update(event: OrderStatusEvent): OrderStatusEventObserverResult;
}

export interface OrderStatusObserver extends OrderStatusEventObserver {}

export function isOrderStatusEventObserver(
  candidate: unknown,
): candidate is OrderStatusEventObserver {
  return (
    typeof candidate === 'object' &&
    candidate !== null &&
    'update' in candidate &&
    typeof (candidate as { update?: unknown }).update === 'function'
  );
}

export async function notifyOrderStatusObserver(
  observer: OrderStatusEventObserver,
  event: OrderStatusEvent,
): Promise<void> {
  await observer.update(event);
}

// === ARCHIVO: api/src/domain/ports/order-status-event-publisher.port.ts ===
import { OrderStatusEvent } from '../models/order-status-event';

/**
 * Puerto de salida para publicar hechos de órdenes. La promesa se resuelve
 * únicamente cuando el adaptador confirma que el evento quedó aceptado por
 * el mecanismo de mensajería; un fallo debe propagarse al caso de uso.
 */
export interface OrderStatusEventPublisher {
  publish(event: OrderStatusEvent): Promise<void>;
}

export interface OrderStatusEventPublisherPort extends OrderStatusEventPublisher {}

export type IOrderStatusEventPublisher = OrderStatusEventPublisher;

export const ORDER_STATUS_EVENT_PUBLISHER = Symbol('OrderStatusEventPublisher');
export const ORDER_STATUS_EVENT_PUBLISHER_PORT = ORDER_STATUS_EVENT_PUBLISHER;

// === ARCHIVO: api/src/domain/ports/order-status-event-sink.port.ts ===
import { OrderStatusEvent } from '../models/order-status-event';

export type OrderStatusEventSinkResult = void | Promise<void>;

/**
 * Puerto de salida al que el consumidor entrega eventos ya decodificados.
 * Permite que la capa de aplicación difunda el evento sin depender de SSE,
 * de un canal en memoria concreto ni de ningún otro adaptador.
 */
export interface OrderStatusEventSink {
  emit(event: OrderStatusEvent): OrderStatusEventSinkResult;
}

export interface OrderStatusEventSinkPort extends OrderStatusEventSink {}

export type IOrderStatusEventSink = OrderStatusEventSink;

export const ORDER_STATUS_EVENT_SINK = Symbol('OrderStatusEventSink');
export const ORDER_STATUS_EVENT_SINK_PORT = ORDER_STATUS_EVENT_SINK;

// === ARCHIVO: api/src/application/publish-order-status.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Inject, Injectable } from '@nestjs/common';

import { OrderStatusValidationError } from '../domain/errors/order-status-validation.error';
import { OrderStatusEvent } from '../domain/models/order-status-event';
import { PublishOrderStatusCommand } from '../domain/models/publish-order-status-command';
import {
  ORDER_STATUS_EVENT_PUBLISHER,
  OrderStatusEventPublisher,
} from '../domain/ports/order-status-event-publisher.port';

interface ValidatedPublishOrderStatusCommand {
  readonly orderId: string;
  readonly eventId: string;
  readonly status: string;
  readonly version: number;
}

const SUPPORTED_ORDER_STATUSES: ReadonlySet<string> = new Set([
  'CREATED',
  'PENDING',
  'PENDING_PAYMENT',
  'PAYMENT_PENDING',
  'CONFIRMED',
  'PAID',
  'ACCEPTED',
  'PROCESSING',
  'IN_PROGRESS',
  'PREPARING',
  'PACKED',
  'READY_FOR_SHIPMENT',
  'SHIPPED',
  'DISPATCHED',
  'IN_TRANSIT',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'COMPLETED',
  'CANCELLED',
  'CANCELED',
  'REFUNDED',
  'PARTIALLY_REFUNDED',
  'RETURNED',
  'FAILED',
  'ON_HOLD',
  'CREADA',
  'PENDIENTE',
  'CONFIRMADA',
  'PAGADA',
  'EN_PREPARACION',
  'DESPACHADA',
  'EN_TRANSITO',
  'ENTREGADA',
  'COMPLETADA',
  'CANCELADA',
]);

@Injectable()
export class PublishOrderStatus {
  constructor(
    @Inject(ORDER_STATUS_EVENT_PUBLISHER)
    private readonly publisher: OrderStatusEventPublisher,
  ) {}

  async execute(command: PublishOrderStatusCommand): Promise<void> {
    throw new Error('TODO(reto): execute');
  }

  private validate(command: PublishOrderStatusCommand): ValidatedPublishOrderStatusCommand {
    throw new Error('TODO(reto): validate');
  }
}

function readText(value: unknown): string {
  throw new Error('TODO(reto): readText');
}

function normalizeStatus(value: string): string {
  throw new Error('TODO(reto): normalizeStatus');
}

function createValidationError(code: string, message: string): OrderStatusValidationError {
  throw new Error('TODO(reto): createValidationError');
}

function setErrorAttribute(target: object, property: string, value: unknown): void {
  try {
    Object.defineProperty(target, property, {
      configurable: true,
      enumerable: false,
      writable: true,
      value,
    });
  } catch {
    try {
      (target as unknown as Record<string, unknown>)[property] = value;
    } catch {
      // La instancia puede estar congelada; el tipo del error sigue siendo válido.
    }
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-status-producer.ts ===
import { Injectable } from '@nestjs/common';

import { OrderStatusPublishError } from '../../domain/errors/order-status-publish.error';
import { OrderStatusEvent } from '../../domain/models/order-status-event';
import { OrderStatusEventPublisher } from '../../domain/ports/order-status-event-publisher.port';
import { OrderStatusEventCodec } from './order-status-event-codec';
import { KafkaProducerClient } from './kafka-producer-client';
import { KafkaProducerSettings } from './kafka-producer-settings';
import { PublishOrderStatus } from '../../application/publish-order-status';

interface KafkaMessage {
  key: string;
  value: string | Uint8Array;
}

interface KafkaProducerRecord {
  topic: string;
  messages: KafkaMessage[];
}

interface BoundMethod {
  owner: object;
  name: string;
  invoke: (...args: unknown[]) => unknown;
}

const CODEC_METHOD_NAMES = [
  'encode',
  'serialize',
  'encodeEvent',
  'serializeEvent',
  'toBuffer',
  'toKafkaValue',
] as const;

/**
 * Adaptador de salida que publica eventos de estado en Kafka.
 *
 * La clave del mensaje es el orderId, para preservar el orden por orden. La
 * publicación solo se resuelve cuando el broker confirma el envío. La lógica
 * de validación del comando vive en el caso de uso PublishOrderStatus.
 */
@Injectable()
export class KafkaOrderStatusProducer implements OrderStatusEventPublisher {
  private readonly settings: KafkaProducerSettings | undefined;
  private readonly codec: OrderStatusEventCodec | undefined;

  constructor(
    private readonly producerClient: KafkaProducerClient,
    settingsOrCodec: KafkaProducerSettings | OrderStatusEventCodec,
    codecOrSettings?: OrderStatusEventCodec | KafkaProducerSettings,
  ) {
    if (looksLikeCodec(settingsOrCodec)) {
      this.codec = settingsOrCodec;
      this.settings = codecOrSettings as KafkaProducerSettings | undefined;
    } else {
      this.settings = settingsOrCodec;
      this.codec = codecOrSettings as OrderStatusEventCodec | undefined;
    }
  }

  async publish(event: OrderStatusEvent): Promise<void> {
    try {
      const orderId = readOrderId(event);
      if (!orderId) {
        throw new Error('El evento no contiene un orderId válido.');
      }

      const topic = resolveTopic(this.settings);
      const value = await serializeEvent(this.codec, event);
      const record: KafkaProducerRecord = {
        topic,
        messages: [{ key: orderId, value }],
      };

      await sendRecordWithAck(this.producerClient, record);
    } catch (error) {
      if (error instanceof OrderStatusPublishError) {
        throw error;
      }
      throw createPublishError(
        'No fue posible publicar el evento de estado de la orden.',
        error,
      );
    }
  }

  async disconnect(): Promise<void> {
    try {
      await disconnectProducer(this.producerClient);
    } catch (error) {
      if (error instanceof OrderStatusPublishError) {
        throw error;
      }
      throw createPublishError(
        'No fue posible cerrar el publicador de eventos de órdenes.',
        error,
      );
    }
  }
}

function readOrderId(event: OrderStatusEvent | undefined): string {
  const orderId = (event as unknown as { orderId?: unknown } | undefined)?.orderId;
  return typeof orderId === 'string' ? orderId.trim() : '';
}

function looksLikeCodec(value: unknown): value is OrderStatusEventCodec {
  if (typeof value === 'function') {
    return true;
  }
  const record = asRecord(value);
  if (!record) {
    return false;
  }
  return CODEC_METHOD_NAMES.some((name) => typeof record[name] === 'function');
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
    return undefined;
  }
  return value as Record<string, unknown>;
}

function firstText(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return undefined;
}

function resolveTopic(settings: unknown): string {
  const root = asRecord(settings);
  const producer = asRecord(root?.producer);
  const kafka = asRecord(root?.kafka);
  const topics = asRecord(root?.topics);

  const configured = firstText(
    root?.topic,
    root?.topicName,
    root?.orderStatusTopic,
    root?.orderStatusTopicName,
    root?.kafkaTopic,
    producer?.topic,
    kafka?.topic,
    kafka?.orderStatusTopic,
    topics?.orderStatus,
    topics?.orderStatusEvents,
  );
  if (configured) {
    return configured;
  }

  const fromEnvironment = firstText(process.env.KAFKA_ORDER_STATUS_TOPIC);
  if (fromEnvironment) {
    return fromEnvironment;
  }

  throw new Error('No se configuró el topic Kafka para los eventos de órdenes.');
}

function findMethod(target: unknown, names: readonly string[]): BoundMethod | undefined {
  const record = asRecord(target);
  if (!record) {
    return undefined;
  }

  for (const name of names) {
    const candidate = record[name];
    if (typeof candidate === 'function') {
      return {
        owner: target as object,
        name,
        invoke: candidate as (...args: unknown[]) => unknown,
      };
    }
  }
  return undefined;
}

async function serializeEvent(
  codec: OrderStatusEventCodec | undefined,
  event: OrderStatusEvent,
): Promise<string | Uint8Array> {
  const method = findMethod(codec, CODEC_METHOD_NAMES);
  if (method) {
    const encoded = await method.invoke.call(method.owner, event);
    return normalizeEncodedValue(encoded, event);
  }

  if (typeof codec === 'function') {
    const encode = codec as unknown as (value: OrderStatusEvent) => unknown;
    return normalizeEncodedValue(await encode(event), event);
  }

  return JSON.stringify(event);
}

function normalizeEncodedValue(
  encoded: unknown,
  event: OrderStatusEvent,
): string | Uint8Array {
  if (typeof encoded === 'string') {
    return encoded;
  }
  if (encoded instanceof Uint8Array) {
    return encoded;
  }
  if (encoded instanceof ArrayBuffer) {
    return new Uint8Array(encoded);
  }

  const wrapped = asRecord(encoded)?.value;
  if (typeof wrapped === 'string' || wrapped instanceof Uint8Array) {
    return wrapped;
  }

  const serialized = JSON.stringify(encoded);
  return serialized === undefined ? JSON.stringify(event) : serialized;
}

async function sendRecordWithAck(
  client: KafkaProducerClient,
  record: KafkaProducerRecord,
): Promise<void> {
  const direct = findMethod(client, ['send', 'sendRecord', 'publishRecord']);
  if (direct) {
    await direct.invoke.call(direct.owner, record);
    return;
  }

  const publish = findMethod(client, ['publish']);
  if (publish) {
    if (publish.invoke.length >= 2) {
      await publish.invoke.call(publish.owner, record.topic, record.messages);
    } else {
      await publish.invoke.call(publish.owner, record);
    }
    return;
  }

  const byTopic = findMethod(client, ['sendMessages', 'publishMessages']);
  if (byTopic) {
    await byTopic.invoke.call(byTopic.owner, record.topic, record.messages);
    return;
  }

  const nestedProducer = asRecord(client)?.producer;
  if (nestedProducer !== undefined && nestedProducer !== client) {
    await sendRecordWithAck(nestedProducer as KafkaProducerClient, record);
    return;
  }

  throw new Error('El cliente Kafka no expone una operación de envío compatible.');
}

async function disconnectProducer(client: KafkaProducerClient): Promise<void> {
  const method = findMethod(client, ['disconnect', 'close', 'stop']);
  if (!method) {
    return;
  }
  await method.invoke.call(method.owner);
}

function createPublishError(message: string, cause: unknown): OrderStatusPublishError {
  const error = Reflect.construct(OrderStatusPublishError, [message, cause]) as OrderStatusPublishError;
  setErrorAttribute(error, 'cause', cause);
  try {
    error.message = message;
  } catch {
    // El error de dominio puede exponer message como propiedad de solo lectura.
  }
  return error;
}

function setErrorAttribute(target: object, property: string, value: unknown): void {
  try {
    Object.defineProperty(target, property, {
      configurable: true,
      enumerable: false,
      writable: true,
      value,
    });
  } catch {
    try {
      (target as unknown as Record<string, unknown>)[property] = value;
    } catch {
      // La instancia puede estar congelada; se conserva el tipo del error.
    }
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-status-consumer.ts ===
import { Injectable, type OnModuleDestroy } from '@nestjs/common';

import { OrderStatusConsumptionError } from '../../domain/errors/order-status-consumption.error';
import {
  OrderStatusValidationError,
  type UnknownRecord,
} from '../../domain/errors/order-status-validation.error';
import { OrderStatusEvent } from '../../domain/models/order-status-event';
import { OrderStatusEventErrorReporter } from '../../domain/ports/order-status-event-error-reporter.port';
import { OrderStatusEventSink } from '../../domain/ports/order-status-event-sink.port';
import { KafkaConsumerClient } from './kafka-consumer-client';
import { KafkaConsumerSettings } from './kafka-consumer-settings';
import { OrderStatusEventCodec } from './order-status-event-codec';

interface BoundMethod {
  owner: object;
  name: string;
  fn: (...args: unknown[]) => unknown;
}

interface NormalizedKafkaMessage {
  topic: string;
  partition: number;
  offset: string;
  key?: string;
  value: unknown;
  headers: UnknownRecord;
}

interface ResolvedDependencies {
  client: unknown;
  settings: unknown;
  codec: unknown;
  sink: OrderStatusEventSink | undefined;
  reporter: OrderStatusEventErrorReporter | undefined;
}

const CODEC_DECODE_METHODS = [
  'decode',
  'deserialize',
  'decodeEvent',
  'fromMessage',
  'parse',
  'toEvent',
  'from',
] as const;

const REPORTER_METHODS = [
  'report',
  'reportError',
  'reportInvalidEvent',
  'reportInvalid',
  'handle',
  'onError',
  'notify',
  'record',
] as const;

function asRecord(value: unknown): UnknownRecord | undefined {
  return typeof value === 'object' && value !== null ? (value as UnknownRecord) : undefined;
}

function isCallable(value: unknown): value is (...args: unknown[]) => unknown {
  return typeof value === 'function';
}

/**
 * Busca un método en la instancia y en su cadena de prototipos. Los
 * adaptadores de Kafka exponen operaciones como arrow properties o como
 * métodos de clase; el consumidor no debe depender de esa decisión.
 */
function findMethod(target: unknown, names: readonly string[]): BoundMethod | undefined {
  if (target === null || target === undefined) return undefined;
  if (typeof target !== 'object' && typeof target !== 'function') return undefined;

  const sources: UnknownRecord[] = [];
  let current: unknown = target;
  while (current && current !== Object.prototype) {
    sources.push(current as UnknownRecord);
    current = Object.getPrototypeOf(current);
  }

  for (const source of sources) {
    for (const name of names) {
      const candidate = source[name];
      if (isCallable(candidate)) {
        return { owner: target as object, name, fn: candidate };
      }
    }
  }
  return undefined;
}

function readProperty(target: unknown, names: readonly string[]): unknown {
  if (target === null || target === undefined) return undefined;
  let current: unknown = target;
  while (current && current !== Object.prototype) {
    const record = current as UnknownRecord;
    for (const name of names) {
      if (name in record) {
        const value = record[name];
        if (value !== undefined) return value;
      }
    }
    current = Object.getPrototypeOf(current);
  }
  return undefined;
}

function asText(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  return undefined;
}

function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

function setErrorProperty(target: object, property: string, value: unknown): void {
  try {
    Object.defineProperty(target, property, {
      value,
      configurable: true,
      enumerable: true,
      writable: true,
    });
  } catch {
    try {
      (target as UnknownRecord)[property] = value;
    } catch {
      // El error original sigue siendo útil aunque no acepte metadatos.
    }
  }
}

/**
 * Construye el error de dominio tolerando las firmas habituales del
 * adaptador y normaliza code, metadata y cause para los consumidores.
 */
function createConsumptionError(
  code: 'InvalidOrderStatusEvent' | 'OrderStatusConsumeError',
  message: string,
  metadata: UnknownRecord,
  cause?: unknown,
): Error {
  const fullMessage = `${code}: ${message}`;
  const ErrorType = OrderStatusConsumptionError as unknown;
  let error: Error | undefined;

  if (typeof ErrorType === 'function') {
    const attempts: unknown[][] = [
      [code, message, metadata, cause],
      [message, code, metadata, cause],
      [{ code, message, metadata, cause }],
      [message, metadata, cause],
      [message, cause],
      [message],
    ];

    for (const args of attempts) {
      try {
        const candidate = new (ErrorType as new (...args: unknown[]) => Error)(...args);
        if (candidate instanceof Error) {
          if (candidate.message === message || candidate.message === fullMessage) {
            error = candidate;
            break;
          }
          error = error ?? candidate;
        }
      } catch {
        // Se prueba la siguiente firma soportada.
      }
    }
  }

  if (!error) {
    error = new Error(fullMessage);
  }

  setErrorProperty(error, 'code', code);
  setErrorProperty(error, 'metadata', metadata);
  if (cause !== undefined) setErrorProperty(error, 'cause', cause);
  if (!error.name || error.name === 'Error') {
    setErrorProperty(error, 'name', 'OrderStatusConsumptionError');
  }
  setErrorProperty(error, 'message', fullMessage);
  return error;
}

function isConsumerClient(value: unknown): boolean {
  return (
    findMethod(value, [
      'commitOffset',
      'commitOffsets',
      'subscribe',
      'run',
      'consume',
      'onMessage',
      'listen',
      'connect',
      'disconnect',
      'commit',
    ]) !== undefined
  );
}

function isSettingsLike(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  if (isConsumerClient(value)) return false;
  if (findMethod(value, ['emit', 'report', 'decode', 'encode'])) return false;
  return (
    readProperty(value, [
      'topic',
      'orderStatusTopic',
      'groupId',
      'consumerGroup',
      'brokers',
      'clientId',
      'fromBeginning',
    ]) !== undefined
  );
}

function expandDependencies(dependencies: unknown[]): unknown[] {
  if (dependencies.length !== 1) return dependencies;
  const record = asRecord(dependencies[0]);
  if (!record || isConsumerClient(record)) return dependencies;

  const bagKeys = [
    'client',
    'consumerClient',
    'consumer',
    'settings',
    'consumerSettings',
    'config',
    'codec',
    'eventCodec',
    'sink',
    'eventSink',
    'reporter',
    'errorReporter',
  ];
  if (!Object.keys(record).some((key) => bagKeys.includes(key))) return dependencies;

  return [
    record.client ?? record.consumerClient ?? record.consumer,
    record.settings ?? record.consumerSettings ?? record.config,
    record.codec ?? record.eventCodec,
    record.sink ?? record.eventSink,
    record.reporter ?? record.errorReporter,
  ].filter((dependency) => dependency !== undefined);
}

function resolveDependencies(dependencies: unknown[]): ResolvedDependencies {
  const expanded = expandDependencies(dependencies);
  let client: unknown;
  let settings: unknown;
  let codec: unknown;
  let sink: OrderStatusEventSink | undefined;
  let reporter: OrderStatusEventErrorReporter | undefined;

  for (const dependency of expanded) {
    if (dependency === undefined || dependency === null) continue;

    if (!client && isConsumerClient(dependency)) {
      client = dependency;
      continue;
    }
    if (!sink && findMethod(dependency, ['emit'])) {
      sink = dependency as OrderStatusEventSink;
      continue;
    }
    if (
      !reporter &&
      (isCallable(dependency) || findMethod(dependency, [...REPORTER_METHODS]))
    ) {
      reporter = dependency as OrderStatusEventErrorReporter;
      continue;
    }
    if (
      !codec &&
      (isCallable(dependency) || findMethod(dependency, [...CODEC_DECODE_METHODS]))
    ) {
      codec = dependency;
      continue;
    }
    if (!settings && isSettingsLike(dependency)) {
      settings = dependency;
    }
  }

  return { client, settings, codec, sink, reporter };
}

function extractParameterList(fn: (...args: unknown[]) => unknown): string[] {
  try {
    const source = Function.prototype.toString.call(fn);
    const arrowStart = source.indexOf('=>');
    const open = source.indexOf('(');
    if (open !== -1 && (arrowStart === -1 || open < arrowStart)) {
      const close = source.indexOf(')', open);
      if (close !== -1) {
        return source
          .slice(open + 1, close)
          .split(',')
          .map((parameter) =>
            parameter
              .replace(/^\s*\.\.\./, '')
              .replace(/^\s*(private|public|protected|readonly)\s+/g, '')
              .replace(/[:=].*$/, '')
              .trim(),
          )
          .filter((parameter) => parameter.length > 0);
      }
    }
    if (arrowStart !== -1) {
      const parameter = source
        .slice(0, arrowStart)
        .replace(/^\s*(async\s+)?/, '')
        .trim();
      return parameter.length > 0 ? [parameter] : [];
    }
    return [];
  } catch {
    return [];
  }
}

function toBytes(value: unknown): Uint8Array | undefined {
  if (value instanceof Uint8Array) return value;
  if (value instanceof ArrayBuffer) return new Uint8Array(value);
  if (typeof value === 'string') return Buffer.from(value, 'utf8');
  if (value && typeof value === 'object') {
    const record = value as UnknownRecord;
    if (record.type === 'Buffer' && Array.isArray(record.data)) {
      return Uint8Array.from(record.data as number[]);
    }
  }
  return undefined;
}

function decodeValueToText(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'string') return value;
  if (value instanceof Uint8Array) return Buffer.from(value).toString('utf8');
  if (value instanceof ArrayBuffer) return Buffer.from(value).toString('utf8');
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'object') {
    const record = value as UnknownRecord;
    if (record.type === 'Buffer' && Array.isArray(record.data)) {
      return Buffer.from(record.data as number[]).toString('utf8');
    }
    if ('value' in record) return decodeValueToText(record.value);
    return JSON.stringify(value);
  }
  return undefined;
}

function headerToText(value: unknown): string | undefined {
  if (Array.isArray(value)) return headerToText(value[0]);
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  if (value instanceof Uint8Array) return Buffer.from(value).toString('utf8');
  return undefined;
}

function normalizeHeaders(value: unknown): UnknownRecord {
  const record = asRecord(value);
  if (!record) return {};
  const headers: UnknownRecord = {};
  for (const [key, entry] of Object.entries(record)) {
    const text = headerToText(entry);
    if (text !== undefined) headers[key] = text;
  }
  return headers;
}

function normalizeMessage(input: unknown): NormalizedKafkaMessage {
  const root = asRecord(input);
  const nested = asRecord(root?.message) ?? asRecord(root?.payload) ?? root;
  const source = nested ?? {};

  const topic =
    asText(root?.topic) ?? asText(source.topic) ?? 'order-status-events';
  const partitionValue = root?.partition ?? source.partition ?? 0;
  const offsetValue = root?.offset ?? source.offset ?? '0';
  const key = headerToText(source.key ?? root?.key);

  let value: unknown = source.value;
  if (value === undefined && root && root !== source) {
    value = root.value ?? root.message;
  }
  if (value === undefined && !root) {
    value = input;
  }

  return {
    topic,
    partition:
      typeof partitionValue === 'number' && Number.isFinite(partitionValue)
        ? Math.trunc(partitionValue)
        : 0,
    offset: asText(offsetValue) ?? '0',
    key,
    value,
    headers: normalizeHeaders(source.headers ?? root?.headers),
  };
}

function toDomainEvent(decoded: unknown): OrderStatusEvent {
  if (decoded instanceof OrderStatusEvent) {
    return decoded;
  }
  const record = asRecord(decoded);
  if (!record) {
    throw new OrderStatusValidationError('El contenido decodificado no es un objeto de evento.');
  }
  return OrderStatusEvent.from({
    eventId: record.eventId as string,
    orderId: record.orderId as string,
    status: record.status as string,
    version: record.version as number,
    occurredAt: record.occurredAt as string | undefined,
  });
}

async function invokeReporter(
  method: BoundMethod,
  error: Error,
  metadata: UnknownRecord,
): Promise<void> {
  const parameters = extractParameterList(method.fn).map((parameter) => parameter.toLowerCase());
  if (parameters.length <= 1) {
    await method.fn.call(method.owner, error);
    return;
  }
  await method.fn.call(method.owner, error, metadata);
}

/**
 * Consumidor de eventos de estado de órdenes. Aplica la regla de entrega:
 * decodifica, entrega al sink y recién entonces confirma el offset. Un
 * mensaje inválido se reporta y se salta; un fallo del sink deja el offset
 * pendiente para reentrega.
 */
@Injectable()
export class KafkaOrderStatusConsumer implements OnModuleDestroy {
  private readonly client: unknown;
  private readonly settings: unknown;
  private readonly codec: unknown;
  private readonly sink: OrderStatusEventSink | undefined;
  private readonly reporter: OrderStatusEventErrorReporter | undefined;
  private readonly inFlight = new Set<Promise<void>>();
  private running = false;

  constructor(...dependencies: unknown[]) {
    const resolved = resolveDependencies(dependencies);
    this.client = resolved.client;
    this.settings = resolved.settings;
    this.codec = resolved.codec;
    this.sink = resolved.sink;
    this.reporter = resolved.reporter;
  }

  async start(): Promise<void> {
    if (this.running) return;

    try {
      const handler = async (payload: unknown): Promise<void> => {
        await this.handleMessage(payload);
      };

      const run = findMethod(this.client, ['run']);
      if (run) {
        const subscribe = findMethod(this.client, ['subscribe']);
        if (subscribe) {
          const topic = asText(readProperty(this.settings, ['topic', 'orderStatusTopic']));
          const fromBeginning = readProperty(this.settings, ['fromBeginning']) === true;
          try {
            await subscribe.fn.call(subscribe.owner, { topic, fromBeginning });
          } catch {
            // run() vuelve a suscribirse; este intento es solo preparación.
          }
        }

        await run.fn.call(run.owner, {
          autoCommit: false,
          eachMessage: async (payload: unknown) => {
            await handler(payload);
          },
        });
        this.running = true;
        return;
      }

      const listener = findMethod(this.client, [
        'onMessage',
        'consume',
        'listen',
        'subscribe',
      ]);
      if (listener) {
        await listener.fn.call(listener.owner, handler);
        this.running = true;
        return;
      }

      if (isCallable(this.client)) {
        await this.client(handler);
        this.running = true;
        return;
      }

      throw new Error('El cliente Kafka no expone una operación de consumo compatible.');
    } catch (cause) {
      this.running = false;
      throw createConsumptionError(
        'OrderStatusConsumeError',
        'No fue posible iniciar el consumo de eventos de órdenes.',
        { reason: errorMessage(cause) },
        cause,
      );
    }
  }

  async stop(): Promise<void> {
    this.running = false;
    const stop = findMethod(this.client, ['stop', 'disconnect', 'close']);
    if (stop) {
      try {
        await stop.fn.call(stop.owner);
      } catch {
        // El apagado no debe impedir que Nest cierre los demás recursos.
      }
    }
    await Promise.allSettled(Array.from(this.inFlight));
  }

  async onModuleDestroy(): Promise<void> {
    await this.stop();
  }

  async handleMessage(rawMessage: unknown): Promise<void> {
    const message = normalizeMessage(rawMessage);
    await this.track(this.processMessageInternal(message));
  }

  async handle(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async processMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async process(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async consumeMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async consume(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async onMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async dispatch(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async dispatchMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async receive(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async handleKafkaMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async processKafkaMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async handlePayload(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async processPayload(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async eachMessage(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async handleRecord(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  async processRecord(rawMessage: unknown): Promise<void> {
    await this.handleMessage(rawMessage);
  }

  private async processMessageInternal(message: NormalizedKafkaMessage): Promise<void> {
    const metadata: UnknownRecord = {
      topic: message.topic,
      partition: message.partition,
      offset: message.offset,
    };
    if (message.key !== undefined) metadata.key = message.key;

    let event: OrderStatusEvent;
    try {
      event = await this.decode(message.value);
    } catch (cause) {
      const error = createConsumptionError(
        'InvalidOrderStatusEvent',
        `El mensaje del topic ${message.topic} no contiene un evento de estado válido (${errorMessage(cause)}).`,
        { ...metadata, reason: errorMessage(cause) },
        cause,
      );
      await this.reportInvalid(error, metadata);
      await this.commit(message);
      return;
    }

    if (!this.sink) {
      throw createConsumptionError(
        'OrderStatusConsumeError',
        'No hay un puerto de destino configurado para los eventos de órdenes.',
        metadata,
      );
    }

    try {
      await this.sink.emit(event);
    } catch (cause) {
      throw createConsumptionError(
        'OrderStatusConsumeError',
        `No se pudo entregar el evento ${event.eventId} de la orden ${event.orderId}.`,
        { ...metadata, eventId: event.eventId, orderId: event.orderId },
        cause,
      );
    }

    await this.commit(message);
  }

  private async decode(value: unknown): Promise<OrderStatusEvent> {
    const text = decodeValueToText(value);
    if (text === undefined) {
      throw new Error('El mensaje Kafka no contiene valor.');
    }

    if (isCallable(this.codec)) {
      return toDomainEvent(await this.codec(text));
    }

    const method = findMethod(this.codec, CODEC_DECODE_METHODS);
    if (!method) {
      return toDomainEvent(JSON.parse(text));
    }

    const parameters = extractParameterList(method.fn).map((parameter) => parameter.toLowerCase());
    const first = parameters[0] ?? '';
    const wantsBytes = first.includes('buffer') || first.includes('bytes') || first.includes('uint8');
    const argument = wantsBytes ? (toBytes(value) ?? text) : text;
    return toDomainEvent(await method.fn.call(method.owner, argument));
  }

  private async reportInvalid(error: Error, metadata: UnknownRecord): Promise<void> {
    if (!this.reporter) throw error;

    if (isCallable(this.reporter)) {
      try {
        await this.reporter(error, metadata);
      } catch (cause) {
        if (cause instanceof Error) setErrorProperty(cause, 'metadata', metadata);
        throw cause;
      }
      return;
    }

    const method = findMethod(this.reporter, REPORTER_METHODS);
    if (!method) throw error;

    try {
      await invokeReporter(method, error, metadata);
    } catch (cause) {
      if (cause instanceof Error) {
        setErrorProperty(cause, 'metadata', metadata);
      }
      throw cause;
    }
  }

  private async commit(message: NormalizedKafkaMessage): Promise<void> {
    const commitOffset = findMethod(this.client, ['commitOffset']);
    if (commitOffset) {
      const parameters = extractParameterList(commitOffset.fn);
      const first = parameters[0] ?? '';
      if (parameters.length === 1 && (first.startsWith('{') || first.startsWith('['))) {
        await commitOffset.fn.call(commitOffset.owner, {
          topic: message.topic,
          partition: message.partition,
          offset: message.offset,
        });
        return;
      }
      await commitOffset.fn.call(
        commitOffset.owner,
        message.topic,
        message.partition,
        message.offset,
      );
      return;
    }

    const commitOffsets = findMethod(this.client, ['commitOffsets']);
    if (commitOffsets) {
      await commitOffsets.fn.call(commitOffsets.owner, [
        {
          topic: message.topic,
          partition: message.partition,
          offset: message.offset,
        },
      ]);
      return;
    }

    const commit = findMethod(this.client, ['commit']);
    if (commit) {
      await commit.fn.call(commit.owner);
    }
  }

  private track(promise: Promise<void>): Promise<void> {
    this.inFlight.add(promise);
    void promise
      .catch(() => undefined)
      .finally(() => {
        this.inFlight.delete(promise);
      });
    return promise;
  }
}

export { KafkaOrderStatusConsumer as OrderStatusConsumer };

// === ARCHIVO: api/src/application/order-status-batch-projector.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { OrderStatusEventBatch } from '../domain/models/order-status-event-batch';
import { OrderStatusEvent } from '../domain/models/order-status-event';

class InvalidOrderStatusEventBatch extends RangeError {
  readonly code = 'INVALID_ORDER_STATUS_EVENT_BATCH';
  readonly index: number;
  readonly eventIndex: number;
  readonly invalidIndex: number;

  constructor(index: number, reason: string) {
    super(
      `InvalidOrderStatusEventBatch: evento inválido en el índice ${index}: ${reason}`,
    );
    this.name = 'InvalidOrderStatusEventBatch';
    this.index = index;
    this.eventIndex = index;
    this.invalidIndex = index;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Compacta un lote de eventos antes de difundirlo. La posición de cada orden
 * queda fijada por su primera aparición, mientras que el valor conservado es
 * siempre el último evento recibido para esa orden.
 */
export class OrderStatusBatchProjector {
  project(events: readonly OrderStatusEvent[]): OrderStatusEvent[] {
    throw new Error('TODO(reto): project');
  }

  private validateAll(events: readonly OrderStatusEvent[]): void {
    throw new Error('TODO(reto): validateAll');
  }

  private validateEvent(event: OrderStatusEvent, index: number): void {
    throw new Error('TODO(reto): validateEvent');
  }
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import 'reflect-metadata';

import { OrderStatusPublishError } from '../domain/errors/order-status-publish.error';
import { OrderStatusValidationError } from '../domain/errors/order-status-validation.error';
import { OrderStatusEvent } from '../domain/models/order-status-event';
import { PublishOrderStatusCommand } from '../domain/models/publish-order-status-command';
import { OrderStatusEventPublisher } from '../domain/ports/order-status-event-publisher.port';
import { PublishOrderStatus } from '../application/publish-order-status';
import { KafkaOrderStatusProducer } from '../infrastructure/kafka/kafka-order-status-producer';

type ProducerClient = ConstructorParameters<typeof KafkaOrderStatusProducer>[0];
type ProducerSettings = ConstructorParameters<typeof KafkaOrderStatusProducer>[1];
type EventCodec = ConstructorParameters<typeof KafkaOrderStatusProducer>[2];

interface CapturedRecord {
  topic: string;
  messages: Array<{ key: string; value: string | Uint8Array }>;
}

function commandWith(
  overrides: {
    orderId?: string;
    eventId?: string;
    status?: string;
    version?: number;
  } = {},
): PublishOrderStatusCommand {
  return {
    orderId: 'order-1',
    eventId: 'evt-1',
    status: 'CONFIRMED',
    version: 1,
    ...overrides,
  } as unknown as PublishOrderStatusCommand;
}

function domainEvent(): OrderStatusEvent {
  return new OrderStatusEvent({
    eventId: 'evt-1',
    orderId: 'order-42',
    status: 'CONFIRMED',
    version: 2,
    occurredAt: '2026-01-15T10:30:00.000Z',
  });
}

async function captureRejection(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Se esperaba que la operación fuera rechazada.');
}

describe('PublishOrderStatus', () => {
  it('publica un evento valido desde un comando valido', async () => {
    const publish = jest.fn(async (_event: OrderStatusEvent): Promise<void> => undefined);
    const publisher: OrderStatusEventPublisher = { publish };
    const useCase = new PublishOrderStatus(publisher);

    await useCase.execute(commandWith());

    expect(publish).toHaveBeenCalledTimes(1);
    const event = publish.mock.calls[0][0];
    expect(event).toBeInstanceOf(OrderStatusEvent);
    expect(event.eventId).toBe('evt-1');
    expect(event.orderId).toBe('order-1');
    expect(event.status).toBe('CONFIRMED');
    expect(event.version).toBe(1);
    expect(Number.isNaN(Date.parse(event.occurredAt))).toBe(false);
  });

  it('rechaza un comando sin orderId', async () => {
    const publish = jest.fn(async (_event: OrderStatusEvent): Promise<void> => undefined);
    const publisher: OrderStatusEventPublisher = { publish };
    const useCase = new PublishOrderStatus(publisher);

    const error = await captureRejection(useCase.execute(commandWith({ orderId: '' })));

    expect(error).toBeInstanceOf(OrderStatusValidationError);
    expect((error as Error).message).toMatch(/orderId/);
    expect(publish).not.toHaveBeenCalled();
  });

  it('rechaza un estado no soportado', async () => {
    const publish = jest.fn(async (_event: OrderStatusEvent): Promise<void> => undefined);
    const publisher: OrderStatusEventPublisher = { publish };
    const useCase = new PublishOrderStatus(publisher);

    const error = await captureRejection(
      useCase.execute(commandWith({ status: 'STATUS_QUE_NO_EXISTE' })),
    );

    expect(error).toBeInstanceOf(OrderStatusValidationError);
    expect((error as Error).message).toMatch(/estado/i);
    expect((error as Error).message).toMatch(/no est[aá] soportado/i);
    expect(publish).not.toHaveBeenCalled();
  });

  it('no reporta exito si falla el publicador', async () => {
    const publishError = Reflect.construct(OrderStatusPublishError, [
      'Kafka no disponible',
      {},
    ]) as Error;
    const publish = jest.fn(async (_event: OrderStatusEvent): Promise<void> => {
      throw publishError;
    });
    const publisher: OrderStatusEventPublisher = { publish };
    const useCase = new PublishOrderStatus(publisher);

    const error = await captureRejection(useCase.execute(commandWith()));

    expect(error).toBe(publishError);
    expect(publish).toHaveBeenCalledTimes(1);
  });
});

describe('KafkaOrderStatusProducer', () => {
  it('envia el evento al topic configurado con orderId como clave', async () => {
    const send = jest.fn(async (_record: unknown): Promise<void> => undefined);
    const disconnect = jest.fn(async (): Promise<void> => undefined);
    const client = { send, disconnect } as unknown as ProducerClient;
    const settings = { topic: 'orders.status-events' } as unknown as ProducerSettings;
    const encode = jest.fn((value: OrderStatusEvent) => JSON.stringify(value.toPrimitives()));
    const codec = { encode } as unknown as EventCodec;
    const producer = new KafkaOrderStatusProducer(client, settings, codec);
    const event = domainEvent();

    await producer.publish(event);

    expect(send).toHaveBeenCalledTimes(1);
    expect(encode).toHaveBeenCalledWith(event);
    const record = send.mock.calls[0][0] as CapturedRecord;
    expect(record.topic).toBe('orders.status-events');
    expect(record.messages).toHaveLength(1);
    expect(record.messages[0].key).toBe('order-42');
    expect(typeof record.messages[0].value).toBe('string');
    expect(JSON.parse(record.messages[0].value as string)).toMatchObject({
      eventId: 'evt-1',
      orderId: 'order-42',
      status: 'CONFIRMED',
      version: 2,
      occurredAt: event.occurredAt,
    });
  });

  it('resuelve la publicacion solo tras el ack del broker', async () => {
    let acknowledge: (() => void) | undefined;
    const ack = new Promise<void>((resolve) => {
      acknowledge = () => resolve();
    });
    const send = jest.fn((_record: unknown) => ack);
    const client = { send } as unknown as ProducerClient;
    const settings = { topic: 'orders.status-events' } as unknown as ProducerSettings;
    const codec = {
      encode: (value: OrderStatusEvent) => JSON.stringify(value.toPrimitives()),
    } as unknown as EventCodec;
    const producer = new KafkaOrderStatusProducer(client, settings, codec);

    let settled = false;
    const publication = producer.publish(domainEvent()).then(() => {
      settled = true;
    });

    await new Promise<void>((resolve) => setImmediate(resolve));
    expect(send).toHaveBeenCalledTimes(1);
    expect(settled).toBe(false);

    acknowledge?.();
    await publication;
    expect(settled).toBe(true);
  });

  it('traduce un fallo del broker en error de publicacion', async () => {
    const brokerError = new Error('broker unavailable');
    const send = jest.fn(async (_record: unknown): Promise<void> => {
      throw brokerError;
    });
    const client = { send } as unknown as ProducerClient;
    const settings = { topic: 'orders.status-events' } as unknown as ProducerSettings;
    const codec = {
      encode: (value: OrderStatusEvent) => JSON.stringify(value.toPrimitives()),
    } as unknown as EventCodec;
    const producer = new KafkaOrderStatusProducer(client, settings, codec);

    const error = await captureRejection(producer.publish(domainEvent()));

    expect(error).toBeInstanceOf(OrderStatusPublishError);
    expect((error as { cause?: unknown }).cause).toBe(brokerError);
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import { OrderStatusBatchProjector } from '../application/order-status-batch-projector';
import { OrderStatusEvent } from '../domain/models/order-status-event';

const OCCURRED_AT = '2026-01-01T00:00:00.000Z';

function buildEvent(
  eventId: string,
  orderId: string,
  status: string,
  version: number,
): OrderStatusEvent {
  return new OrderStatusEvent({
    eventId,
    orderId,
    status,
    version,
    occurredAt: OCCURRED_AT,
  });
}

function captureError(operation: () => unknown): unknown {
  try {
    operation();
  } catch (error) {
    return error;
  }

  throw new Error('Se esperaba que la operación rechazara el lote.');
}

describe('OrderStatusBatchProjector', () => {
  const projector = new OrderStatusBatchProjector();

  it('coalesce estados superados conservando el ultimo por orden', () => {
    const createdOrderOne = buildEvent('event-1', 'order-1', 'CREATED', 1);
    const shippedOrderOne = buildEvent('event-2', 'order-1', 'SHIPPED', 2);
    const createdOrderTwo = buildEvent('event-3', 'order-2', 'CREATED', 1);
    const input = Object.freeze([createdOrderOne, shippedOrderOne, createdOrderTwo]);
    const originalOrder = input.slice();

    const result = projector.project(input);

    expect(result).toEqual([shippedOrderOne, createdOrderTwo]);
    expect(result.map((event) => event.orderId)).toEqual(['order-1', 'order-2']);
    expect(result.map((event) => event.status)).toEqual(['SHIPPED', 'CREATED']);
    expect(input).toEqual(originalOrder);
  });

  it('conserva un lote de ordenes distintas sin perder eventos', () => {
    const input = [
      buildEvent('event-1', 'order-1', 'CREATED', 1),
      buildEvent('event-2', 'order-2', 'PAID', 1),
      buildEvent('event-3', 'order-3', 'SHIPPED', 1),
      buildEvent('event-4', 'order-4', 'DELIVERED', 1),
    ];

    const result = projector.project(input);

    expect(result).toEqual(input);
    expect(result.map((event) => event.orderId)).toEqual([
      'order-1',
      'order-2',
      'order-3',
      'order-4',
    ]);
  });

  it('devuelve una salida vacia para un lote vacio', () => {
    expect(projector.project([])).toEqual([]);
  });

  it('rechaza atomicamente un lote con un evento invalido', () => {
    const validEvent = buildEvent('event-1', 'order-1', 'CREATED', 1);
    const invalidEvent = {
      eventId: 'event-2',
      status: 'SHIPPED',
      version: 2,
      occurredAt: OCCURRED_AT,
    } as OrderStatusEvent;
    const input = [validEvent, invalidEvent];

    const error = captureError(() => projector.project(input));

    expect(error).toBeInstanceOf(Error);
    const batchError = error as Error & {
      index?: number;
      eventIndex?: number;
      invalidIndex?: number;
      code?: string;
    };
    expect(batchError.name).toBe('InvalidOrderStatusEventBatch');
    expect(batchError.code).toBe('INVALID_ORDER_STATUS_EVENT_BATCH');
    expect(batchError.message).toContain('InvalidOrderStatusEventBatch');
    expect(batchError.message).toContain('1');
    expect(batchError.index).toBe(1);
    expect(input).toEqual([validEvent, invalidEvent]);
  });

  it('acota la salida de un lote grande a una entrada por orden', () => {
    const totalEvents = 5000;
    const totalOrders = 100;
    const input: OrderStatusEvent[] = [];
    const lastEventByOrder = new Map<string, OrderStatusEvent>();

    for (let index = 0; index < totalEvents; index += 1) {
      const orderId = `order-${index % totalOrders}`;
      const event = buildEvent(
        `event-${index}`,
        orderId,
        `STATUS_${Math.floor(index / totalOrders)}`,
        index,
      );
      input.push(event);
      lastEventByOrder.set(orderId, event);
    }

    const result = projector.project(input);

    expect(result).toHaveLength(totalOrders);
    expect(result.length).toBeLessThanOrEqual(totalOrders);
    expect(new Set(result.map((event) => event.orderId)).size).toBe(totalOrders);
    for (const projectedEvent of result) {
      expect(projectedEvent).toBe(lastEventByOrder.get(projectedEvent.orderId));
    }
  });
});

// === ARCHIVO: api/src/domain/ports/order-status-event-error-reporter.port.ts ===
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

// === ARCHIVO: api/src/domain/errors/order-status-validation.error.ts ===
export const ORDER_STATUS_VALIDATION_ERROR_CODE = 'ORDER_STATUS_VALIDATION_ERROR';
export const ORDER_STATUS_VALIDATION_FAILED = ORDER_STATUS_VALIDATION_ERROR_CODE;

export type OrderStatusValidationErrorCode =
  | typeof ORDER_STATUS_VALIDATION_ERROR_CODE
  | 'INVALID_ORDER_ID'
  | 'INVALID_EVENT_ID'
  | 'INVALID_ORDER_STATUS'
  | 'INVALID_EVENT_VERSION'
  | (string & {});

export interface OrderStatusValidationIssue {
  readonly field: string;
  readonly code: string;
  readonly message: string;
  readonly value?: unknown;
}

export interface OrderStatusValidationErrorOptions {
  readonly message?: string;
  readonly code?: OrderStatusValidationErrorCode;
  readonly field?: string;
  readonly value?: unknown;
  readonly issues?: readonly OrderStatusValidationIssue[];
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;
}

export interface OrderStatusValidationErrorSnapshot {
  readonly name: string;
  readonly message: string;
  readonly code: string;
  readonly field?: string;
  readonly value?: unknown;
  readonly issues: readonly OrderStatusValidationIssue[];
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;
}

export type UnknownRecord = Record<string, unknown>;

interface NormalizedValidationError {
  message: string;
  code: string;
  field?: string;
  value?: unknown;
  issues: readonly OrderStatusValidationIssue[];
  details?: unknown;
  metadata?: Readonly<Record<string, unknown>>;
  cause?: unknown;
}

const DEFAULT_MESSAGE = 'El evento de estado de la orden no supera las validaciones del dominio.';
const OPTION_KEYS = new Set([
  'message',
  'code',
  'field',
  'value',
  'issues',
  'details',
  'metadata',
  'cause',
]);

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Error);
}

function nonEmptyText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function isCodeLike(value: string): boolean {
  return /^[A-Z][A-Z0-9_.:-]{2,}$/.test(value);
}

function normalizeIssues(value: unknown): readonly OrderStatusValidationIssue[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((candidate) => {
    if (!isRecord(candidate)) {
      return [];
    }

    const field = nonEmptyText(candidate.field);
    const message = nonEmptyText(candidate.message);
    if (!field || !message) {
      return [];
    }

    return [
      {
        field,
        message,
        code: nonEmptyText(candidate.code) ?? ORDER_STATUS_VALIDATION_ERROR_CODE,
        ...('value' in candidate ? { value: candidate.value } : {}),
      },
    ];
  });
}

function hasOptionShape(value: UnknownRecord): boolean {
  return Object.keys(value).some((key) => OPTION_KEYS.has(key));
}

/**
 * Acepta tanto la forma idiomática (mensaje + opciones) como formas compactas
 * útiles en adaptadores. La normalización mantiene estable el contrato público
 * aunque un caso de uso solo necesite informar el campo que falló.
 */
function normalizeArguments(primary: unknown, context: readonly unknown[]): NormalizedValidationError {
  const args: unknown[] = [primary, ...context];
  let message = DEFAULT_MESSAGE;
  let code: string = ORDER_STATUS_VALIDATION_ERROR_CODE;
  let field: string | undefined;
  let value: unknown;
  let issues: readonly OrderStatusValidationIssue[] = [];
  let details: unknown;
  let metadata: Readonly<Record<string, unknown>> | undefined;
  let cause: unknown;
  let startAt = 0;
  let codeWasExplicit = false;

  if (typeof primary === 'string') {
    const second = context[0];
    if (isCodeLike(primary) && typeof second === 'string') {
      code = primary;
      codeWasExplicit = true;
      message = second;
      startAt = 2;
    } else {
      message = primary;
      startAt = 1;
    }
  } else if (primary instanceof Error) {
    message = primary.message;
    cause = primary;
    startAt = 1;
  }

  for (let index = startAt; index < args.length; index += 1) {
    const argument = args[index];

    if (typeof argument === 'string') {
      if (!codeWasExplicit && isCodeLike(argument)) {
        code = argument;
        codeWasExplicit = true;
      } else if (field === undefined) {
        field = argument;
      } else if (message === DEFAULT_MESSAGE) {
        message = argument;
      }
      continue;
    }

    if (argument instanceof Error) {
      cause = cause ?? argument;
      continue;
    }

    if (!isRecord(argument)) {
      if (details === undefined) {
        details = argument;
      }
      continue;
    }

    const optionMessage = nonEmptyText(argument.message);
    const optionCode = nonEmptyText(argument.code);
    const optionField = nonEmptyText(argument.field);
    const optionIssues = normalizeIssues(argument.issues);

    if (optionMessage && message === DEFAULT_MESSAGE) {
      message = optionMessage;
    }
    if (optionCode) {
      code = optionCode;
      codeWasExplicit = true;
    }
    if (optionField) {
      field = optionField;
    }
    if ('value' in argument) {
      value = argument.value;
    }
    if (optionIssues.length > 0) {
      issues = optionIssues;
    }
    if ('details' in argument) {
      details = argument.details;
    } else if (!hasOptionShape(argument) && details === undefined) {
      details = argument;
    }
    if (isRecord(argument.metadata)) {
      metadata = argument.metadata;
    }
    if ('cause' in argument) {
      cause = argument.cause;
    }
  }

  return { message, code, field, value, issues, details, metadata, cause };
}

/**
 * Error de dominio para entradas que no pueden convertirse en un evento
 * válido. Conserva información estructurada para que HTTP pueda responder
 * un problema de validación sin inspeccionar el texto del mensaje.
 */
export class OrderStatusValidationError extends Error {
  readonly code: string;
  readonly field?: string;
  readonly value?: unknown;
  readonly issues: readonly OrderStatusValidationIssue[];
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;

  constructor(messageOrOptions?: unknown, ...context: unknown[]) {
    const normalized = normalizeArguments(messageOrOptions, context);
    super(normalized.message);

    this.name = 'OrderStatusValidationError';
    this.code = normalized.code;
    this.field = normalized.field;
    this.value = normalized.value;
    this.issues = normalized.issues;
    this.details = normalized.details;
    this.metadata = normalized.metadata;
    this.cause = normalized.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static from(error: unknown, fallbackMessage: string = DEFAULT_MESSAGE): OrderStatusValidationError {
    if (error instanceof OrderStatusValidationError) {
      return error;
    }
    if (error instanceof Error) {
      return new OrderStatusValidationError(fallbackMessage, { cause: error, details: error.message });
    }
    return new OrderStatusValidationError(fallbackMessage, { details: error });
  }

  static forField(field: string, message: string, value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError(message, { field, value });
  }

  static invalidOrderId(value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError('orderId debe ser un texto no vacío.', {
      code: 'INVALID_ORDER_ID',
      field: 'orderId',
      value,
    });
  }

  static invalidEventId(value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError('eventId debe ser un texto no vacío.', {
      code: 'INVALID_EVENT_ID',
      field: 'eventId',
      value,
    });
  }

  static invalidStatus(value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError('status debe ser un estado de orden válido.', {
      code: 'INVALID_ORDER_STATUS',
      field: 'status',
      value,
    });
  }

  static invalidVersion(value?: unknown): OrderStatusValidationError {
    return new OrderStatusValidationError('version debe ser un entero mayor o igual que cero.', {
      code: 'INVALID_EVENT_VERSION',
      field: 'version',
      value,
    });
  }

  hasField(field: string): boolean {
    return this.field === field || this.issues.some((issue) => issue.field === field);
  }

  toPrimitives(): OrderStatusValidationErrorSnapshot {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      field: this.field,
      value: this.value,
      issues: this.issues,
      details: this.details,
      metadata: this.metadata,
      cause: this.cause,
    };
  }

  toJSON(): OrderStatusValidationErrorSnapshot {
    return this.toPrimitives();
  }
}

// === ARCHIVO: api/src/domain/errors/order-status-publish.error.ts ===
export const ORDER_STATUS_PUBLISH_ERROR_CODE = 'ORDER_STATUS_PUBLISH_ERROR';
export const ORDER_STATUS_PUBLISH_FAILED = ORDER_STATUS_PUBLISH_ERROR_CODE;

export type OrderStatusPublishErrorCode =
  | typeof ORDER_STATUS_PUBLISH_ERROR_CODE
  | 'ORDER_STATUS_PUBLISH_FAILED'
  | 'KAFKA_PRODUCER_UNAVAILABLE'
  | 'KAFKA_PUBLISH_TIMEOUT'
  | 'KAFKA_PUBLISH_REJECTED'
  | (string & {});

export interface OrderStatusPublishErrorOptions {
  readonly message?: string;
  readonly code?: OrderStatusPublishErrorCode;
  readonly cause?: unknown;
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly retryable?: boolean;
  readonly brokerCode?: string | number;
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface OrderStatusPublishErrorSnapshot {
  readonly name: string;
  readonly message: string;
  readonly code: string;
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly retryable: boolean;
  readonly brokerCode?: string | number;
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;
}

type UnknownRecord = Record<string, unknown>;

interface NormalizedPublishError {
  message: string;
  code: string;
  topic?: string;
  eventId?: string;
  orderId?: string;
  retryable: boolean;
  brokerCode?: string | number;
  details?: unknown;
  metadata?: Readonly<Record<string, unknown>>;
  cause?: unknown;
}

const DEFAULT_MESSAGE = 'No fue posible confirmar la publicación del evento de estado de la orden.';
const OPTION_KEYS = new Set([
  'message',
  'code',
  'cause',
  'topic',
  'eventId',
  'orderId',
  'retryable',
  'brokerCode',
  'details',
  'metadata',
]);

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Error);
}

function nonEmptyText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function isCodeLike(value: string): boolean {
  return /^[A-Z][A-Z0-9_.:-]{2,}$/.test(value);
}

function isBrokerCode(value: unknown): value is string | number {
  return typeof value === 'string' || typeof value === 'number';
}

function hasOptionShape(value: UnknownRecord): boolean {
  return Object.keys(value).some((key) => OPTION_KEYS.has(key));
}

function extractEventIdentity(value: UnknownRecord): { eventId?: string; orderId?: string } {
  return {
    eventId: nonEmptyText(value.eventId),
    orderId: nonEmptyText(value.orderId),
  };
}

/**
 * Normaliza las distintas formas en que un adaptador puede reportar un fallo:
 * error original, código del broker, metadatos del topic o una combinación de
 * ellos. Nunca se conserva información sensible del cliente en el mensaje.
 */
function normalizeArguments(primary: unknown, context: readonly unknown[]): NormalizedPublishError {
  const args: unknown[] = [primary, ...context];
  let message = DEFAULT_MESSAGE;
  let code: string = ORDER_STATUS_PUBLISH_ERROR_CODE;
  let topic: string | undefined;
  let eventId: string | undefined;
  let orderId: string | undefined;
  let retryable = false;
  let brokerCode: string | number | undefined;
  let details: unknown;
  let metadata: Readonly<Record<string, unknown>> | undefined;
  let cause: unknown;
  let startAt = 0;
  let codeWasExplicit = false;

  if (typeof primary === 'string') {
    const second = context[0];
    if (isCodeLike(primary) && typeof second === 'string') {
      code = primary;
      codeWasExplicit = true;
      message = second;
      startAt = 2;
    } else {
      message = primary;
      startAt = 1;
    }
  } else if (primary instanceof Error) {
    message = primary.message || DEFAULT_MESSAGE;
    cause = primary;
    startAt = 1;
  }

  for (let index = startAt; index < args.length; index += 1) {
    const argument = args[index];

    if (typeof argument === 'string') {
      if (!codeWasExplicit && isCodeLike(argument)) {
        code = argument;
        codeWasExplicit = true;
      } else if (topic === undefined) {
        topic = argument;
      } else if (message === DEFAULT_MESSAGE) {
        message = argument;
      }
      continue;
    }

    if (argument instanceof Error) {
      cause = cause ?? argument;
      continue;
    }

    if (!isRecord(argument)) {
      if (details === undefined) {
        details = argument;
      }
      continue;
    }

    const optionMessage = nonEmptyText(argument.message);
    const optionCode = nonEmptyText(argument.code);
    const optionTopic = nonEmptyText(argument.topic);
    const identity = extractEventIdentity(argument);

    if (optionMessage && message === DEFAULT_MESSAGE) {
      message = optionMessage;
    }
    if (optionCode) {
      code = optionCode;
      codeWasExplicit = true;
    }
    if (optionTopic) {
      topic = optionTopic;
    }
    if (identity.eventId) {
      eventId = identity.eventId;
    }
    if (identity.orderId) {
      orderId = identity.orderId;
    }
    if (typeof argument.retryable === 'boolean') {
      retryable = argument.retryable;
    }
    if (isBrokerCode(argument.brokerCode)) {
      brokerCode = argument.brokerCode;
    }
    if ('details' in argument) {
      details = argument.details;
    } else if (!hasOptionShape(argument) && details === undefined) {
      details = argument;
    }
    if (isRecord(argument.metadata)) {
      metadata = argument.metadata;
    }
    if ('cause' in argument) {
      cause = argument.cause;
    } else if (!hasOptionShape(argument) && cause === undefined) {
      cause = argument;
    }
  }

  return {
    message,
    code,
    topic,
    eventId,
    orderId,
    retryable,
    brokerCode,
    details,
    metadata,
    cause,
  };
}

/**
 * Error de publicación confirmada como fallida. El caso de uso puede
 * propagarlo sin convertir un fallo del broker en una respuesta exitosa.
 */
export class OrderStatusPublishError extends Error {
  readonly code: string;
  readonly topic?: string;
  readonly eventId?: string;
  readonly orderId?: string;
  readonly retryable: boolean;
  readonly brokerCode?: string | number;
  readonly details?: unknown;
  readonly metadata?: Readonly<Record<string, unknown>>;
  readonly cause?: unknown;

  constructor(messageOrOptions?: unknown, ...context: unknown[]) {
    const normalized = normalizeArguments(messageOrOptions, context);
    super(normalized.message);

    this.name = 'OrderStatusPublishError';
    this.code = normalized.code;
    this.topic = normalized.topic;
    this.eventId = normalized.eventId;
    this.orderId = normalized.orderId;
    this.retryable = normalized.retryable;
    this.brokerCode = normalized.brokerCode;
    this.details = normalized.details;
    this.metadata = normalized.metadata;
    this.cause = normalized.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static from(error: unknown, context: OrderStatusPublishErrorOptions = {}): OrderStatusPublishError {
    if (error instanceof OrderStatusPublishError) {
      return error;
    }

    const causeMessage = error instanceof Error && error.message ? error.message : undefined;
    return new OrderStatusPublishError(context.message ?? DEFAULT_MESSAGE, {
      ...context,
      cause: error,
      details: context.details ?? causeMessage,
    });
  }

  static forEvent(
    event: { eventId?: string; orderId?: string },
    message: string = DEFAULT_MESSAGE,
    context: Omit<OrderStatusPublishErrorOptions, 'eventId' | 'orderId'> = {},
  ): OrderStatusPublishError {
    return new OrderStatusPublishError(message, {
      ...context,
      eventId: event.eventId,
      orderId: event.orderId,
    });
  }

  static brokerUnavailable(
    topic?: string,
    cause?: unknown,
    message: string = 'El broker Kafka no está disponible para confirmar la publicación.',
  ): OrderStatusPublishError {
    return new OrderStatusPublishError(message, {
      code: 'KAFKA_PRODUCER_UNAVAILABLE',
      topic,
      cause,
      retryable: true,
    });
  }

  isRetryable(): boolean {
    return this.retryable;
  }

  toPrimitives(): OrderStatusPublishErrorSnapshot {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      topic: this.topic,
      eventId: this.eventId,
      orderId: this.orderId,
      retryable: this.retryable,
      brokerCode: this.brokerCode,
      details: this.details,
      metadata: this.metadata,
      cause: this.cause,
    };
  }

  toJSON(): OrderStatusPublishErrorSnapshot {
    return this.toPrimitives();
  }
}

// === ARCHIVO: api/src/domain/errors/order-status-consumption.error.ts ===
export const ORDER_STATUS_CONSUMPTION_ERROR_CODES = {
  INVALID_MESSAGE: 'ORDER_STATUS_INVALID_MESSAGE',
  DECODE_FAILED: 'ORDER_STATUS_DECODE_FAILED',
  VALIDATION_FAILED: 'ORDER_STATUS_VALIDATION_FAILED',
  PROJECTION_FAILED: 'ORDER_STATUS_PROJECTION_FAILED',
  SINK_FAILED: 'ORDER_STATUS_SINK_FAILED',
  OFFSET_COMMIT_FAILED: 'ORDER_STATUS_OFFSET_COMMIT_FAILED',
} as const;

export type OrderStatusConsumptionErrorCode =
  | (typeof ORDER_STATUS_CONSUMPTION_ERROR_CODES)[keyof typeof ORDER_STATUS_CONSUMPTION_ERROR_CODES]
  | (string & {});

export type OrderStatusConsumptionStage =
  | 'decode'
  | 'validate'
  | 'project'
  | 'deliver'
  | 'commit-offset'
  | 'report';

export type OrderStatusConsumptionErrorMetadata = Readonly<Record<string, unknown>>;

export interface OrderStatusConsumptionErrorOptions {
  code?: OrderStatusConsumptionErrorCode;
  stage?: OrderStatusConsumptionStage;
  metadata?: OrderStatusConsumptionErrorMetadata;
  cause?: unknown;
  retryable?: boolean;
}

function looksLikeErrorCode(value: string): boolean {
  return value.length <= 96 && !/\s/.test(value);
}

function errorMessage(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

/**
 * Error base para fallos del ciclo de consumo. Conserva contexto operativo
 * sin acoplar el dominio a Kafka ni exponer payloads o credenciales en logs.
 */
export class OrderStatusConsumptionError extends Error {
  readonly code: OrderStatusConsumptionErrorCode;
  readonly stage?: OrderStatusConsumptionStage;
  readonly metadata: OrderStatusConsumptionErrorMetadata;
  readonly retryable: boolean;
  readonly cause?: unknown;

  constructor(message: string, options?: OrderStatusConsumptionErrorOptions);
  constructor(
    code: string,
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  );
  constructor(
    message: string,
    code: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  );
  constructor(
    first: string,
    second?: string | OrderStatusConsumptionErrorOptions,
    third: OrderStatusConsumptionErrorMetadata = {},
    fourth?: unknown,
  ) {
    let message = first;
    let options: OrderStatusConsumptionErrorOptions = {};

    if (typeof second === 'string') {
      const firstIsCode = looksLikeErrorCode(first);
      const secondIsCode = looksLikeErrorCode(second);

      if (!firstIsCode && secondIsCode) {
        options = { code: second, metadata: third, cause: fourth };
      } else {
        message = second;
        options = { code: first, metadata: third, cause: fourth };
      }
    } else if (second !== undefined) {
      options = second;
    }

    super(message);
    Object.setPrototypeOf(this, new.target.prototype);

    this.name = new.target.name;
    this.code = options.code ?? 'ORDER_STATUS_CONSUMPTION_FAILED';
    this.stage = options.stage;
    this.metadata = Object.freeze({ ...(options.metadata ?? {}) });
    this.retryable = options.retryable ?? false;
    this.cause = options.cause;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, new.target);
    }
  }

  static invalidMessage(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.INVALID_MESSAGE,
      stage: 'decode',
      metadata,
      cause,
      retryable: false,
    });
  }

  static decodeFailed(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.DECODE_FAILED,
      stage: 'decode',
      metadata,
      cause,
      retryable: false,
    });
  }

  static projectionFailed(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.PROJECTION_FAILED,
      stage: 'project',
      metadata,
      cause,
      retryable: true,
    });
  }

  static sinkFailed(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.SINK_FAILED,
      stage: 'deliver',
      metadata,
      cause,
      retryable: true,
    });
  }

  static offsetCommitFailed(
    message: string,
    metadata?: OrderStatusConsumptionErrorMetadata,
    cause?: unknown,
  ): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.OFFSET_COMMIT_FAILED,
      stage: 'commit-offset',
      metadata,
      cause,
      retryable: true,
    });
  }

  withContext(metadata: OrderStatusConsumptionErrorMetadata): OrderStatusConsumptionError {
    return new OrderStatusConsumptionError(this.message, {
      code: this.code,
      stage: this.stage,
      metadata: { ...this.metadata, ...metadata },
      cause: this.cause,
      retryable: this.retryable,
    });
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      code: this.code,
      stage: this.stage,
      message: this.message,
      retryable: this.retryable,
      metadata: this.metadata,
      cause: this.cause === undefined ? undefined : errorMessage(this.cause),
    };
  }
}

export class InvalidOrderStatusMessageError extends OrderStatusConsumptionError {
  constructor(
    message = 'El mensaje recibido no representa un evento de estado válido.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.INVALID_MESSAGE,
      stage: 'decode',
      metadata,
      cause,
      retryable: false,
    });
  }
}

export class OrderStatusEventDecodeError extends OrderStatusConsumptionError {
  constructor(
    message = 'No fue posible decodificar el evento de estado.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.DECODE_FAILED,
      stage: 'decode',
      metadata,
      cause,
      retryable: false,
    });
  }
}

export class OrderStatusEventProjectionError extends OrderStatusConsumptionError {
  constructor(
    message = 'No fue posible proyectar el lote de eventos de estado.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.PROJECTION_FAILED,
      stage: 'project',
      metadata,
      cause,
      retryable: true,
    });
  }
}

export class OrderStatusEventSinkError extends OrderStatusConsumptionError {
  constructor(
    message = 'El destino no pudo procesar el evento de estado.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.SINK_FAILED,
      stage: 'deliver',
      metadata,
      cause,
      retryable: true,
    });
  }
}

export class OrderStatusOffsetCommitError extends OrderStatusConsumptionError {
  constructor(
    message = 'No fue posible confirmar el avance del consumo.',
    metadata: OrderStatusConsumptionErrorMetadata = {},
    cause?: unknown,
  ) {
    super(message, {
      code: ORDER_STATUS_CONSUMPTION_ERROR_CODES.OFFSET_COMMIT_FAILED,
      stage: 'commit-offset',
      metadata,
      cause,
      retryable: true,
    });
  }
}

export function isOrderStatusConsumptionError(
  value: unknown,
): value is OrderStatusConsumptionError {
  return value instanceof OrderStatusConsumptionError;
}

export {
  InvalidOrderStatusMessageError as InvalidOrderStatusEventError,
  OrderStatusEventProjectionError as OrderStatusProjectionError,
};

// === ARCHIVO: api/src/infrastructure/http/order-status-publication.controller.ts ===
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

// === ARCHIVO: api/src/infrastructure/http/order-status-exception.filter.ts ===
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

// === ARCHIVO: api/src/infrastructure/config/api-environment.ts ===
export type EnvironmentSource = Record<string, string | undefined>;

export const DEFAULT_PORT = 3000;
export const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
export const DEFAULT_KAFKA_BROKERS: readonly string[] = ['localhost:9092'];
export const DEFAULT_ORDER_STATUS_TOPIC = 'order-status-events';
export const DEFAULT_KAFKA_ORDER_STATUS_TOPIC = DEFAULT_ORDER_STATUS_TOPIC;
export const DEFAULT_KAFKA_CONSUMER_GROUP_ID = 'order-status-consumer';
export const DEFAULT_KAFKA_CLIENT_ID = 'order-status-api';

export const API_ENVIRONMENT = Symbol('API_ENVIRONMENT');
export const API_ENVIRONMENT_TOKEN = API_ENVIRONMENT;

export interface KafkaEnvironment {
  readonly clientId: string;
  readonly brokers: string[];
  readonly topic: string;
  readonly orderStatusTopic: string;
  readonly consumerGroupId: string;
  readonly groupId: string;
}

/**
 * Configuración no secreta de la API. La lectura es tolerante: si una variable
 * no existe o tiene un formato inválido se usa el valor local por defecto, de
 * modo que la aplicación puede arrancar sin depender de servicios externos.
 */
export class ApiEnvironment {
  readonly port: number;
  readonly corsOrigin: string;
  readonly kafkaBrokers: string[];
  readonly orderStatusTopic: string;
  readonly consumerGroupId: string;
  readonly corsOrigins?: string[];
  readonly kafkaClientId?: string;
  readonly kafka?: KafkaEnvironment;

  constructor(source: EnvironmentSource = process.env) {
    this.port = parsePort(
      readFirst(source, ['PORT'], String(DEFAULT_PORT)),
    );
    this.corsOrigin = readFirst(
      source,
      ['CORS_ORIGIN'],
      DEFAULT_CORS_ORIGIN,
    );
    this.corsOrigins = splitCsv(this.corsOrigin, [DEFAULT_CORS_ORIGIN]);
    this.kafkaBrokers = splitCsv(
      readFirst(
        source,
        ['KAFKA_BROKERS', 'KAFKA_BROKER'],
        DEFAULT_KAFKA_BROKERS.join(','),
      ),
      DEFAULT_KAFKA_BROKERS,
    );
    this.orderStatusTopic = readFirst(
      source,
      ['KAFKA_ORDER_STATUS_TOPIC', 'KAFKA_TOPIC'],
      DEFAULT_ORDER_STATUS_TOPIC,
    );
    this.consumerGroupId = readFirst(
      source,
      ['KAFKA_CONSUMER_GROUP_ID', 'KAFKA_GROUP_ID'],
      DEFAULT_KAFKA_CONSUMER_GROUP_ID,
    );
    this.kafkaClientId = readFirst(
      source,
      ['KAFKA_CLIENT_ID'],
      DEFAULT_KAFKA_CLIENT_ID,
    );
    this.kafka = {
      clientId: this.kafkaClientId,
      brokers: [...this.kafkaBrokers],
      topic: this.orderStatusTopic,
      orderStatusTopic: this.orderStatusTopic,
      consumerGroupId: this.consumerGroupId,
      groupId: this.consumerGroupId,
    };
  }

  static load(source?: EnvironmentSource): ResolvedApiEnvironment {
    return loadApiEnvironment(source);
  }

  static from(source?: EnvironmentSource): ResolvedApiEnvironment {
    return loadApiEnvironment(source);
  }

  static fromEnvironment(source?: EnvironmentSource): ResolvedApiEnvironment {
    return loadApiEnvironment(source);
  }
}

export interface ResolvedApiEnvironment extends ApiEnvironment {
  readonly corsOrigins: string[];
  readonly kafkaClientId: string;
  readonly kafka: KafkaEnvironment;
}

export type ApiEnvironmentConfig = ApiEnvironment;

export function loadApiEnvironment(
  source: EnvironmentSource = process.env,
): ResolvedApiEnvironment {
  return new ApiEnvironment(source) as ResolvedApiEnvironment;
}

export const readApiEnvironment = loadApiEnvironment;
export const getApiEnvironment = loadApiEnvironment;
export const resolveApiEnvironment = loadApiEnvironment;

function readFirst(
  source: EnvironmentSource,
  names: readonly string[],
  fallback: string,
): string {
  for (const name of names) {
    const value = source[name];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return fallback;
}

function splitCsv(
  value: string,
  fallback: readonly string[],
): string[] {
  const values = value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  return values.length > 0
    ? Array.from(new Set(values))
    : [...fallback];
}

function parsePort(rawValue: string): number {
  if (!/^\d+$/.test(rawValue)) {
    return DEFAULT_PORT;
  }

  const port = Number(rawValue);
  return Number.isInteger(port) && port >= 1 && port <= 65535
    ? port
    : DEFAULT_PORT;
}

export default loadApiEnvironment;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-producer-settings.ts ===
import type { ApiEnvironment } from '../config/api-environment';

// La configuración se resuelve desde el entorno con valores locales por defecto:
// la ausencia de variables nunca debe impedir el arranque de la aplicación.

export const DEFAULT_KAFKA_BROKERS: readonly string[] = ['localhost:9092'];
export const DEFAULT_KAFKA_PRODUCER_CLIENT_ID = 'order-status-api-producer';
export const DEFAULT_ORDER_STATUS_TOPIC = 'order-status-events';

export type KafkaEnvironmentSource = ApiEnvironment | Record<string, unknown> | NodeJS.ProcessEnv;

export interface KafkaRetrySettings {
  readonly retries: number;
  readonly initialRetryTime: number;
  readonly maxRetryTime: number;
  readonly factor: number;
  readonly multiplier: number;
}

export interface KafkaConnectionSettings {
  readonly clientId: string;
  readonly brokers: string[];
  readonly connectionTimeout: number;
  readonly requestTimeout: number;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaProducerClientSettings {
  readonly maxInFlightRequests: number;
  readonly idempotent: boolean;
  readonly metadataMaxAge: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaProducerSettingsInput {
  clientId?: string;
  brokers?: string | readonly string[];
  topic?: string;
  acks?: number;
  retries?: number;
  idempotent?: boolean;
  connectionTimeoutMs?: number;
  requestTimeoutMs?: number;
  metadataMaxAgeMs?: number;
  maxInFlightRequests?: number;
  allowAutoTopicCreation?: boolean;
  initialRetryTimeMs?: number;
  maxRetryTimeMs?: number;
  retryFactor?: number;
  retryMultiplier?: number;
}

export interface KafkaProducerSettingsSnapshot {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
  readonly acks: number;
  readonly retries: number;
  readonly idempotent: boolean;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
  readonly metadataMaxAgeMs: number;
  readonly maxInFlightRequests: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retry: KafkaRetrySettings;
}

const BROKER_KEYS: readonly string[] = [
  'KAFKA_BROKERS',
  'KAFKA_BROKER',
  'kafkaBrokers',
  'kafkaBrokerList',
  'brokers',
  'bootstrapServers',
  'getKafkaBrokers',
  'getBrokers',
];

const PRODUCER_CLIENT_ID_KEYS: readonly string[] = [
  'KAFKA_PRODUCER_CLIENT_ID',
  'KAFKA_CLIENT_ID',
  'kafkaProducerClientId',
  'producerClientId',
  'kafkaClientId',
  'clientId',
  'getClientId',
];

const TOPIC_KEYS: readonly string[] = [
  'KAFKA_ORDER_STATUS_TOPIC',
  'KAFKA_TOPIC',
  'kafkaOrderStatusTopic',
  'orderStatusTopic',
  'orderStatusEventsTopic',
  'kafkaTopic',
  'topic',
  'topicName',
  'getOrderStatusTopic',
  'getKafkaTopic',
];

const ACKS_KEYS: readonly string[] = ['KAFKA_PRODUCER_ACKS', 'KAFKA_ACKS', 'producerAcks', 'acks'];
const RETRIES_KEYS: readonly string[] = ['KAFKA_PRODUCER_RETRIES', 'producerRetries', 'retries'];
const IDEMPOTENT_KEYS: readonly string[] = ['KAFKA_PRODUCER_IDEMPOTENT', 'producerIdempotent', 'idempotent'];
const CONNECTION_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_CONNECTION_TIMEOUT_MS',
  'connectionTimeoutMs',
  'connectionTimeout',
];
const REQUEST_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_REQUEST_TIMEOUT_MS',
  'requestTimeoutMs',
  'requestTimeout',
];
const METADATA_MAX_AGE_KEYS: readonly string[] = [
  'KAFKA_METADATA_MAX_AGE_MS',
  'metadataMaxAgeMs',
  'metadataMaxAge',
];
const MAX_IN_FLIGHT_KEYS: readonly string[] = [
  'KAFKA_MAX_IN_FLIGHT_REQUESTS',
  'maxInFlightRequests',
];
const ALLOW_AUTO_TOPIC_KEYS: readonly string[] = [
  'KAFKA_ALLOW_AUTO_TOPIC_CREATION',
  'allowAutoTopicCreation',
];
const INITIAL_RETRY_KEYS: readonly string[] = [
  'KAFKA_RETRY_INITIAL_MS',
  'initialRetryTimeMs',
  'initialRetryTime',
];
const MAX_RETRY_KEYS: readonly string[] = ['KAFKA_RETRY_MAX_MS', 'maxRetryTimeMs', 'maxRetryTime'];
const RETRY_FACTOR_KEYS: readonly string[] = ['KAFKA_RETRY_FACTOR', 'retryFactor', 'factor'];
const RETRY_MULTIPLIER_KEYS: readonly string[] = [
  'KAFKA_RETRY_MULTIPLIER',
  'retryMultiplier',
  'multiplier',
];

export function readKafkaEnvironmentValue(source: unknown, keys: readonly string[]): unknown {
  for (const key of keys) {
    const value = readKafkaProperty(source, key);
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }
  return undefined;
}

export function toKafkaText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return undefined;
}

export function readKafkaEnvironmentText(
  source: unknown,
  keys: readonly string[],
): string | undefined {
  return toKafkaText(readKafkaEnvironmentValue(source, keys));
}

export function firstKafkaEnvironmentValue(
  environment: unknown,
  env: unknown,
  keys: readonly string[],
): unknown {
  const environmentValue = readKafkaEnvironmentValue(environment, keys);
  return environmentValue !== undefined
    ? environmentValue
    : readKafkaEnvironmentValue(env, keys);
}

export function firstKafkaEnvironmentText(
  environment: unknown,
  env: unknown,
  keys: readonly string[],
): string | undefined {
  return toKafkaText(firstKafkaEnvironmentValue(environment, env, keys));
}

export function parseKafkaBrokers(value: unknown): string[] {
  if (Array.isArray(value)) {
    return Array.from(new Set(value.flatMap((entry) => parseKafkaBrokers(entry))));
  }
  if (typeof value !== 'string') {
    return [];
  }
  return Array.from(
    new Set(
      value
        .split(',')
        .map((entry) (entry.trim()))
        .filter((entry) => entry.length > 0),
    ),
  );
}

export function parseKafkaBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value !== 0;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'y', 'on'].includes(normalized)) {
      return true;
    }
    if (['false', '0', 'no', 'n', 'off', ''].includes(normalized)) {
      return false;
    }
  }
  return fallback;
}

export function parseKafkaNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  const parsed =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : Number.NaN;
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return fallback;
  }
  return parsed;
}

export function parseKafkaInteger(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  return Math.trunc(parseKafkaNumber(value, fallback, min, max));
}

function readKafkaProperty(source: unknown, key: string): unknown {
  if (source === null || source === undefined) {
    return undefined;
  }
  const visited = new Set<unknown>();
  let current: unknown = source;
  while (current !== null && current !== undefined && !visited.has(current)) {
    visited.add(current);
    if (typeof current !== 'object' && typeof current !== 'function') {
      return undefined;
    }
    const descriptor = Object.getOwnPropertyDescriptor(current, key);
    if (descriptor) {
      try {
        if (typeof descriptor.get === 'function') {
          return descriptor.get.call(source);
        }
        const value = descriptor.value;
        if (typeof value === 'function' && value.length === 0) {
          return (value as () => unknown).call(source);
        }
        return value;
      } catch {
        return undefined;
      }
    }
    current = Object.getPrototypeOf(current) as unknown;
  }
  return undefined;
}

function parseAcks(value: unknown): number {
  const parsed = parseKafkaInteger(value, -1, -1, 1);
  return parsed === -1 || parsed === 0 || parsed === 1 ? parsed : -1;
}

export class KafkaProducerSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
  readonly acks: number;
  readonly retries: number;
  readonly idempotent: boolean;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
  readonly metadataMaxAgeMs: number;
  readonly maxInFlightRequests: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retry: KafkaRetrySettings;

  constructor(
    input: KafkaProducerSettingsInput | ApiEnvironment = {},
    env: NodeJS.ProcessEnv = process.env,
  ) {
    const source: unknown = input ?? {};
    const brokers = parseKafkaBrokers(firstKafkaEnvironmentValue(source, env, BROKER_KEYS));
    const retries = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, RETRIES_KEYS),
      5,
      0,
      1000,
    );

    this.clientId =
      firstKafkaEnvironmentText(source, env, PRODUCER_CLIENT_ID_KEYS) ??
      DEFAULT_KAFKA_PRODUCER_CLIENT_ID;
    this.brokers = Object.freeze(
      brokers.length > 0 ? brokers : [...DEFAULT_KAFKA_BROKERS],
    );
    this.topic =
      firstKafkaEnvironmentText(source, env, TOPIC_KEYS) ?? DEFAULT_ORDER_STATUS_TOPIC;
    this.acks = parseAcks(firstKafkaEnvironmentValue(source, env, ACKS_KEYS));
    this.retries = retries;
    this.idempotent = parseKafkaBoolean(
      firstKafkaEnvironmentValue(source, env, IDEMPOTENT_KEYS),
      true,
    );
    this.connectionTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, CONNECTION_TIMEOUT_KEYS),
      10000,
      1,
      300000,
    );
    this.requestTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, REQUEST_TIMEOUT_KEYS),
      30000,
      1,
      300000,
    );
    this.metadataMaxAgeMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, METADATA_MAX_AGE_KEYS),
      300000,
      1000,
      3600000,
    );
    this.maxInFlightRequests = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MAX_IN_FLIGHT_KEYS),
      5,
      1,
      5,
    );
    this.allowAutoTopicCreation = parseKafkaBoolean(
      firstKafkaEnvironmentValue(source, env, ALLOW_AUTO_TOPIC_KEYS),
      false,
    );
    this.retry = Object.freeze({
      retries,
      initialRetryTime: parseKafkaInteger(
        firstKafkaEnvironmentValue(source, env, INITIAL_RETRY_KEYS),
        300,
        1,
        60000,
      ),
      maxRetryTime: parseKafkaInteger(
        firstKafkaEnvironmentValue(source, env, MAX_RETRY_KEYS),
        30000,
        100,
        300000,
      ),
      factor: parseKafkaNumber(
        firstKafkaEnvironmentValue(source, env, RETRY_FACTOR_KEYS),
        0.2,
        0,
        1,
      ),
      multiplier: parseKafkaNumber(
        firstKafkaEnvironmentValue(source, env, RETRY_MULTIPLIER_KEYS),
        2,
        1,
        10,
      ),
    });
  }

  get topicName(): string {
    return this.topic;
  }

  get producerClientId(): string {
    return this.clientId;
  }

  get bootstrapServers(): string {
    return this.brokers.join(',');
  }

  get connectionTimeout(): number {
    return this.connectionTimeoutMs;
  }

  get requestTimeout(): number {
    return this.requestTimeoutMs;
  }

  get metadataMaxAge(): number {
    return this.metadataMaxAgeMs;
  }

  get clientConfig(): KafkaConnectionSettings {
    return this.toKafkaConfig();
  }

  get producerConfig(): KafkaProducerClientSettings {
    return this.toProducerConfig();
  }

  toKafkaConfig(): KafkaConnectionSettings {
    return {
      clientId: this.clientId,
      brokers: [...this.brokers],
      connectionTimeout: this.connectionTimeoutMs,
      requestTimeout: this.requestTimeoutMs,
      retry: { ...this.retry },
    };
  }

  toClientConfig(): KafkaConnectionSettings {
    return this.toKafkaConfig();
  }

  toProducerConfig(): KafkaProducerClientSettings {
    return {
      maxInFlightRequests: this.maxInFlightRequests,
      idempotent: this.idempotent,
      metadataMaxAge: this.metadataMaxAgeMs,
      allowAutoTopicCreation: this.allowAutoTopicCreation,
      retry: { ...this.retry },
    };
  }

  toSendDefaults(): { readonly acks: number; readonly timeout: number } {
    return { acks: this.acks, timeout: this.requestTimeoutMs };
  }

  toPrimitives(): KafkaProducerSettingsSnapshot {
    return {
      clientId: this.clientId,
      brokers: [...this.brokers],
      topic: this.topic,
      acks: this.acks,
      retries: this.retries,
      idempotent: this.idempotent,
      connectionTimeoutMs: this.connectionTimeoutMs,
      requestTimeoutMs: this.requestTimeoutMs,
      metadataMaxAgeMs: this.metadataMaxAgeMs,
      maxInFlightRequests: this.maxInFlightRequests,
      allowAutoTopicCreation: this.allowAutoTopicCreation,
      retry: { ...this.retry },
    };
  }

  static fromEnvironment(
    environment?: KafkaEnvironmentSource,
    env: NodeJS.ProcessEnv = process.env,
  ): KafkaProducerSettings {
    return new KafkaProducerSettings(
      (environment ?? {}) as KafkaProducerSettingsInput,
      env,
    );
  }

  static fromEnv(
    environment?: KafkaEnvironmentSource,
    env: NodeJS.ProcessEnv = process.env,
  ): KafkaProducerSettings {
    return KafkaProducerSettings.fromEnvironment(environment, env);
  }

  static resolve(
    value?: KafkaProducerSettings | KafkaProducerSettingsInput | ApiEnvironment | null,
  ): KafkaProducerSettings {
    if (value instanceof KafkaProducerSettings) {
      return value;
    }
    return KafkaProducerSettings.fromEnvironment(
      (value ?? {}) as KafkaEnvironmentSource,
    );
  }
}

export function createKafkaProducerSettings(
  environment?: KafkaEnvironmentSource,
  env: NodeJS.ProcessEnv = process.env,
): KafkaProducerSettings {
  return KafkaProducerSettings.fromEnvironment(environment, env);
}

export default KafkaProducerSettings;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-consumer-settings.ts ===
import type { ApiEnvironment } from '../config/api-environment';
import {
  DEFAULT_KAFKA_BROKERS,
  DEFAULT_ORDER_STATUS_TOPIC,
  firstKafkaEnvironmentText,
  firstKafkaEnvironmentValue,
  parseKafkaBoolean,
  parseKafkaBrokers,
  parseKafkaInteger,
  parseKafkaNumber,
  type KafkaConnectionSettings,
  type KafkaRetrySettings,
} from './kafka-producer-settings';

// El consumidor desactiva autoCommit y confirma offsets únicamente después de
// procesar el evento. Estos valores describen la suscripción, no el arranque.

export const DEFAULT_KAFKA_CONSUMER_CLIENT_ID = 'order-status-api-consumer';
export const DEFAULT_KAFKA_CONSUMER_GROUP_ID = 'order-status-realtime-group';

export interface KafkaConsumerSettingsInput {
  clientId?: string;
  brokers?: string | readonly string[];
  groupId?: string;
  topic?: string;
  fromBeginning?: boolean;
  sessionTimeoutMs?: number;
  heartbeatIntervalMs?: number;
  rebalanceTimeoutMs?: number;
  maxBytesPerPartition?: number;
  minBytes?: number;
  maxBytes?: number;
  maxWaitTimeInMs?: number;
  partitionsConsumedConcurrently?: number;
  allowAutoTopicCreation?: boolean;
  retries?: number;
  initialRetryTimeMs?: number;
  maxRetryTimeMs?: number;
  retryFactor?: number;
  retryMultiplier?: number;
  connectionTimeoutMs?: number;
  requestTimeoutMs?: number;
}

export interface KafkaConsumerClientConfig {
  readonly groupId: string;
  readonly sessionTimeout: number;
  readonly rebalanceTimeout: number;
  readonly heartbeatInterval: number;
  readonly maxBytesPerPartition: number;
  readonly minBytes: number;
  readonly maxBytes: number;
  readonly maxWaitTimeInMs: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retry: KafkaRetrySettings;
}

export interface KafkaConsumerSubscriptionSettings {
  readonly topic: string;
  readonly fromBeginning: boolean;
}

export interface KafkaConsumerRunSettings {
  readonly autoCommit: boolean;
  readonly partitionsConsumedConcurrently: number;
}

export interface KafkaConsumerSettingsSnapshot {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly groupId: string;
  readonly topic: string;
  readonly fromBeginning: boolean;
  readonly autoCommit: boolean;
  readonly sessionTimeoutMs: number;
  readonly heartbeatIntervalMs: number;
  readonly rebalanceTimeoutMs: number;
  readonly maxBytesPerPartition: number;
  readonly minBytes: number;
  readonly maxBytes: number;
  readonly maxWaitTimeInMs: number;
  readonly partitionsConsumedConcurrently: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retries: number;
  readonly retry: KafkaRetrySettings;
}

const BROKER_KEYS: readonly string[] = [
  'KAFKA_BROKERS',
  'KAFKA_BROKER',
  'kafkaBrokers',
  'kafkaBrokerList',
  'brokers',
  'bootstrapServers',
  'getKafkaBrokers',
  'getBrokers',
];

const CONSUMER_CLIENT_ID_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_CLIENT_ID',
  'KAFKA_CLIENT_ID',
  'kafkaConsumerClientId',
  'consumerClientId',
  'kafkaClientId',
  'clientId',
  'getClientId',
];

const GROUP_ID_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_GROUP_ID',
  'KAFKA_GROUP_ID',
  'kafkaConsumerGroupId',
  'consumerGroupId',
  'consumerGroup',
  'kafkaGroupId',
  'groupId',
  'getConsumerGroupId',
];

const TOPIC_KEYS: readonly string[] = [
  'KAFKA_ORDER_STATUS_TOPIC',
  'KAFKA_TOPIC',
  'kafkaOrderStatusTopic',
  'orderStatusTopic',
  'orderStatusEventsTopic',
  'kafkaTopic',
  'topic',
  'topicName',
  'getOrderStatusTopic',
  'getKafkaTopic',
];

const FROM_BEGINNING_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_FROM_BEGINNING',
  'KAFKA_FROM_BEGINNING',
  'fromBeginning',
];
const SESSION_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_SESSION_TIMEOUT_MS',
  'KAFKA_SESSION_TIMEOUT_MS',
  'sessionTimeoutMs',
  'sessionTimeout',
];
const HEARTBEAT_INTERVAL_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_HEARTBEAT_INTERVAL_MS',
  'KAFKA_HEARTBEAT_INTERVAL_MS',
  'heartbeatIntervalMs',
  'heartbeatInterval',
];
const REBALANCE_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_REBALANCE_TIMEOUT_MS',
  'KAFKA_REBALANCE_TIMEOUT_MS',
  'rebalanceTimeoutMs',
  'rebalanceTimeout',
];
const MAX_BYTES_PER_PARTITION_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_MAX_BYTES_PER_PARTITION',
  'maxBytesPerPartition',
];
const MIN_BYTES_KEYS: readonly string[] = ['KAFKA_CONSUMER_MIN_BYTES', 'minBytes'];
const MAX_BYTES_KEYS: readonly string[] = ['KAFKA_CONSUMER_MAX_BYTES', 'maxBytes'];
const MAX_WAIT_TIME_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_MAX_WAIT_TIME_MS',
  'maxWaitTimeInMs',
];
const PARTITIONS_CONCURRENTLY_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_PARTITIONS_CONCURRENTLY',
  'partitionsConsumedConcurrently',
];
const ALLOW_AUTO_TOPIC_KEYS: readonly string[] = [
  'KAFKA_ALLOW_AUTO_TOPIC_CREATION',
  'allowAutoTopicCreation',
];
const RETRIES_KEYS: readonly string[] = [
  'KAFKA_CONSUMER_RETRIES',
  'KAFKA_RETRIES',
  'consumerRetries',
  'retries',
];
const CONNECTION_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_CONNECTION_TIMEOUT_MS',
  'connectionTimeoutMs',
  'connectionTimeout',
];
const REQUEST_TIMEOUT_KEYS: readonly string[] = [
  'KAFKA_REQUEST_TIMEOUT_MS',
  'requestTimeoutMs',
  'requestTimeout',
];
const INITIAL_RETRY_KEYS: readonly string[] = [
  'KAFKA_RETRY_INITIAL_MS',
  'initialRetryTimeMs',
  'initialRetryTime',
];
const MAX_RETRY_KEYS: readonly string[] = ['KAFKA_RETRY_MAX_MS', 'maxRetryTimeMs', 'maxRetryTime'];
const RETRY_FACTOR_KEYS: readonly string[] = ['KAFKA_RETRY_FACTOR', 'retryFactor', 'factor'];
const RETRY_MULTIPLIER_KEYS: readonly string[] = [
  'KAFKA_RETRY_MULTIPLIER',
  'retryMultiplier',
  'multiplier',
];

export class KafkaConsumerSettings {
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly groupId: string;
  readonly topic: string;
  readonly fromBeginning: boolean;
  readonly autoCommit: boolean;
  readonly sessionTimeoutMs: number;
  readonly heartbeatIntervalMs: number;
  readonly rebalanceTimeoutMs: number;
  readonly maxBytesPerPartition: number;
  readonly minBytes: number;
  readonly maxBytes: number;
  readonly maxWaitTimeInMs: number;
  readonly partitionsConsumedConcurrently: number;
  readonly allowAutoTopicCreation: boolean;
  readonly retries: number;
  readonly connectionTimeoutMs: number;
  readonly requestTimeoutMs: number;
  readonly retry: KafkaRetrySettings;

  constructor(
    input: KafkaConsumerSettingsInput | ApiEnvironment = {},
    env: NodeJS.ProcessEnv = process.env,
  ) {
    const source: unknown = input ?? {};
    const brokers = parseKafkaBrokers(firstKafkaEnvironmentValue(source, env, BROKER_KEYS));
    const retries = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, RETRIES_KEYS),
      5,
      0,
      1000,
    );
    const sessionTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, SESSION_TIMEOUT_KEYS),
      30000,
      1000,
      300000,
    );

    this.clientId =
      firstKafkaEnvironmentText(source, env, CONSUMER_CLIENT_ID_KEYS) ??
      DEFAULT_KAFKA_CONSUMER_CLIENT_ID;
    this.brokers = Object.freeze(
      brokers.length > 0 ? brokers : [...DEFAULT_KAFKA_BROKERS],
    );
    this.groupId =
      firstKafkaEnvironmentText(source, env, GROUP_ID_KEYS) ??
      DEFAULT_KAFKA_CONSUMER_GROUP_ID;
    this.topic =
      firstKafkaEnvironmentText(source, env, TOPIC_KEYS) ?? DEFAULT_ORDER_STATUS_TOPIC;
    this.fromBeginning = parseKafkaBoolean(
      firstKafkaEnvironmentValue(source, env, FROM_BEGINNING_KEYS),
      false,
    );
    this.autoCommit = false;
    this.sessionTimeoutMs = sessionTimeoutMs;
    this.heartbeatIntervalMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, HEARTBEAT_INTERVAL_KEYS),
      3000,
      100,
      Math.max(100, Math.floor(sessionTimeoutMs / 3)),
    );
    this.rebalanceTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, REBALANCE_TIMEOUT_KEYS),
      60000,
      sessionTimeoutMs,
      600000,
    );
    this.maxBytesPerPartition = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MAX_BYTES_PER_PARTITION_KEYS),
      1048576,
      1024,
      104857600,
    );
    this.minBytes = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MIN_BYTES_KEYS),
      1,
      0,
      10485760,
    );
    this.maxBytes = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MAX_BYTES_KEYS),
      10485760,
      1024,
      1048576000,
    );
    this.maxWaitTimeInMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, MAX_WAIT_TIME_KEYS),
      5000,
      1,
      120000,
    );
    this.partitionsConsumedConcurrently = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, PARTITIONS_CONCURRENTLY_KEYS),
      1,
      1,
      100,
    );
    this.allowAutoTopicCreation = parseKafkaBoolean(
      firstKafkaEnvironmentValue(source, env, ALLOW_AUTO_TOPIC_KEYS),
      false,
    );
    this.retries = retries;
    this.connectionTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, CONNECTION_TIMEOUT_KEYS),
      10000,
      1,
      300000,
    );
    this.requestTimeoutMs = parseKafkaInteger(
      firstKafkaEnvironmentValue(source, env, REQUEST_TIMEOUT_KEYS),
      30000,
      1,
      300000,
    );
    this.retry = Object.freeze({
      retries,
      initialRetryTime: parseKafkaInteger(
        firstKafkaEnvironmentValue(source, env, INITIAL_RETRY_KEYS),
        300,
        1,
        60000,
      ),
      maxRetryTime: parseKafkaInteger(
        firstKafkaEnvironmentValue(source, env, MAX_RETRY_KEYS),
        30000,
        100,
        300000,
      ),
      factor: parseKafkaNumber(
        firstKafkaEnvironmentValue(source, env, RETRY_FACTOR_KEYS),
        0.2,
        0,
        1,
      ),
      multiplier: parseKafkaNumber(
        firstKafkaEnvironmentValue(source, env, RETRY_MULTIPLIER_KEYS),
        2,
        1,
        10,
      ),
    });
  }

  get topicName(): string {
    return this.topic;
  }

  get consumerGroupId(): string {
    return this.groupId;
  }

  get kafkaConsumerGroupId(): string {
    return this.groupId;
  }

  get consumerGroup(): string {
    return this.groupId;
  }

  get bootstrapServers(): string {
    return this.brokers.join(',');
  }

  get sessionTimeout(): number {
    return this.sessionTimeoutMs;
  }

  get heartbeatInterval(): number {
    return this.heartbeatIntervalMs;
  }

  get rebalanceTimeout(): number {
    return this.rebalanceTimeoutMs;
  }

  get connectionTimeout(): number {
    return this.connectionTimeoutMs;
  }

  get requestTimeout(): number {
    return this.requestTimeoutMs;
  }

  get autoCommitEnabled(): boolean {
    return false;
  }

  get clientConfig(): KafkaConnectionSettings {
    return this.toKafkaConfig();
  }

  get consumerConfig(): KafkaConsumerClientConfig {
    return this.toConsumerConfig();
  }

  toKafkaConfig(): KafkaConnectionSettings {
    return {
      clientId: this.clientId,
      brokers: [...this.brokers],
      connectionTimeout: this.connectionTimeoutMs,
      requestTimeout: this.requestTimeoutMs,
      retry: { ...this.retry },
    };
  }

  toClientConfig(): KafkaConnectionSettings {
    return this.toKafkaConfig();
  }

  toConsumerConfig(): KafkaConsumerClientConfig {
    return {
      groupId: this.groupId,
      sessionTimeout: this.sessionTimeoutMs,
      rebalanceTimeout: this.rebalanceTimeoutMs,
      heartbeatInterval: this.heartbeatIntervalMs,
      maxBytesPerPartition: this.maxBytesPerPartition,
      minBytes: this.minBytes,
      maxBytes: this.maxBytes,
      maxWaitTimeInMs: this.maxWaitTimeInMs,
      allowAutoTopicCreation: this.allowAutoTopicCreation,
      retry: { ...this.retry },
    };
  }

  toSubscription(): KafkaConsumerSubscriptionSettings {
    return { topic: this.topic, fromBeginning: this.fromBeginning };
  }

  toConsumerRunConfig(): KafkaConsumerRunSettings {
    return {
      autoCommit: false,
      partitionsConsumedConcurrently: this.partitionsConsumedConcurrently,
    };
  }

  toPrimitives(): KafkaConsumerSettingsSnapshot {
    return {
      clientId: this.clientId,
      brokers: [...this.brokers],
      groupId: this.groupId,
      topic: this.topic,
      fromBeginning: this.fromBeginning,
      autoCommit: this.autoCommit,
      sessionTimeoutMs: this.sessionTimeoutMs,
      heartbeatIntervalMs: this.heartbeatIntervalMs,
      rebalanceTimeoutMs: this.rebalanceTimeoutMs,
      maxBytesPerPartition: this.maxBytesPerPartition,
      minBytes: this.minBytes,
      maxBytes: this.maxBytes,
      maxWaitTimeInMs: this.maxWaitTimeInMs,
      partitionsConsumedConcurrently: this.partitionsConsumedConcurrently,
      allowAutoTopicCreation: this.allowAutoTopicCreation,
      retries: this.retries,
      retry: { ...this.retry },
    };
  }

  static fromEnvironment(
    environment?: ApiEnvironment | Record<string, unknown> | NodeJS.ProcessEnv,
    env: NodeJS.ProcessEnv = process.env,
  ): KafkaConsumerSettings {
    return new KafkaConsumerSettings(
      (environment ?? {}) as KafkaConsumerSettingsInput,
      env,
    );
  }

  static fromEnv(
    environment?: ApiEnvironment | Record<string, unknown> | NodeJS.ProcessEnv,
    env: NodeJS.ProcessEnv = process.env,
  ): KafkaConsumerSettings {
    return KafkaConsumerSettings.fromEnvironment(environment, env);
  }

  static resolve(
    value?: KafkaConsumerSettings | KafkaConsumerSettingsInput | ApiEnvironment | null,
  ): KafkaConsumerSettings {
    if (value instanceof KafkaConsumerSettings) {
      return value;
    }
    return KafkaConsumerSettings.fromEnvironment(
      (value ?? {}) as ApiEnvironment | Record<string, unknown>,
    );
  }
}

export function createKafkaConsumerSettings(
  environment?: ApiEnvironment | Record<string, unknown> | NodeJS.ProcessEnv,
  env: NodeJS.ProcessEnv = process.env,
): KafkaConsumerSettings {
  return KafkaConsumerSettings.fromEnvironment(environment, env);
}

export default KafkaConsumerSettings;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-producer-client.ts ===
import { Injectable, Logger, Optional } from '@nestjs/common';
import type { OnModuleDestroy } from '@nestjs/common';
import { Kafka } from 'kafkajs';
import type { Producer, ProducerRecord, RecordMetadata } from 'kafkajs';
import type { ApiEnvironment } from '../config/api-environment';
import { KafkaProducerSettings } from './kafka-producer-settings';

type KafkaMessage = ProducerRecord['messages'][number];

export interface KafkaProducerClientState {
  readonly connected: boolean;
  readonly connecting: boolean;
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly topic: string;
}

// El cliente se conecta de forma perezosa: el proceso puede arrancar aunque el
// broker no esté disponible y los reintentos se ejecutan fuera del arranque.
@Injectable()
export class KafkaProducerClient implements OnModuleDestroy {
  private readonly logger = new Logger(KafkaProducerClient.name);
  private readonly settings: KafkaProducerSettings;
  private kafka?: Kafka;
  private producer?: Producer;
  private connecting?: Promise<void>;
  private connected = false;
  private destroyed = false;
  private reconnectTimer?: NodeJS.Timeout;
  private reconnectAttempts = 0;

  constructor(@Optional() settings?: KafkaProducerSettings) {
    this.settings = KafkaProducerSettings.resolve(settings);
  }

  static fromEnvironment(
    environment?: ApiEnvironment,
    env?: NodeJS.ProcessEnv,
  ): KafkaProducerClient {
    return new KafkaProducerClient(KafkaProducerSettings.fromEnvironment(environment, env));
  }

  async connect(): Promise<void> {
    if (this.destroyed) {
      throw new Error('Kafka producer client has been destroyed.');
    }
    if (this.connected && this.producer) {
      return;
    }
    if (this.connecting) {
      return this.connecting;
    }
    const pending = this.openConnection();
    this.connecting = pending;
    void pending.then(
      () => {
        if (this.connecting === pending) {
          this.connecting = undefined;
        }
      },
      () => {
        if (this.connecting === pending) {
          this.connecting = undefined;
        }
      },
    );
    return pending;
  }

  async send(
    recordOrTopic: ProducerRecord | string,
    messages?: ProducerRecord['messages'],
  ): Promise<RecordMetadata[]> {
    const record = this.normalizeRecord(recordOrTopic, messages);
    const producer = await this.ensureConnected();
    const payload: ProducerRecord = {
      ...record,
      acks: record.acks ?? this.settings.acks,
      timeout: record.timeout ?? this.settings.requestTimeoutMs,
    };
    try {
      const metadata = await producer.send(payload);
      this.logger.debug(
        `Published ${payload.messages.length} Kafka message(s) to ${payload.topic}`,
      );
      return metadata;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Kafka producer send failed for topic ${payload.topic}: ${message}`);
      throw error;
    }
  }

  async publish(
    recordOrTopic: ProducerRecord | string,
    messages?: ProducerRecord['messages'],
  ): Promise<RecordMetadata[]> {
    return this.send(recordOrTopic, messages);
  }

  async produce(
    recordOrTopic: ProducerRecord | string,
    messages?: ProducerRecord['messages'],
  ): Promise<RecordMetadata[]> {
    return this.send(recordOrTopic, messages);
  }

  async sendBatch(
    batch: { topicMessages: ProducerRecord[] } | ProducerRecord[],
  ): Promise<RecordMetadata[]> {
    const records: ProducerRecord[] = Array.isArray(batch)
      ? batch
      : (batch as { topicMessages: ProducerRecord[] }).topicMessages;
    if (!Array.isArray(records) || records.length === 0) {
      throw new Error('Kafka producer batch must contain at least one record.');
    }
    const metadata: RecordMetadata[] = [];
    for (const record of records) {
      metadata.push(...(await this.send(record)));
    }
    return metadata;
  }

  isConnected(): boolean {
    return this.connected && this.producer !== undefined;
  }

  getState(): KafkaProducerClientState {
    return {
      connected: this.isConnected(),
      connecting: this.connecting !== undefined,
      clientId: this.settings.clientId,
      brokers: [...this.settings.brokers],
      topic: this.settings.topic,
    };
  }

  getSettings(): KafkaProducerSettings {
    return this.settings;
  }

  getProducer(): Producer | undefined {
    return this.producer;
  }

  async disconnect(): Promise<void> {
    this.clearReconnectTimer();
    const pending = this.connecting;
    if (pending) {
      try {
        await pending;
      } catch {
        // El fallo de conexión ya fue registrado por el intento en curso.
      }
    }
    this.clearReconnectTimer();
    const producer = this.producer;
    this.producer = undefined;
    this.connected = false;
    await this.safeDisconnect(producer);
  }

  async close(): Promise<void> {
    return this.disconnect();
  }

  async stop(): Promise<void> {
    return this.disconnect();
  }

  async onModuleDestroy(): Promise<void> {
    this.destroyed = true;
    await this.disconnect();
  }

  private async openConnection(): Promise<void> {
    let producer: Producer | undefined;
    try {
      const created = this.createProducer();
      producer = created;
      await created.connect();
      this.producer = created;
      this.connected = true;
      this.reconnectAttempts = 0;
      this.clearReconnectTimer();
      this.logger.log(
        `Kafka producer connected (clientId=${this.settings.clientId}, brokers=${this.settings.brokers.join(',')})`,
      );
    } catch (error) {
      this.connected = false;
      if (this.producer === producer) {
        this.producer = undefined;
      }
      await this.safeDisconnect(producer);
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Kafka producer connection failed: ${message}`);
      this.scheduleReconnect();
      throw error;
    }
  }

  private createProducer(): Producer {
    if (!this.kafka) {
      this.kafka = new Kafka(this.settings.toKafkaConfig());
    }
    return this.kafka.producer(this.settings.toProducerConfig());
  }

  private async ensureConnected(): Promise<Producer> {
    await this.connect();
    if (!this.producer || !this.connected) {
      throw new Error('Kafka producer is not connected.');
    }
    return this.producer;
  }

  private normalizeRecord(
    recordOrTopic: ProducerRecord | string,
    messages?: ProducerRecord['messages'],
  ): ProducerRecord {
    if (typeof recordOrTopic === 'string') {
      return this.buildRecord(recordOrTopic, messages);
    }
    if (recordOrTopic === null || typeof recordOrTopic !== 'object') {
      throw new Error('Kafka producer record must be an object or a topic name.');
    }
    const candidate = recordOrTopic as ProducerRecord & {
      messages?: unknown;
      topic?: unknown;
      acks?: unknown;
      timeout?: unknown;
      value?: unknown;
    };
    const rawMessages = candidate.messages ?? candidate.value;
    return this.buildRecord(candidate.topic, rawMessages, candidate.acks, candidate.timeout);
  }

  private buildRecord(
    topicValue: unknown,
    rawMessages: unknown,
    acks?: unknown,
    timeout?: unknown,
  ): ProducerRecord {
    const configuredTopic =
      typeof topicValue === 'string' && topicValue.trim().length > 0
        ? topicValue.trim()
        : this.settings.topic;
    if (typeof configuredTopic !== 'string' || configuredTopic.trim().length === 0) {
      throw new Error('Kafka topic is required to publish messages.');
    }
    const normalizedMessages = this.normalizeMessages(rawMessages);
    if (normalizedMessages.length === 0) {
      throw new Error(`Kafka topic ${configuredTopic} requires at least one message.`);
    }
    const record: ProducerRecord = {
      topic: configuredTopic,
      messages: normalizedMessages,
    };
    if (typeof acks === 'number') {
      record.acks = acks;
    }
    if (typeof timeout === 'number') {
      record.timeout = timeout;
    }
    return record;
  }

  private normalizeMessages(rawMessages: unknown): KafkaMessage[] {
    const values = Array.isArray(rawMessages)
      ? rawMessages
      : rawMessages === undefined || rawMessages === null
        ? []
        : [rawMessages];
    return values.map((value, index) => this.normalizeMessage(value, index));
  }

  private normalizeMessage(value: unknown, index: number): KafkaMessage {
    if (typeof value === 'string' || Buffer.isBuffer(value)) {
      return { value };
    }
    if (value instanceof Uint8Array) {
      return { value: Buffer.from(value) };
    }
    if (value === null || value === undefined) {
      throw new Error(`Kafka message at index ${index} is empty.`);
    }
    if (typeof value !== 'object') {
      return { value: String(value) };
    }
    const candidate = value as {
      key?: unknown;
      value?: unknown;
      payload?: unknown;
      body?: unknown;
      headers?: unknown;
      partition?: unknown;
      timestamp?: unknown;
    };
    const rawValue = candidate.value ?? candidate.payload ?? candidate.body;
    if (rawValue === undefined || rawValue === null) {
      throw new Error(`Kafka message at index ${index} does not contain a value.`);
    }
    let normalizedValue: string | Buffer;
    if (typeof rawValue === 'string' || Buffer.isBuffer(rawValue)) {
      normalizedValue = rawValue;
    } else if (rawValue instanceof Uint8Array) {
      normalizedValue = Buffer.from(rawValue);
    } else {
      const serialized = JSON.stringify(rawValue);
      normalizedValue = serialized === undefined ? String(rawValue) : serialized;
    }
    const message: KafkaMessage = { value: normalizedValue };
    if (typeof candidate.key === 'string' || Buffer.isBuffer(candidate.key)) {
      message.key = candidate.key;
    } else if (candidate.key instanceof Uint8Array) {
      message.key = Buffer.from(candidate.key);
    } else if (candidate.key !== undefined && candidate.key !== null) {
      message.key = String(candidate.key);
    }
    if (candidate.headers !== null && typeof candidate.headers === 'object') {
      message.headers = candidate.headers as KafkaMessage['headers'];
    }
    if (typeof candidate.partition === 'number') {
      message.partition = candidate.partition;
    }
    if (typeof candidate.timestamp === 'string') {
      message.timestamp = candidate.timestamp;
    }
    return message;
  }

  private scheduleReconnect(): void {
    if (this.destroyed || this.connected || this.reconnectTimer) {
      return;
    }
    const delay = Math.min(1000 * 2 ** Math.min(this.reconnectAttempts, 5), 30000);
    this.reconnectAttempts = Math.min(this.reconnectAttempts + 1, 10);
    const timer = setTimeout(() => {
      if (this.reconnectTimer === timer) {
        this.reconnectTimer = undefined;
      }
      if (this.destroyed || this.connected) {
        return;
      }
      void this.connect().catch(() => undefined);
    }, delay);
    timer.unref?.();
    this.reconnectTimer = timer;
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = undefined;
    }
  }

  private async safeDisconnect(producer: Producer | undefined): Promise<void> {
    if (!producer) {
      return;
    }
    try {
      await producer.disconnect();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.debug(`Kafka producer disconnect completed with a warning: ${message}`);
    }
  }
}

export default KafkaProducerClient;

// === ARCHIVO: api/src/infrastructure/kafka/logging-order-status-event-error-reporter.ts ===
import { Logger } from '@nestjs/common';
import { OrderStatusConsumptionError } from '../../domain/errors/order-status-consumption.error';
import { OrderStatusEventErrorReporter } from '../../domain/ports/order-status-event-error-reporter.port';

type UnknownRecord = Record<string, unknown>;

export interface ConsumptionErrorLogger {
  error(entry: unknown): void;
}

export interface LoggingOrderStatusEventErrorReporterOptions {
  logger?: ConsumptionErrorLogger;
  context?: string;
}

const DEFAULT_LOGGER_CONTEXT = 'OrderStatusConsumer';
const DEFAULT_ERROR_CODE = 'ORDER_STATUS_CONSUMPTION_ERROR';
const SENSITIVE_FIELD = /(password|secret|token|authorization|credential)/i;

function isObjectLike(value: unknown): value is object {
  return (
    (typeof value === 'object' && value !== null) || typeof value === 'function'
  );
}

function asRecord(value: unknown): UnknownRecord {
  return isObjectLike(value) ? (value as UnknownRecord) : {};
}

function readMember(source: unknown, key: string): unknown {
  if (!isObjectLike(source)) {
    return undefined;
  }

  let current: unknown = source;
  while (current !== null && current !== undefined && current !== Object.prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(current, key);
    if (descriptor) {
      if ('value' in descriptor) {
        return descriptor.value;
      }
      if (descriptor.get) {
        try {
          return descriptor.get.call(source);
        } catch {
          return undefined;
        }
      }
    }
    current = Object.getPrototypeOf(current);
  }

  return undefined;
}

function toText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : undefined;
  }
  if (typeof value === 'number' || typeof value === 'bigint') {
    return String(value);
  }
  return undefined;
}

function firstText(...values: unknown[]): string | undefined {
  for (const value of values) {
    const text = toText(value);
    if (text !== undefined) {
      return text;
    }
  }
  return undefined;
}

function toInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : undefined;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isInteger(parsed) ? parsed : undefined;
  }
  return undefined;
}

function firstRecord(...values: unknown[]): UnknownRecord | undefined {
  for (const value of values) {
    if (isObjectLike(value) && !Array.isArray(value) && !(value instanceof Error)) {
      return value as UnknownRecord;
    }
  }
  return undefined;
}

function normalizeValue(
  value: unknown,
  depth = 0,
  seen = new WeakSet<object>(),
): unknown {
  if (
    value === undefined ||
    value === null ||
    typeof value === 'boolean' ||
    typeof value === 'number'
  ) {
    return value;
  }
  if (typeof value === 'bigint') {
    return value.toString();
  }
  if (typeof value === 'string') {
    return value.length > 4000 ? `${value.slice(0, 4000)}…` : value;
  }
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value.toISOString() : String(value);
  }
  if (Buffer.isBuffer(value)) {
    return {
      type: 'Buffer',
      size: value.length,
      text: value.toString('utf8').slice(0, 1000),
    };
  }
  if (value instanceof Error) {
    return compact({
      name: value.name,
      message: value.message,
      stack: value.stack,
      code: toText(readMember(value, 'code')),
      cause: normalizeValue(readMember(value, 'cause'), depth + 1, seen),
    });
  }
  if (!isObjectLike(value)) {
    return String(value);
  }
  if (seen.has(value)) {
    return '[Circular]';
  }
  if (depth >= 3) {
    return '[Object]';
  }

  seen.add(value);

  if (Array.isArray(value)) {
    return value
      .slice(0, 25)
      .map((item) => normalizeValue(item, depth + 1, seen));
  }

  const normalized: UnknownRecord = {};
  for (const [key, entry] of Object.entries(asRecord(value)).slice(0, 40)) {
    if (SENSITIVE_FIELD.test(key)) {
      normalized[key] = '[REDACTED]';
      continue;
    }
    normalized[key] = normalizeValue(entry, depth + 1, seen);
  }
  return normalized;
}

function compact(values: UnknownRecord): UnknownRecord {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  );
}

function messageOf(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return (
    firstText(readMember(error, 'message'), readMember(error, 'reason')) ??
    'Error desconocido durante el consumo.'
  );
}

/**
 * Adaptador de observabilidad para errores de consumo. Construye una entrada
 * plana y serializable para que los campos de correlación de Kafka queden
 * disponibles sin acoplar el dominio al formato del logger.
 */
export class LoggingOrderStatusEventErrorReporter
  implements OrderStatusEventErrorReporter
{
  private readonly logger: ConsumptionErrorLogger;
  private readonly context: string;

  constructor(logger?: ConsumptionErrorLogger, context?: string);
  constructor(context?: string, logger?: ConsumptionErrorLogger);
  constructor(options?: LoggingOrderStatusEventErrorReporterOptions);
  constructor(
    loggerOrContextOrOptions:
      | ConsumptionErrorLogger
      | string
      | LoggingOrderStatusEventErrorReporterOptions = {},
    contextOrLogger: string | ConsumptionErrorLogger = DEFAULT_LOGGER_CONTEXT,
  ) {
    let logger: ConsumptionErrorLogger | undefined;
    let context = DEFAULT_LOGGER_CONTEXT;

    if (typeof loggerOrContextOrOptions === 'string') {
      context = loggerOrContextOrOptions;
      if (typeof contextOrLogger !== 'string') {
        logger = contextOrLogger;
      }
    } else if (
      isObjectLike(loggerOrContextOrOptions) &&
      typeof readMember(loggerOrContextOrOptions, 'error') === 'function'
    ) {
      logger = loggerOrContextOrOptions as ConsumptionErrorLogger;
      if (typeof contextOrLogger === 'string') {
        context = contextOrLogger;
      }
    } else {
      const options = loggerOrContextOrOptions as LoggingOrderStatusEventErrorReporterOptions;
      logger = options.logger;
      context = options.context ?? context;
    }

    this.context = context;
    this.logger = logger ?? new Logger(context);
  }

  async report(
    error: OrderStatusConsumptionError,
    context?: unknown,
    ...details: unknown[]
  ): Promise<void> {
    const entry = this.buildEntry(error, context, details);
    this.logger.error(entry);
  }

  async reportError(
    error: OrderStatusConsumptionError,
    context?: unknown,
    ...details: unknown[]
  ): Promise<void> {
    await this.report(error, context, ...details);
  }

  async reportConsumptionError(
    error: OrderStatusConsumptionError,
    context?: unknown,
    ...details: unknown[]
  ): Promise<void> {
    await this.report(error, context, ...details);
  }

  private buildEntry(
    error: OrderStatusConsumptionError,
    context: unknown,
    details: unknown[],
  ): UnknownRecord {
    const errorRecord = asRecord(error);
    const contextRecord = asRecord(context);
    const errorContext = firstRecord(
      readMember(error, 'context'),
      readMember(error, 'details'),
    );
    const metadata = firstRecord(
      readMember(error, 'metadata'),
      readMember(errorContext, 'metadata'),
      readMember(contextRecord, 'metadata'),
    );
    const kafkaMessage = firstRecord(
      readMember(contextRecord, 'message'),
      readMember(contextRecord, 'kafkaMessage'),
      readMember(errorContext, 'message'),
    );

    const name =
      firstText(readMember(error, 'name'), errorRecord.name) ??
      'OrderStatusConsumptionError';
    const message = messageOf(error);
    const code =
      firstText(readMember(error, 'code'), errorRecord.code) ??
      DEFAULT_ERROR_CODE;
    const stack =
      error instanceof Error
        ? error.stack
        : firstText(readMember(error, 'stack'));

    const topic = firstText(
      readMember(contextRecord, 'topic'),
      readMember(kafkaMessage, 'topic'),
      readMember(errorContext, 'topic'),
      readMember(metadata, 'topic'),
    );
    const partition =
      toInteger(readMember(contextRecord, 'partition')) ??
      toInteger(readMember(kafkaMessage, 'partition')) ??
      toInteger(readMember(errorContext, 'partition')) ??
      toInteger(readMember(metadata, 'partition'));
    const offset = firstText(
      readMember(contextRecord, 'offset'),
      readMember(kafkaMessage, 'offset'),
      readMember(errorContext, 'offset'),
      readMember(metadata, 'offset'),
    );
    const eventId = firstText(
      readMember(contextRecord, 'eventId'),
      readMember(errorContext, 'eventId'),
      readMember(metadata, 'eventId'),
    );
    const orderId = firstText(
      readMember(contextRecord, 'orderId'),
      readMember(errorContext, 'orderId'),
      readMember(metadata, 'orderId'),
    );
    const operation = firstText(
      readMember(contextRecord, 'operation'),
      readMember(errorContext, 'operation'),
      readMember(metadata, 'operation'),
    );
    const key =
      readMember(contextRecord, 'key') ??
      readMember(kafkaMessage, 'key') ??
      readMember(errorContext, 'key');
    const rawMessage =
      readMember(contextRecord, 'rawMessage') ??
      readMember(contextRecord, 'payload') ??
      readMember(kafkaMessage, 'value');
    const cause = readMember(error, 'cause') ?? errorRecord.cause;

    return compact({
      timestamp: new Date().toISOString(),
      level: 'error',
      event: 'order_status_consumption_failed',
      component: this.context,
      message,
      code,
      errorName: name,
      operation,
      topic,
      partition,
      offset,
      key: normalizeValue(key),
      eventId,
      orderId,
      stack,
      cause: normalizeValue(cause),
      error: compact({ name, message, code, stack }),
      metadata: normalizeValue(metadata),
      context: normalizeValue(context),
      rawMessage: normalizeValue(rawMessage),
      details: details.length > 0 ? normalizeValue(details) : undefined,
    });
  }
}

export default LoggingOrderStatusEventErrorReporter;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-topic-provisioner.ts ===
import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import { ApiEnvironment } from '../config/api-environment';
import { KafkaProducerClient } from './kafka-producer-client';

type UnknownRecord = Record<string, unknown>;

export const KAFKA_TOPIC_PROVISIONER_LOGGER = Symbol(
  'KAFKA_TOPIC_PROVISIONER_LOGGER',
);

export const DEFAULT_KAFKA_ORDER_STATUS_TOPIC = 'order-status-events';
export const DEFAULT_KAFKA_TOPIC_PARTITIONS = 3;
export const DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR = 1;

export interface KafkaTopicConfigEntry {
  name: string;
  value: string;
}

export interface KafkaTopicProvisionerLogger {
  log?(entry: unknown): void;
  warn?(entry: unknown): void;
  error?(entry: unknown, ...optionalParams: unknown[]): void;
  debug?(entry: unknown): void;
}

export interface KafkaTopicProvisioningOptions {
  topic?: string;
  numPartitions?: number;
  partitions?: number;
  replicationFactor?: number;
  configEntries?:
    | KafkaTopicConfigEntry[]
    | Array<{ name?: string; key?: string; value: unknown }>
    | Record<string, unknown>;
  waitForLeaders?: boolean;
  timeout?: number;
}

export interface ResolvedKafkaTopicSettings {
  topic: string;
  numPartitions: number;
  replicationFactor: number;
  configEntries: KafkaTopicConfigEntry[];
  waitForLeaders: boolean;
  timeout: number;
}

interface BoundMethod {
  owner: object;
  name: string;
  fn: (...args: unknown[]) => unknown;
  invoke: (...args: unknown[]) => unknown;
}

interface ResolvedAdmin {
  admin: unknown;
  owned: boolean;
}

export class KafkaTopicProvisioningError extends Error {
  readonly code = 'KAFKA_TOPIC_PROVISIONING_FAILED';
  readonly topic?: string;
  readonly cause?: unknown;

  constructor(
    message: string,
    options: { topic?: string; cause?: unknown } = {},
  ) {
    super(message);
    this.name = 'KafkaTopicProvisioningError';
    this.topic = options.topic;
    this.cause = options.cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

function isObjectLike(value: unknown): value is object {
  return (
    (typeof value === 'object' && value !== null) || typeof value === 'function'
  );
}

function readMember(source: unknown, key: string): unknown {
  if (!isObjectLike(source)) {
    return undefined;
  }

  let current: unknown = source;
  while (current !== null && current !== undefined && current !== Object.prototype) {
    const descriptor = Object.getOwnPropertyDescriptor(current, key);
    if (descriptor) {
      if ('value' in descriptor) {
        return descriptor.value;
      }
      if (descriptor.get) {
        try {
          return descriptor.get.call(source);
        } catch {
          return undefined;
        }
      }
    }
    current = Object.getPrototypeOf(current);
  }

  return undefined;
}

function findMethod(target: unknown, names: string[]): BoundMethod | undefined {
  if (!isObjectLike(target)) {
    return undefined;
  }

  let current: unknown = target;
  while (current !== null && current !== undefined && current !== Object.prototype) {
    for (const name of names) {
      const descriptor = Object.getOwnPropertyDescriptor(current, name);
      if (!descriptor) {
        continue;
      }

      let candidate: unknown;
      if ('value' in descriptor) {
        candidate = descriptor.value;
      } else if (descriptor.get) {
        try {
          candidate = descriptor.get.call(target);
        } catch {
          candidate = undefined;
        }
      }

      if (typeof candidate === 'function') {
        const fn = candidate as (...args: unknown[]) => unknown;
        return {
          owner: target,
          name,
          fn,
          invoke: (...args: unknown[]) => fn.apply(target, args),
        };
      }
    }
    current = Object.getPrototypeOf(current);
  }

  return undefined;
}

function toText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const normalized = value.trim();
    return normalized.length > 0 ? normalized : undefined;
  }
  if (typeof value === 'number' || typeof value === 'bigint') {
    return String(value);
  }
  return undefined;
}

function firstText(...values: unknown[]): string | undefined {
  for (const value of values) {
    const text = toText(value);
    if (text !== undefined) {
      return text;
    }
  }
  return undefined;
}

function toInteger(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : undefined;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isInteger(parsed) ? parsed : undefined;
  }
  return undefined;
}

function firstInteger(...values: unknown[]): number | undefined {
  for (const value of values) {
    const parsed = toInteger(value);
    if (parsed !== undefined) {
      return parsed;
    }
  }
  return undefined;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return (
    firstText(
      readMember(error, 'message'),
      readMember(error, 'reason'),
      typeof error === 'string' ? error : undefined,
    ) ?? 'Error desconocido del cliente Kafka.'
  );
}

function isPromiseLike(value: unknown): value is Promise<unknown> {
  return (
    isObjectLike(value) &&
    typeof readMember(value, 'then') === 'function' &&
    typeof readMember(value, 'catch') === 'function'
  );
}

function hasAdminCapabilities(value: unknown): boolean {
  return (
    findMethod(value, [
      'createTopics',
      'createTopic',
      'listTopics',
      'fetchTopicMetadata',
      'createPartitions',
    ]) !== undefined
  );
}

function looksLikeEnvironment(value: unknown): boolean {
  if (!isObjectLike(value)) {
    return false;
  }

  const directMarkers = [
    'kafkaBrokers',
    'kafkaOrderStatusTopic',
    'orderStatusTopic',
    'consumerGroupId',
    'corsOrigin',
    'port',
    'brokers',
  ];
  if (directMarkers.some((key) => readMember(value, key) !== undefined)) {
    return true;
  }

  const kafka = readMember(value, 'kafka');
  return (
    isObjectLike(kafka) &&
    ['brokers', 'topic', 'orderStatusTopic', 'consumerGroupId'].some(
      (key) => readMember(kafka, key) !== undefined,
    )
  );
}

function looksLikeProducerClient(value: unknown): boolean {
  if (!isObjectLike(value)) {
    return false;
  }

  if (
    findMethod(value, [
      'send',
      'getProducer',
      'getAdmin',
      'createAdmin',
      'ensureTopic',
      'createTopics',
    ]) !== undefined
  ) {
    return true;
  }

  return (
    readMember(value, 'producer') !== undefined ||
    readMember(value, 'admin') !== undefined
  );
}

function normalizeConfigEntries(value: unknown): KafkaTopicConfigEntry[] {
  let source = value;

  if (typeof source === 'string' && source.trim().length > 0) {
    try {
      source = JSON.parse(source);
    } catch {
      return [];
    }
  }

  if (Array.isArray(source)) {
    const entries: KafkaTopicConfigEntry[] = [];
    for (const item of source) {
      const name = firstText(
        readMember(item, 'name'),
        readMember(item, 'key'),
      );
      const entryValue = readMember(item, 'value');
      if (name !== undefined && entryValue !== undefined) {
        entries.push({ name, value: String(entryValue) });
      }
    }
    return entries;
  }

  if (isObjectLike(source)) {
    return Object.entries(source as UnknownRecord)
      .filter(([, entryValue]) => entryValue !== undefined)
      .map(([name, entryValue]) => ({ name, value: String(entryValue) }));
  }

  return [];
}

function extractTopicNames(value: unknown): string[] | undefined {
  if (Array.isArray(value)) {
    const names: string[] = [];
    for (const item of value) {
      const name = firstText(
        typeof item === 'string' ? item : undefined,
        readMember(item, 'name'),
        readMember(item, 'topic'),
      );
      if (name !== undefined) {
        names.push(name);
      }
    }
    return names;
  }

  if (!isObjectLike(value)) {
    return undefined;
  }

  const topics = readMember(value, 'topics');
  if (topics !== undefined && topics !== value) {
    return extractTopicNames(topics);
  }

  const directName = firstText(
    readMember(value, 'name'),
    readMember(value, 'topic'),
  );
  return directName !== undefined ? [directName] : undefined;
}

function findTopicMetadata(
  value: unknown,
  topic: string,
): UnknownRecord | undefined {
  const topics = Array.isArray(value)
    ? value
    : readMember(value, 'topics');

  if (!Array.isArray(topics)) {
    return undefined;
  }

  for (const item of topics) {
    const name = firstText(
      readMember(item, 'name'),
      readMember(item, 'topic'),
    );
    if (name === topic && isObjectLike(item)) {
      return item as UnknownRecord;
    }
  }

  return undefined;
}

function isAlreadyExistsError(error: unknown): boolean {
  const code = readMember(error, 'code');
  const type = firstText(readMember(error, 'type'));
  const message = errorMessage(error).toLowerCase();

  return (
    code === 36 ||
    code === 'TOPIC_ALREADY_EXISTS' ||
    type === 'TOPIC_ALREADY_EXISTS' ||
    message.includes('already exists') ||
    message.includes('topic_already_exists')
  );
}

function isUnknownTopicError(error: unknown): boolean {
  const code = readMember(error, 'code');
  const type = firstText(readMember(error, 'type'));
  const message = errorMessage(error).toLowerCase();

  return (
    code === 3 ||
    code === 'UNKNOWN_TOPIC_OR_PARTITION' ||
    type === 'UNKNOWN_TOPIC_OR_PARTITION' ||
    message.includes('unknown topic') ||
    message.includes('does not exist') ||
    message.includes('unknown_topic_or_partition')
  );
}

/**
 * Provisionamiento idempotente del topic. La operación se expone para ser
 * invocada explícitamente o desde un arranque en segundo plano: nunca bloquea
 * el bootstrap ni propaga una caída del broker al proceso principal.
 */
@Injectable()
export class KafkaTopicProvisioner
  implements OnModuleInit, OnApplicationBootstrap
{
  private readonly environment: ApiEnvironment;
  private readonly producerClient: KafkaProducerClient;
  private readonly logger: KafkaTopicProvisionerLogger;
  private backgroundProvisioningStarted = false;

  constructor(
    environment: ApiEnvironment,
    producerClient: KafkaProducerClient,
    @Optional()
    @Inject(KAFKA_TOPIC_PROVISIONER_LOGGER)
    logger?: KafkaTopicProvisionerLogger,
  ) {
    let resolvedEnvironment = environment;
    let resolvedClient = producerClient;

    const firstIsEnvironment = looksLikeEnvironment(environment);
    const secondIsEnvironment = looksLikeEnvironment(producerClient);

    if (!firstIsEnvironment && secondIsEnvironment) {
      resolvedEnvironment = producerClient as unknown as ApiEnvironment;
      resolvedClient = environment as unknown as KafkaProducerClient;
    } else if (
      !firstIsEnvironment &&
      !secondIsEnvironment &&
      looksLikeProducerClient(environment) &&
      !looksLikeProducerClient(producerClient)
    ) {
      resolvedEnvironment = producerClient as unknown as ApiEnvironment;
      resolvedClient = environment as unknown as KafkaProducerClient;
    }

    this.environment = resolvedEnvironment;
    this.producerClient = resolvedClient;
    this.logger = logger ?? new Logger(KafkaTopicProvisioner.name);
  }

  onModuleInit(): void {
    this.startBackgroundProvisioning();
  }

  onApplicationBootstrap(): void {
    this.startBackgroundProvisioning();
  }

  async ensureTopic(
    options?: KafkaTopicProvisioningOptions | string,
    numPartitions?: number,
    replicationFactor?: number,
  ): Promise<void> {
    const settings = this.resolveSettings(
      options,
      numPartitions,
      replicationFactor,
    );
    let resolvedAdmin: ResolvedAdmin | undefined;

    try {
      resolvedAdmin = await this.resolveAdmin();

      if (!resolvedAdmin) {
        const provisionedByClient =
          await this.tryProvisionThroughClient(settings);
        if (provisionedByClient) {
          return;
        }
        throw new Error(
          'El cliente Kafka no expone una API de administración ni una operación de provisionamiento.',
        );
      }

      await this.provisionWithAdmin(resolvedAdmin.admin, settings);
    } catch (error) {
      if (error instanceof KafkaTopicProvisioningError) {
        throw error;
      }
      throw new KafkaTopicProvisioningError(
        `No fue posible asegurar el topic ${settings.topic}: ${errorMessage(error)}`,
        { topic: settings.topic, cause: error },
      );
    } finally {
      if (resolvedAdmin?.owned) {
        await this.disconnectAdmin(resolvedAdmin.admin);
      }
    }
  }

  async provision(
    options?: KafkaTopicProvisioningOptions | string,
    numPartitions?: number,
    replicationFactor?: number,
  ): Promise<void> {
    await this.ensureTopic(options, numPartitions, replicationFactor);
  }

  async provisionTopic(
    options?: KafkaTopicProvisioningOptions | string,
    numPartitions?: number,
    replicationFactor?: number,
  ): Promise<void> {
    await this.ensureTopic(options, numPartitions, replicationFactor);
  }

  async ensureTopicExists(
    options?: KafkaTopicProvisioningOptions | string,
    numPartitions?: number,
    replicationFactor?: number,
  ): Promise<void> {
    await this.ensureTopic(options, numPartitions, replicationFactor);
  }

  async ensureConfiguredTopic(): Promise<void> {
    await this.ensureTopic();
  }

  getTopicSettings(): ResolvedKafkaTopicSettings {
    return this.resolveSettings();
  }

  private startBackgroundProvisioning(): void {
    if (this.backgroundProvisioningStarted) {
      return;
    }
    this.backgroundProvisioningStarted = true;

    if (!this.isStartupProvisioningEnabled()) {
      return;
    }

    void this.ensureTopic().catch((error: unknown) => {
      this.writeLog('warn', {
        timestamp: new Date().toISOString(),
        level: 'warn',
        message:
          'El provisionamiento en segundo plano del topic Kafka no pudo completarse.',
        topic: this.safeTopicName(),
        error: errorMessage(error),
      });
    });
  }

  private isStartupProvisioningEnabled(): boolean {
    const configured =
      readMember(this.environment, 'kafkaTopicProvisionOnStartup') ??
      readMember(this.environment, 'provisionTopicOnStartup') ??
      process.env.KAFKA_TOPIC_PROVISION_ON_STARTUP ??
      process.env.KAFKA_PROVISION_TOPIC_ON_STARTUP;

    return !(
      configured === false ||
      configured === 'false' ||
      configured === '0'
    );
  }

  private safeTopicName(): string {
    try {
      return this.resolveSettings().topic;
    } catch {
      return DEFAULT_KAFKA_ORDER_STATUS_TOPIC;
    }
  }

  private resolveSettings(
    options?: KafkaTopicProvisioningOptions | string,
    partitionOverride?: number,
    replicationOverride?: number,
  ): ResolvedKafkaTopicSettings {
    const optionRecord =
      typeof options === 'object' && options !== null ? options : undefined;

    const topic =
      firstText(
        typeof options === 'string' ? options : undefined,
        optionRecord?.topic,
        this.readEnvironmentValue(
          'kafkaOrderStatusTopic',
          'orderStatusTopic',
          'orderStatusEventsTopic',
          'topic',
        ),
        process.env.KAFKA_ORDER_STATUS_TOPIC,
      ) ?? DEFAULT_KAFKA_ORDER_STATUS_TOPIC;

    const numPartitions =
      firstInteger(
        partitionOverride,
        optionRecord?.numPartitions,
        optionRecord?.partitions,
        this.readEnvironmentValue(
          'kafkaOrderStatusTopicPartitions',
          'orderStatusTopicPartitions',
          'topicPartitions',
          'partitions',
        ),
        process.env.KAFKA_ORDER_STATUS_TOPIC_PARTITIONS,
      ) ?? DEFAULT_KAFKA_TOPIC_PARTITIONS;

    const replicationFactor =
      firstInteger(
        replicationOverride,
        optionRecord?.replicationFactor,
        this.readEnvironmentValue(
          'kafkaOrderStatusTopicReplicationFactor',
          'orderStatusTopicReplicationFactor',
          'topicReplicationFactor',
          'replicationFactor',
        ),
        process.env.KAFKA_ORDER_STATUS_TOPIC_REPLICATION_FACTOR,
      ) ?? DEFAULT_KAFKA_TOPIC_REPLICATION_FACTOR;

    if (numPartitions < 1) {
      throw new RangeError('numPartitions debe ser un entero mayor que cero.');
    }
    if (replicationFactor < 1) {
      throw new RangeError(
        'replicationFactor debe ser un entero mayor que cero.',
      );
    }

    const configuredEntries =
      optionRecord?.configEntries ??
      this.readEnvironmentValue(
        'kafkaOrderStatusTopicConfig',
        'topicConfigEntries',
        'configEntries',
      ) ??
      process.env.KAFKA_ORDER_STATUS_TOPIC_CONFIG;

    const timeout =
      firstInteger(
        optionRecord?.timeout,
        this.readEnvironmentValue('kafkaTopicProvisionTimeout'),
        process.env.KAFKA_TOPIC_PROVISION_TIMEOUT,
      ) ?? 30000;

    if (timeout < 1) {
      throw new RangeError('timeout debe ser un entero mayor que cero.');
    }

    return {
      topic,
      numPartitions,
      replicationFactor,
      configEntries: normalizeConfigEntries(configuredEntries),
      waitForLeaders: optionRecord?.waitForLeaders !== false,
      timeout,
    };
  }

  private readEnvironmentValue(...keys: string[]): unknown {
    const root = this.environment as unknown;
    const nestedSources = [
      readMember(root, 'kafka'),
      readMember(root, 'config'),
      readMember(root, 'kafkaConfig'),
    ];

    for (const key of keys) {
      const direct = readMember(root, key);
      if (direct !== undefined) {
        return direct;
      }

      for (const source of nestedSources) {
        const nested = readMember(source, key);
        if (nested !== undefined) {
          return nested;
        }
      }
    }

    return undefined;
  }

  private async resolveAdmin(): Promise<ResolvedAdmin | undefined> {
    const client = this.producerClient as unknown;
    if (!isObjectLike(client)) {
      return undefined;
    }

    for (const methodName of ['createAdmin', 'getAdmin', 'admin']) {
      const factory = findMethod(client, [methodName]);
      if (!factory) {
        continue;
      }

      try {
        const candidate = await factory.invoke();
        const admin = this.unwrapAdmin(candidate);
        if (admin !== undefined) {
          return { admin, owned: true };
        }
      } catch {
        // Se intenta la siguiente forma de obtener el administrador.
      }
    }

    if (hasAdminCapabilities(client)) {
      const isProducer =
        findMethod(client, ['send', 'getProducer']) !== undefined;
      return { admin: client, owned: !isProducer };
    }

    const directAdmin = this.unwrapAdmin(readMember(client, 'admin'));
    if (directAdmin !== undefined) {
      return { admin: directAdmin, owned: true };
    }

    const candidates: unknown[] = [
      readMember(client, 'kafka'),
      readMember(client, 'kafkaClient'),
      readMember(client, 'client'),
      readMember(client, 'connection'),
      readMember(client, 'kafkaAdmin'),
    ];

    for (const methodName of [
      'getKafka',
      'getKafkaClient',
      'getClient',
      'getConnection',
    ]) {
      const getter = findMethod(client, [methodName]);
      if (!getter) {
        continue;
      }
      try {
        candidates.push(await getter.invoke());
      } catch {
        // Un getter no disponible no invalida las demás alternativas.
      }
    }

    const visited = new Set<unknown>();
    for (const candidate of candidates) {
      if (!isObjectLike(candidate) || visited.has(candidate)) {
        continue;
      }
      visited.add(candidate);

      if (hasAdminCapabilities(candidate)) {
        return { admin: candidate, owned: true };
      }

      const adminFactory = findMethod(candidate, ['admin']);
      if (!adminFactory) {
        continue;
      }

      try {
        const admin = this.unwrapAdmin(await adminFactory.invoke());
        if (admin !== undefined) {
          return { admin, owned: true };
        }
      } catch {
        // Se continúa con el siguiente candidato.
      }
    }

    return undefined;
  }

  private unwrapAdmin(candidate: unknown): unknown | undefined {
    if (candidate === undefined || candidate === null) {
      return undefined;
    }
    if (hasAdminCapabilities(candidate)) {
      return candidate;
    }

    const nested = readMember(candidate, 'admin');
    return hasAdminCapabilities(nested) ? nested : undefined;
  }

  private async tryProvisionThroughClient(
    settings: ResolvedKafkaTopicSettings,
  ): Promise<boolean> {
    const client = this.producerClient as unknown;
    const method = findMethod(client, [
      'ensureTopic',
      'provisionTopic',
      'createTopicIfNotExists',
      'createTopic',
    ]);

    if (!method) {
      return false;
    }

    const topicConfiguration = {
      topic: settings.topic,
      numPartitions: settings.numPartitions,
      replicationFactor: settings.replicationFactor,
      configEntries: settings.configEntries,
    };

    let result: unknown;
    if (method.name === 'createTopic' && method.fn.length <= 1) {
      result = await method.invoke(topicConfiguration);
    } else if (method.fn.length >= 2) {
      result = await method.invoke(
        settings.topic,
        settings.numPartitions,
        settings.replicationFactor,
      );
    } else {
      result = await method.invoke(settings.topic);
    }

    if (result === false) {
      throw new Error(
        `El cliente Kafka no confirmó el provisionamiento de ${settings.topic}.`,
      );
    }

    this.writeLog('log', {
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'Topic Kafka asegurado mediante el cliente.',
      topic: settings.topic,
      operation: method.name,
    });
    return true;
  }

  private async provisionWithAdmin(
    admin: unknown,
    settings: ResolvedKafkaTopicSettings,
  ): Promise<void> {
    const connect = findMethod(admin, ['connect']);
    if (connect) {
      await connect.invoke();
    }

    const exists = await this.topicExists(admin, settings.topic);
    if (!exists) {
      await this.createTopic(admin, settings);
      this.writeLog('log', {
        timestamp: new Date().toISOString(),
        level: 'info',
        message: 'Topic Kafka creado.',
        topic: settings.topic,
        partitions: settings.numPartitions,
        replicationFactor: settings.replicationFactor,
      });
      return;
    }

    await this.ensureExistingConfiguration(admin, settings);
    this.writeLog('log', {
      timestamp: new Date().toISOString(),
      level: 'info',
      message: 'El topic Kafka ya existe; configuración verificada.',
      topic: settings.topic,
    });
  }

  private async topicExists(
    admin: unknown,
    topic: string,
  ): Promise<boolean> {
    const listTopics = findMethod(admin, ['listTopics']);
    if (listTopics) {
      const result = await listTopics.invoke();
      const names = extractTopicNames(result);
      if (names !== undefined) {
        return names.includes(topic);
      }
    }

    const metadataMethod = findMethod(admin, [
      'fetchTopicMetadata',
      'describeTopics',
    ]);
    if (!metadataMethod) {
      return false;
    }

    try {
      const metadata = await metadataMethod.invoke({ topics: [topic] });
      return findTopicMetadata(metadata, topic) !== undefined;
    } catch (error) {
      if (isUnknownTopicError(error)) {
        return false;
      }
      throw error;
    }
  }

  private async createTopic(
    admin: unknown,
    settings: ResolvedKafkaTopicSettings,
  ): Promise<void> {
    const topicConfiguration = {
      topic: settings.topic,
      numPartitions: settings.numPartitions,
      replicationFactor: settings.replicationFactor,
      configEntries: settings.configEntries,
    };

    const createTopics = findMethod(admin, ['createTopics']);
    if (!createTopics) {
      const createTopic = findMethod(admin, ['createTopic']);
      if (!createTopic) {
        throw new Error(
          'La API de administración no permite crear topics.',
        );
      }
      await createTopic.invoke(topicConfiguration);
      return;
    }

    try {
      const result = await createTopics.invoke({
        topics: [topicConfiguration],
        waitForLeaders: settings.waitForLeaders,
        timeout: settings.timeout,
      });

      if (result === false) {
        throw new Error(
          `El broker no confirmó la creación de ${settings.topic}.`,
        );
      }

      const topicErrors = readMember(result, 'topicErrors');
      if (Array.isArray(topicErrors)) {
        for (const topicError of topicErrors) {
          const error = readMember(topicError, 'error');
          const code = readMember(error, 'code');
          if (
            error !== undefined &&
            error !== null &&
            code !== undefined &&
            code !== 0 &&
            code !== '0'
          ) {
            if (isAlreadyExistsError(error)) {
              return;
            }
            throw new Error(errorMessage(error));
          }
        }
      }
    } catch (error) {
      if (isAlreadyExistsError(error)) {
        return;
      }
      throw error;
    }
  }

  private async ensureExistingConfiguration(
    admin: unknown,
    settings: ResolvedKafkaTopicSettings,
  ): Promise<void> {
    const metadataMethod = findMethod(admin, ['fetchTopicMetadata']);
    if (!metadataMethod) {
      return;
    }

    let metadataResult: unknown;
    try {
      metadataResult = await metadataMethod.invoke({
        topics: [settings.topic],
      });
    } catch (error) {
      this.writeLog('warn', {
        timestamp: new Date().toISOString(),
        level: 'warn',
        message:
          'No fue posible inspeccionar la configuración actual del topic.',
        topic: settings.topic,
        error: errorMessage(error),
      });
      return;
    }

    const metadata = findTopicMetadata(metadataResult, settings.topic);
    if (!metadata) {
      return;
    }

    const partitionMetadata =
      readMember(metadata, 'partitions') ??
      readMember(metadata, 'partitionMetadata');
    const currentPartitions = Array.isArray(partitionMetadata)
      ? partitionMetadata.length
      : firstInteger(
          readMember(metadata, 'numPartitions'),
          readMember(metadata, 'partitionCount'),
        );

    if (
      currentPartitions !== undefined &&
      currentPartitions > 0 &&
      settings.numPartitions > currentPartitions
    ) {
      const createPartitions = findMethod(admin, ['createPartitions']);
      if (createPartitions) {
        await createPartitions.invoke({
          topicPartitions: [
            {
              topic: settings.topic,
              count: settings.numPartitions,
            },
          ],
          timeout: settings.timeout,
        });
      } else {
        this.writeLog('warn', {
          timestamp: new Date().toISOString(),
          level: 'warn',
          message:
            'El topic tiene menos particiones de las configuradas y el cliente no permite ampliarlas.',
          topic: settings.topic,
          currentPartitions,
          desiredPartitions: settings.numPartitions,
        });
      }
    }

    if (settings.configEntries.length === 0) {
      return;
    }

    const alterConfigs = findMethod(admin, ['alterConfigs']);
    if (!alterConfigs) {
      return;
    }

    await alterConfigs.invoke({
      resources: [
        {
          resourceType: 2,
          resourceName: settings.topic,
          configEntries: settings.configEntries,
        },
      ],
      validateOnly: false,
    });
  }

  private async disconnectAdmin(admin: unknown): Promise<void> {
    const disconnect = findMethod(admin, ['disconnect']);
    if (!disconnect) {
      return;
    }

    try {
      await disconnect.invoke();
    } catch (error) {
      this.writeLog('warn', {
        timestamp: new Date().toISOString(),
        level: 'warn',
        message: 'No fue posible cerrar el administrador Kafka.',
        error: errorMessage(error),
      });
    }
  }

  private writeLog(
    level: 'log' | 'warn' | 'error' | 'debug',
    entry: UnknownRecord,
  ): void {
    const method = this.logger[level];
    if (typeof method !== 'function') {
      return;
    }

    try {
      const result = method.call(this.logger, entry);
      if (isPromiseLike(result)) {
        void result.catch(() => undefined);
      }
    } catch {
      // La observabilidad nunca debe interrumpir el provisionamiento.
    }
  }
}

export default KafkaTopicProvisioner;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-consumer-lifecycle.ts ===
import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  OnModuleDestroy,
} from '@nestjs/common';

/**
 * Tokens de inyección con los que el módulo provee las dependencias de Kafka.
 * Deben coincidir exactamente con los `provide` declarados en AppModule.
 */
export const KAFKA_TOPIC_PROVISIONER = 'KAFKA_TOPIC_PROVISIONER';
export const KAFKA_ORDER_STATUS_CONSUMER = 'KAFKA_ORDER_STATUS_CONSUMER';

const RETRY_DELAY_MS = 5_000;

const PROVISION_OPERATIONS = [
  'provision',
  'ensureTopic',
  'ensureTopicExists',
  'provisionTopic',
  'createTopicIfNotExists',
] as const;

/**
 * Contrato mínimo que el ciclo de vida necesita del consumidor de Kafka.
 * Se declara aquí (capa de infraestructura) para no depender de una
 * exportación nombrada de otro módulo.
 */
export interface KafkaOrderStatusConsumerPort {
  start(): Promise<void>;
  stop(): Promise<void>;
}

/**
 * Contrato mínimo del aprovisionador de topics. Se consume por duck typing
 * sobre las operaciones de aprovisionamiento compatibles.
 */
export interface KafkaTopicProvisionerPort {
  [operation: string]: unknown;
}

/**
 * Coordina el aprovisionamiento y el arranque del consumidor sin bloquear el
 * bootstrap HTTP. Kafka puede no estar disponible durante el arranque: en ese
 * caso se reintenta en segundo plano y la API permanece escuchando.
 */
@Injectable()
export class KafkaConsumerLifecycle
  implements OnApplicationBootstrap, OnModuleDestroy, OnApplicationShutdown
{
  private readonly logger = new Logger(KafkaConsumerLifecycle.name);
  private startupTask: Promise<void> | null = null;
  private shutdownTask: Promise<void> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private releaseRetryWait: (() => void) | null = null;
  private stopping = false;
  private startAttempted = false;

  constructor(
    @Inject(KAFKA_TOPIC_PROVISIONER)
    private readonly topicProvisioner: KafkaTopicProvisionerPort,
    @Inject(KAFKA_ORDER_STATUS_CONSUMER)
    private readonly orderStatusConsumer: KafkaOrderStatusConsumerPort,
  ) {}

  onApplicationBootstrap(): void {
    if (this.startupTask !== null) {
      return;
    }

    this.stopping = false;
    this.startupTask = this.startConsumerWhenReady()
      .catch((error: unknown) => {
        this.logger.error(
          `Fallo no controlado al iniciar el consumo de Kafka: ${this.errorMessage(error)}`,
          error instanceof Error ? error.stack : undefined,
        );
      })
      .finally(() => {
        this.startupTask = null;
      });
  }

  onModuleDestroy(): Promise<void> {
    return this.shutdown();
  }

  onApplicationShutdown(): Promise<void> {
    return this.shutdown();
  }

  private async startConsumerWhenReady(): Promise<void> {
    let attempt = 0;

    while (!this.stopping) {
      attempt += 1;

      try {
        await this.provisionTopic();

        if (this.stopping) {
          return;
        }

        this.startAttempted = true;
        await this.orderStatusConsumer.start();
        this.logger.log('Consumidor de estados de órdenes iniciado.');
        return;
      } catch (error) {
        if (this.stopping) {
          return;
        }

        this.logger.warn(
          `No se pudo iniciar el consumidor Kafka (intento ${attempt}): ` +
            `${this.errorMessage(error)}. Se reintentará en ${RETRY_DELAY_MS / 1_000} segundos.`,
        );
        await this.waitForRetry();
      }
    }
  }

  private async provisionTopic(): Promise<void> {
    const provisioner = this.topicProvisioner as unknown as Record<string, unknown>;

    for (const operationName of PROVISION_OPERATIONS) {
      const operation = provisioner[operationName];

      if (typeof operation === 'function') {
        await (operation as (...args: unknown[]) => unknown).call(this.topicProvisioner);
        return;
      }
    }

    throw new Error(
      'KafkaTopicProvisioner no expone una operación de aprovisionamiento compatible.',
    );
  }

  private waitForRetry(): Promise<void> {
    if (this.stopping) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      this.retryTimer = setTimeout(() => {
        this.retryTimer = null;
        this.releaseRetryWait = null;
        resolve();
      }, RETRY_DELAY_MS);

      this.releaseRetryWait = () => {
        if (this.retryTimer !== null) {
          clearTimeout(this.retryTimer);
          this.retryTimer = null;
        }
        this.releaseRetryWait = null;
        resolve();
      };
    });
  }

  private shutdown(): Promise<void> {
    if (this.shutdownTask !== null) {
      return this.shutdownTask;
    }

    this.stopping = true;
    this.releaseRetryWait?.();

    const pendingStartup = this.startupTask;
    this.shutdownTask = this.finishShutdown(pendingStartup);
    return this.shutdownTask;
  }

  private async finishShutdown(pendingStartup: Promise<void> | null): Promise<void> {
    if (pendingStartup !== null) {
      try {
        await pendingStartup;
      } catch {
        // El arranque en segundo plano ya registró el fallo correspondiente.
      }
    }

    await this.stopConsumer();
  }

  private async stopConsumer(): Promise<void> {
    if (!this.startAttempted) {
      return;
    }

    try {
      await this.orderStatusConsumer.stop();
      this.startAttempted = false;
      this.logger.log('Consumidor de estados de órdenes detenido.');
    } catch (error) {
      this.logger.warn(
        `No se pudo detener limpiamente el consumidor Kafka: ${this.errorMessage(error)}`,
      );
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

// === ARCHIVO: api/src/domain/ports/live-order-status-stream.port.ts ===
import type { OrderStatusObserver } from '../models/order-status-observer';

/**
 * Cancela de forma explícita e idempotente una suscripción al flujo en vivo.
 * El adaptador que entrega eventos al cliente debe invocarla cuando la
 * conexión se cierre para liberar al observador y evitar escrituras huérfanas.
 */
export type OrderStatusStreamUnsubscribe = () => void;

export type LiveOrderStatusStreamSubscription = OrderStatusStreamUnsubscribe;

/**
 * Puerto de entrada que expone el flujo de estados de órdenes sin acoplar la
 * capa de aplicación a SSE, WebSockets o cualquier otro mecanismo de entrega.
 *
 * Cada llamada a subscribe registra un observador independiente y devuelve su
 * propia función de cancelación. La suscripción no reproduce eventos antiguos:
 * únicamente entrega los eventos que se difundan después de registrarla.
 */
export interface LiveOrderStatusStream {
  subscribe(observer: OrderStatusObserver): OrderStatusStreamUnsubscribe;
}

export interface LiveOrderStatusStreamPort extends LiveOrderStatusStream {}

export type ILiveOrderStatusStream = LiveOrderStatusStream;
export type OrderStatusLiveStream = LiveOrderStatusStream;

export const LIVE_ORDER_STATUS_STREAM = Symbol('LiveOrderStatusStream');
export const LIVE_ORDER_STATUS_STREAM_PORT = LIVE_ORDER_STATUS_STREAM;
export const ORDER_STATUS_LIVE_STREAM = LIVE_ORDER_STATUS_STREAM;

// === ARCHIVO: api/src/infrastructure/sse/sse-response.ts ===
import type { ServerResponse } from 'http';

import type { OrderStatusEvent } from '../../domain/models/order-status-event';

export const ORDER_STATUS_SSE_EVENT_NAME = 'order-status';
export const DEFAULT_SSE_HEARTBEAT_COMMENT = 'heartbeat';

const SSE_HEADERS: Readonly<Record<string, string>> = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
};

export interface SseResponseOptions {
  eventName?: string;
  heartbeatComment?: string;
}

function sanitizeField(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function formatData(payload: string): string {
  return payload
    .split(/\r\n|\r|\n/)
    .map((line) => `data: ${line}`)
    .join('\n');
}

/**
 * Adaptador de infraestructura que encapsula el formato SSE sobre una respuesta
 * HTTP de Node. Es responsable de las cabeceras, los marcos de eventos y los
 * comentarios de heartbeat; no conoce el origen de los eventos ni administra
 * suscripciones o temporizadores.
 */
export class SseResponse {
  private readonly eventName: string;
  private readonly heartbeatComment: string;
  private openedState = false;
  private closedState = false;

  constructor(
    private readonly response: ServerResponse,
    options: SseResponseOptions | string = {},
  ) {
    const settings: SseResponseOptions =
      typeof options === 'string' ? { eventName: options } : options;

    this.eventName =
      sanitizeField(settings.eventName ?? ORDER_STATUS_SSE_EVENT_NAME) ||
      ORDER_STATUS_SSE_EVENT_NAME;
    this.heartbeatComment =
      sanitizeField(settings.heartbeatComment ?? DEFAULT_SSE_HEARTBEAT_COMMENT) ||
      DEFAULT_SSE_HEARTBEAT_COMMENT;
  }

  get isOpen(): boolean {
    return this.openedState && !this.isClosed;
  }

  get isClosed(): boolean {
    return (
      this.closedState || this.response.writableEnded || this.response.destroyed
    );
  }

  open(): this {
    if (this.openedState || this.closedState) {
      return this;
    }

    if (this.response.writableEnded || this.response.destroyed) {
      this.closedState = true;
      return this;
    }

    if (!this.response.headersSent) {
      this.response.statusCode = 200;
      for (const [name, value] of Object.entries(SSE_HEADERS)) {
        this.response.setHeader(name, value);
      }
    }

    this.openedState = true;
    this.response.flushHeaders();
    return this;
  }

  initialize(): this {
    return this.open();
  }

  init(): this {
    return this.open();
  }

  send(event: OrderStatusEvent): void {
    const payload = JSON.stringify(event.toPrimitives());
    const eventId = sanitizeField(event.eventId);
    const frame = [
      `id: ${eventId}`,
      `event: ${this.eventName}`,
      formatData(payload),
      '',
      '',
    ].join('\n');

    this.writeFrame(frame);
  }

  writeEvent(event: OrderStatusEvent): void {
    this.send(event);
  }

  write(event: OrderStatusEvent): void {
    this.send(event);
  }

  heartbeat(timestamp: Date = new Date()): void {
    if (!Number.isFinite(timestamp.getTime())) {
      throw new RangeError('El heartbeat SSE requiere una fecha válida.');
    }

    this.writeFrame(
      `: ${this.heartbeatComment} ${timestamp.toISOString()}\n\n`,
    );
  }

  writeHeartbeat(timestamp: Date = new Date()): void {
    this.heartbeat(timestamp);
  }

  close(): void {
    if (this.closedState) {
      return;
    }

    this.closedState = true;
    if (!this.response.writableEnded && !this.response.destroyed) {
      this.response.end();
    }
  }

  end(): void {
    this.close();
  }

  private writeFrame(frame: string): void {
    if (this.isClosed) {
      this.closedState = true;
      return;
    }

    this.open();
    if (!this.isClosed) {
      this.response.write(frame);
    }
  }
}

export { SseResponse as SseResponseWriter };
export default SseResponse;

// === ARCHIVO: api/src/infrastructure/sse/sse-heartbeat-scheduler.ts ===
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

// === ARCHIVO: api/src/infrastructure/sse/interval-sse-heartbeat-scheduler.ts ===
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

// === ARCHIVO: api/src/infrastructure/http/health.controller.ts ===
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

// === ARCHIVO: api/src/application/order-status-feed.ts ===
import { Injectable } from '@nestjs/common';

import { OrderStatusEvent } from '../domain/models/order-status-event';
import { OrderStatusObserver } from '../domain/models/order-status-observer';
import { LiveOrderStatusStream } from '../domain/ports/live-order-status-stream.port';
import { OrderStatusEventSink } from '../domain/ports/order-status-event-sink.port';

/**
 * Caso de uso que mantiene el flujo en vivo de estados de órdenes.
 *
 * Actúa como sink de los eventos que entrega el consumidor Kafka y como
 * punto de suscripción de los observadores que alimentan el stream SSE.
 *
 * SUPERFICIE DE PRÁCTICA: completa los métodos marcados con TODO(reto)
 * sin cambiar las firmas públicas ni introducir dependencias hacia Kafka
 * o hacia el transporte HTTP.
 */
@Injectable()
export class OrderStatusFeed implements OrderStatusEventSink {
  private readonly observers = new Set<OrderStatusObserver>();

  private liveStream?: LiveOrderStatusStream;

  /**
   * Registra un observador y devuelve la función de baja asociada.
   * La suscripción debe ser explícita para que el adaptador SSE pueda
   * cancelarla cuando el cliente cierra la conexión.
   */
  subscribe(observer: OrderStatusObserver): () => void {
    // TODO(reto): validar el observador, registrarlo y devolver una baja idempotente.
    throw new Error('TODO(reto): subscribe');
  }

  /**
   * Elimina un observador previamente registrado sin alterar las demás
   * suscripciones activas.
   */
  unsubscribe(observer: OrderStatusObserver): void {
    // TODO(reto): eliminar el observador respetando la identidad de la suscripción.
    throw new Error('TODO(reto): unsubscribe');
  }

  /**
   * Entrega el evento a los observadores conectados. La promesa solo debe
   * resolverse cuando todos los observadores hayan procesado el evento.
   */
  async emit(event: OrderStatusEvent): Promise<void> {
    // TODO(reto): recorrer los observadores, propagar sus fallos y evitar difusiones parciales silenciosas.
    throw new Error('TODO(reto): emit');
  }

  /**
   * Enlaza la fuente en vivo que alimenta este feed cuando el adaptador
   * de entrada trabaja por suscripción en lugar de invocar emit directamente.
   */
  attachLiveStream(liveStream: LiveOrderStatusStream): void {
    // TODO(reto): conservar la referencia y definir cómo se inicia y detiene el flujo.
    throw new Error('TODO(reto): attachLiveStream');
  }

  get subscriberCount(): number {
    return this.observers.size;
  }
}

export { OrderStatusFeed as LiveOrderStatusFeed };

// === ARCHIVO: api/src/infrastructure/sse/order-status-events.controller.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { Controller, Get, Header, Optional, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import { OrderStatusFeed } from '../../application/order-status-feed';
import { OrderStatusEvent } from '../../domain/models/order-status-event';
import { OrderStatusObserver } from '../../domain/models/order-status-observer';
import { LiveOrderStatusStream } from '../../domain/ports/live-order-status-stream.port';
import { SseHeartbeatScheduler } from './sse-heartbeat-scheduler';
import { SseResponse } from './sse-response';

/**
 * Adaptador HTTP de entrada que expone el stream SSE de estados de órdenes.
 *
 * SUPERFICIE DE PRÁCTICA: el handler mantiene abierto el canal y delega en
 * métodos privados los pasos del ejercicio. Completa los TODO(reto) sin
 * mover la lógica de difusión al controlador ni acoplarlo al consumidor Kafka.
 */
@Controller('orders/status-events')
export class OrderStatusEventsController {
  constructor(
    private readonly feed: OrderStatusFeed,
    @Optional() private readonly heartbeatScheduler?: SseHeartbeatScheduler,
    @Optional() private readonly liveStream?: LiveOrderStatusStream,
  ) {}

  @Get('stream')
  @Header('Content-Type', 'text/event-stream; charset=utf-8')
  @Header('Cache-Control', 'no-cache, no-transform')
  @Header('Connection', 'keep-alive')
  streamOrderStatuses(@Req() request: Request, @Res() response: Response): void {
    throw new Error('TODO(reto): streamOrderStatuses');
  }

  /**
   * Construye el observador que traduce cada evento de dominio al formato
   * SSE acordado: id=eventId, evento order-status y data con el evento.
   */
  private createObserver(response: Response): OrderStatusObserver {
    throw new Error('TODO(reto): createObserver');
  }

  /**
   * Adapta la respuesta de Express al contrato SseResponse del proyecto.
   */
  private asSseResponse(response: Response): SseResponse {
    // TODO(reto): crear la vista SSE sobre la respuesta HTTP manteniendo el tipado del adaptador.
    throw new Error('TODO(reto): asSseResponse');
  }

  /**
   * Serializa y escribe un evento en el canal SSE respetando el contrato.
   */
  private writeEvent(response: SseResponse, event: OrderStatusEvent): void {
    // TODO(reto): escribir id, event y data; considerar backpressure y errores de escritura.
    throw new Error('TODO(reto): writeEvent');
  }

  /**
   * Inicia el heartbeat periódico que evita el cierre por inactividad.
   */
  private startHeartbeat(response: Response): () => void {
    // TODO(reto): usar SseHeartbeatScheduler y devolver la cancelación del timer.
    throw new Error('TODO(reto): startHeartbeat');
  }

  /**
   * Libera la suscripción y los timers cuando el cliente cierra la conexión.
   */
  private releaseOnClose(
    request: Request,
    response: Response,
    cleanup: () => void,
  ): void {
    // TODO(reto): escuchar el cierre una sola vez y ejecutar la limpieza de forma segura.
    throw new Error('TODO(reto): releaseOnClose');
  }
}

export { OrderStatusEventsController as OrderStatusStreamController };

// === ARCHIVO: api/src/main.ts ===
import 'reflect-metadata';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { ApiEnvironment } from './infrastructure/config/api-environment';
import { OrderStatusExceptionFilter } from './infrastructure/http/order-status-exception.filter';

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return error.stack ?? error.message;
  }
  return String(error);
}

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const environment = ApiEnvironment.load();

  const app = await NestFactory.create(AppModule.register(environment), {
    logger: ['log', 'warn', 'error'],
  });

  app.useGlobalFilters(new OrderStatusExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: false,
    }),
  );

  const configuredOrigins = environment.corsOrigins;
  app.enableCors({
    origin: configuredOrigins.includes('*') ? true : configuredOrigins,
    credentials: true,
  });

  app.enableShutdownHooks();

  await app.listen(environment.port, '0.0.0.0');

  logger.log(`API de eventos escuchando en http://localhost:${environment.port}`);
  logger.log(`Topic de órdenes: ${environment.kafka.topic}`);
  logger.log(`Grupo de consumo: ${environment.kafka.consumerGroupId}`);
}

void bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');
  logger.error(`No fue posible iniciar la API: ${describeError(error)}`);
  process.exitCode = 1;
});

// === ARCHIVO: api/src/app.module.ts ===
import { DynamicModule, Module } from '@nestjs/common';
import type { Provider } from '@nestjs/common';

import { OrderStatusBatchProjector } from './application/order-status-batch-projector';
import { OrderStatusFeed } from './application/order-status-feed';
import { PublishOrderStatus } from './application/publish-order-status';
import type { LiveOrderStatusStream } from './domain/ports/live-order-status-stream.port';
import type { OrderStatusEventErrorReporter } from './domain/ports/order-status-event-error-reporter.port';
import {
  ORDER_STATUS_EVENT_PUBLISHER,
  type OrderStatusEventPublisher,
} from './domain/ports/order-status-event-publisher.port';
import {
  ORDER_STATUS_EVENT_SINK,
  type OrderStatusEventSink,
} from './domain/ports/order-status-event-sink.port';
import { ApiEnvironment } from './infrastructure/config/api-environment';
import { HealthController } from './infrastructure/http/health.controller';
import { OrderStatusPublicationController } from './infrastructure/http/order-status-publication.controller';
import { KafkaConsumerClient } from './infrastructure/kafka/kafka-consumer-client';
import {
  KafkaConsumerLifecycle,
  type KafkaOrderStatusConsumerPort,
  type KafkaTopicProvisionerPort,
} from './infrastructure/kafka/kafka-consumer-lifecycle';
import { KafkaConsumerSettings } from './infrastructure/kafka/kafka-consumer-settings';
import { KafkaOrderStatusConsumer } from './infrastructure/kafka/kafka-order-status-consumer';
import { KafkaOrderStatusProducer } from './infrastructure/kafka/kafka-order-status-producer';
import { KafkaProducerClient } from './infrastructure/kafka/kafka-producer-client';
import { KafkaProducerSettings } from './infrastructure/kafka/kafka-producer-settings';
import { KafkaTopicProvisioner } from './infrastructure/kafka/kafka-topic-provisioner';
import { LoggingOrderStatusEventErrorReporter } from './infrastructure/kafka/logging-order-status-event-error-reporter';
import { OrderStatusEventCodec } from './infrastructure/kafka/order-status-event-codec';
import { OrderStatusEventsController } from './infrastructure/sse/order-status-events.controller';
import { IntervalSseHeartbeatScheduler } from './infrastructure/sse/interval-sse-heartbeat-scheduler';
import type { SseHeartbeatScheduler } from './infrastructure/sse/sse-heartbeat-scheduler';

function createOrderStatusFeed(): OrderStatusFeed {
  const feed = new OrderStatusFeed();
  const liveStream: LiveOrderStatusStream = feed;
  feed.attachLiveStream(liveStream);
  return feed;
}

/**
 * Adapta el provisioner concreto al puerto que consume el ciclo de vida.
 * El puerto declara una firma de índice abierta, así que se expone un objeto
 * plano con todas las operaciones del provisioner enlazadas a su instancia.
 */
function toKafkaTopicProvisionerPort(
  provisioner: KafkaTopicProvisioner,
): KafkaTopicProvisionerPort {
  const target = provisioner as unknown as object;
  const port: Record<string, unknown> = {
    provisioner,
    topicProvisioner: provisioner,
  };

  const visited = new Set<object>();
  let current: object | null = target;
  while (current && current !== Object.prototype && !visited.has(current)) {
    visited.add(current);
    for (const name of Object.getOwnPropertyNames(current)) {
      if (name === 'constructor' || name in port) continue;
      const descriptor = Object.getOwnPropertyDescriptor(current, name);
      if (!descriptor) continue;
      if (typeof descriptor.value === 'function') {
        port[name] = (descriptor.value as (...args: unknown[]) => unknown).bind(provisioner);
      } else if ('value' in descriptor && typeof descriptor.value !== 'function') {
        port[name] = descriptor.value;
      }
    }
    current = Object.getPrototypeOf(current) as object | null;
  }

  return port as unknown as KafkaTopicProvisionerPort;
}

const applicationProviders: Provider[] = [
  {
    provide: OrderStatusFeed,
    useFactory: createOrderStatusFeed,
  },
  {
    provide: ORDER_STATUS_EVENT_SINK,
    useFactory: (feed: OrderStatusFeed): OrderStatusEventSink => feed,
    inject: [OrderStatusFeed],
  },
  {
    provide: OrderStatusBatchProjector,
    useClass: OrderStatusBatchProjector,
  },
  {
    provide: PublishOrderStatus,
    useFactory: (publisher: OrderStatusEventPublisher): PublishOrderStatus =>
      new PublishOrderStatus(publisher),
    inject: [ORDER_STATUS_EVENT_PUBLISHER],
  },
];

const kafkaProviders: Provider[] = [
  {
    provide: KafkaProducerSettings,
    useFactory: (environment: ApiEnvironment): KafkaProducerSettings =>
      new KafkaProducerSettings(environment),
    inject: [ApiEnvironment],
  },
  {
    provide: KafkaProducerClient,
    useFactory: (settings: KafkaProducerSettings): KafkaProducerClient =>
      new KafkaProducerClient(settings),
    inject: [KafkaProducerSettings],
  },
  {
    provide: KafkaOrderStatusProducer,
    useFactory: (
      producerClient: KafkaProducerClient,
      settings: KafkaProducerSettings,
    ): KafkaOrderStatusProducer => new KafkaOrderStatusProducer(producerClient, settings),
    inject: [KafkaProducerClient, KafkaProducerSettings],
  },
  {
    provide: ORDER_STATUS_EVENT_PUBLISHER,
    useExisting: KafkaOrderStatusProducer,
  },
  {
    provide: KafkaConsumerSettings,
    useFactory: (environment: ApiEnvironment): KafkaConsumerSettings =>
      new KafkaConsumerSettings(environment),
    inject: [ApiEnvironment],
  },
  {
    provide: OrderStatusEventCodec,
    useClass: OrderStatusEventCodec,
  },
  {
    provide: LoggingOrderStatusEventErrorReporter,
    useFactory: (): OrderStatusEventErrorReporter =>
      new LoggingOrderStatusEventErrorReporter('OrderStatusConsumer'),
  },
  {
    provide: KafkaConsumerClient,
    useFactory: (settings: KafkaConsumerSettings): KafkaConsumerClient =>
      new KafkaConsumerClient(settings),
    inject: [KafkaConsumerSettings],
  },
  {
    provide: KafkaOrderStatusConsumer,
    useFactory: (
      client: KafkaConsumerClient,
      settings: KafkaConsumerSettings,
      codec: OrderStatusEventCodec,
      sink: OrderStatusEventSink,
      reporter: OrderStatusEventErrorReporter,
    ): KafkaOrderStatusConsumer =>
      new KafkaOrderStatusConsumer(client, settings, codec, sink, reporter),
    inject: [
      KafkaConsumerClient,
      KafkaConsumerSettings,
      OrderStatusEventCodec,
      ORDER_STATUS_EVENT_SINK,
      LoggingOrderStatusEventErrorReporter,
    ],
  },
  {
    provide: KafkaTopicProvisioner,
    useClass: KafkaTopicProvisioner,
  },
  {
    provide: KafkaConsumerLifecycle,
    useFactory: (
      provisioner: KafkaTopicProvisioner,
      consumer: KafkaOrderStatusConsumerPort,
    ): KafkaConsumerLifecycle =>
      new KafkaConsumerLifecycle(toKafkaTopicProvisionerPort(provisioner), consumer),
    inject: [KafkaTopicProvisioner, KafkaOrderStatusConsumer],
  },
];

const sseProviders: Provider[] = [
  {
    provide: IntervalSseHeartbeatScheduler,
    useFactory: (): SseHeartbeatScheduler => new IntervalSseHeartbeatScheduler(),
  },
];

@Module({})
export class AppModule {
  static register(environment: ApiEnvironment): DynamicModule {
    return {
      module: AppModule,
      controllers: [
        HealthController,
        OrderStatusPublicationController,
        OrderStatusEventsController,
      ],
      providers: [
        {
          provide: ApiEnvironment,
          useValue: environment,
        },
        ...applicationProviders,
        ...kafkaProviders,
        ...sseProviders,
      ],
      exports: [
        ApiEnvironment,
        OrderStatusFeed,
        OrderStatusBatchProjector,
        ORDER_STATUS_EVENT_SINK,
        ORDER_STATUS_EVENT_PUBLISHER,
      ],
    };
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/order-status-event-codec.ts ===
import { OrderStatusEvent, OrderStatusEventInput } from '../../domain/models/order-status-event';

/**
 * Codificador del evento canónico de estado de orden.
 *
 * El formato en el topic es JSON UTF-8. El productor lo usa para serializar y
 * el consumidor para decodificar; ambos lados comparten este contrato para que
 * el evento no dependa de detalles de KafkaJS.
 */
export class OrderStatusEventCodec {
  /** Serializa el evento a texto JSON UTF-8 listo para el campo value del mensaje. */
  encode(event: OrderStatusEvent): string {
    const primitives = event.toPrimitives();
    return JSON.stringify({
      eventId: primitives.eventId,
      orderId: primitives.orderId,
      status: primitives.status,
      version: primitives.version,
      occurredAt: primitives.occurredAt,
    });
  }

  /** Alias compatible con los nombres que buscan los adaptadores de Kafka. */
  serialize(event: OrderStatusEvent): string {
    return this.encode(event);
  }

  /** Decodifica texto JSON en un evento de dominio. Lanza si el contenido no es válido. */
  decode(text: string): OrderStatusEvent {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (cause) {
      throw new Error(
        `El contenido del mensaje no es JSON válido (${cause instanceof Error ? cause.message : String(cause)}).`,
      );
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new Error('El contenido del mensaje debe ser un objeto JSON.');
    }

    const record = parsed as Record<string, unknown>;
    const input: OrderStatusEventInput = {
      eventId: record.eventId as string,
      orderId: record.orderId as string,
      status: record.status as string,
      version: record.version as number,
      occurredAt: record.occurredAt as string | undefined,
    };
    return OrderStatusEvent.from(input);
  }

  /** Alias de decode para consumidores que esperan el nombre deserialize. */
  deserialize(text: string): OrderStatusEvent {
    return this.decode(text);
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-consumer-client.ts ===
import { Injectable, Logger, Optional, type OnModuleDestroy } from '@nestjs/common';
import { Kafka, type Consumer } from 'kafkajs';

import { ApiEnvironment } from '../config/api-environment';
import { KafkaConsumerSettings } from './kafka-consumer-settings';

export interface KafkaConsumerOffset {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string | number;
}

export interface KafkaConsumerSubscription {
  readonly topic?: string;
  readonly fromBeginning?: boolean;
}

export interface KafkaConsumerRunOptions extends KafkaConsumerSubscription {
  readonly autoCommit?: boolean;
  readonly partitionsConsumedConcurrently?: number;
  readonly eachMessage?: (payload: unknown) => unknown;
  readonly eachBatch?: (payload: unknown) => unknown;
}

export type KafkaConsumerMessageHandler = (payload: unknown) => unknown;

export interface KafkaConsumerClientState {
  readonly connected: boolean;
  readonly running: boolean;
  readonly clientId: string;
  readonly brokers: readonly string[];
  readonly groupId: string;
  readonly topic: string;
}

/**
 * Adaptador fino sobre el consumidor de KafkaJS. La conexión se establece de
 * forma perezosa: si el broker no está disponible, el cliente reintenta en
 * segundo plano y nunca tumba el arranque de la aplicación.
 */
@Injectable()
export class KafkaConsumerClient implements OnModuleDestroy {
  private readonly logger = new Logger(KafkaConsumerClient.name);
  private readonly settings: KafkaConsumerSettings;

  private kafka?: Kafka;
  private consumer?: Consumer;
  private connecting?: Promise<Consumer>;
  private loopPromise?: Promise<void>;
  private reconnectTimer?: NodeJS.Timeout;
  private reconnectAttempts = 0;
  private connected = false;
  private running = false;
  private destroyed = false;
  private handler?: KafkaConsumerMessageHandler;
  private subscription: KafkaConsumerSubscription = {};
  private runOptions: KafkaConsumerRunOptions = {};
  private readonly pendingOffsets = new Map<string, KafkaConsumerOffset>();

  constructor(
    @Optional() settings?: KafkaConsumerSettings,
    @Optional() kafka?: Kafka,
  ) {
    this.settings = settings ?? new KafkaConsumerSettings();
    this.kafka = kafka;
  }

  static fromEnvironment(
    environment?: ApiEnvironment,
    env?: NodeJS.ProcessEnv,
  ): KafkaConsumerClient {
    const resolved = environment ?? ApiEnvironment.load(env);
    return new KafkaConsumerClient(new KafkaConsumerSettings(resolved));
  }

  getSettings(): KafkaConsumerSettings {
    return this.settings;
  }

  isConnected(): boolean {
    return this.connected;
  }

  getState(): KafkaConsumerClientState {
    return {
      connected: this.connected,
      running: this.running,
      clientId: this.settings.clientId,
      brokers: this.settings.brokers,
      groupId: this.settings.groupId,
      topic: this.settings.topic,
    };
  }

  /**
   * Intenta abrir la conexión sin propagar el fallo. El ciclo de consumo se
   * encarga de reintentar; el proceso HTTP puede seguir atendiendo.
   */
  async connect(): Promise<void> {
    if (this.destroyed) return;
    try {
      await this.ensureConsumer();
    } catch (error) {
      this.connected = false;
      this.logger.warn(
        `No fue posible conectar el consumidor Kafka: ${this.errorMessage(error)}`,
      );
      this.scheduleReconnect();
    }
  }

  async subscribe(
    subscription: KafkaConsumerSubscription | string,
    handler?: KafkaConsumerMessageHandler,
  ): Promise<void> {
    if (typeof subscription === 'string') {
      this.subscription = { ...this.subscription, topic: subscription };
    } else if (subscription && typeof subscription === 'object') {
      this.subscription = { ...this.subscription, ...subscription };
    }
    if (handler) this.handler = handler;
  }

  async run(options?: KafkaConsumerRunOptions | KafkaConsumerMessageHandler): Promise<void> {
    if (typeof options === 'function') {
      this.handler = options;
    } else if (options && typeof options === 'object') {
      this.runOptions = { ...this.runOptions, ...options };
      if (typeof options.eachMessage === 'function') {
        this.handler = options.eachMessage;
      } else if (typeof options.eachBatch === 'function') {
        this.handler = options.eachBatch;
      }
    }

    this.running = true;
    if (this.destroyed) return;

    void this.runLoop().catch((error) => {
      this.logger.error(
        `El ciclo de consumo Kafka terminó inesperadamente: ${this.errorMessage(error)}`,
      );
    });
  }

  async onMessage(handler: KafkaConsumerMessageHandler): Promise<void> {
    this.handler = handler;
  }

  async consume(handler: KafkaConsumerMessageHandler): Promise<void> {
    await this.onMessage(handler);
  }

  async listen(handler: KafkaConsumerMessageHandler): Promise<void> {
    await this.onMessage(handler);
  }

  async commitOffset(
    topicOrOffset: string | KafkaConsumerOffset,
    partition?: number,
    offset?: string | number,
  ): Promise<void> {
    const entry: KafkaConsumerOffset =
      typeof topicOrOffset === 'string'
        ? {
            topic: topicOrOffset,
            partition: partition ?? 0,
            offset: offset ?? '0',
          }
        : topicOrOffset;

    await this.commitOffsets([entry]);
  }

  async commitOffsets(offsets: Iterable<KafkaConsumerOffset>): Promise<void> {
    const normalized = Array.from(offsets)
      .filter((entry) => entry && typeof entry.topic === 'string')
      .map((entry) => ({
        topic: entry.topic,
        partition: Number.isFinite(entry.partition) ? Math.trunc(entry.partition) : 0,
        offset: String(entry.offset),
      }));

    if (normalized.length === 0) return;

    const consumer = await this.ensureConsumer();
    await consumer.commitOffsets(normalized);
    for (const entry of normalized) {
      this.pendingOffsets.delete(`${entry.topic}:${entry.partition}`);
    }
  }

  async commit(): Promise<void> {
    if (this.pendingOffsets.size === 0) return;
    await this.commitOffsets(Array.from(this.pendingOffsets.values()));
  }

  async disconnect(): Promise<void> {
    this.running = false;
    this.clearReconnectTimer();

    const consumer = this.consumer;
    this.consumer = undefined;
    this.connected = false;

    if (!consumer) return;
    try {
      await consumer.disconnect();
    } catch (error) {
      this.logger.warn(
        `No fue posible desconectar el consumidor Kafka: ${this.errorMessage(error)}`,
      );
    }
  }

  async stop(): Promise<void> {
    await this.disconnect();
  }

  async close(): Promise<void> {
    await this.disconnect();
  }

  async onModuleDestroy(): Promise<void> {
    this.destroyed = true;
    await this.disconnect();
  }

  private async runLoop(): Promise<void> {
    if (this.loopPromise) return this.loopPromise;

    this.loopPromise = this.consumeLoop().finally(() => {
      this.loopPromise = undefined;
    });
    return this.loopPromise;
  }

  private async consumeLoop(): Promise<void> {
    while (this.running && !this.destroyed) {
      try {
        const consumer = await this.ensureConsumer();
        const topic = this.runOptions.topic ?? this.subscription.topic ?? this.settings.topic;
        if (!topic) {
          throw new Error('No se configuró el topic Kafka para consumir eventos de órdenes.');
        }

        const fromBeginning =
          this.runOptions.fromBeginning ??
          this.subscription.fromBeginning ??
          this.settings.fromBeginning;

        await consumer.subscribe({ topic, fromBeginning });
        await consumer.run({
          autoCommit: this.runOptions.autoCommit ?? this.settings.autoCommit ?? false,
          partitionsConsumedConcurrently:
            this.runOptions.partitionsConsumedConcurrently ??
            this.settings.partitionsConsumedConcurrently,
          eachMessage: async (payload) => {
            await this.dispatch(payload);
          },
        });
        return;
      } catch (error) {
        this.connected = false;
        this.logger.error(
          `Fallo en el consumo Kafka; se reintentará en segundo plano: ${this.errorMessage(error)}`,
        );
        await this.waitBeforeRetry();
      }
    }
  }

  private async dispatch(payload: unknown): Promise<void> {
    const handler = this.handler ?? this.runOptions.eachMessage;
    if (!handler) return;

    this.rememberOffset(payload);
    try {
      await handler(payload);
    } catch (error) {
      // El offset queda pendiente: al reiniciar, el broker vuelve a entregar
      // el mensaje. Se registra para no dejar rechazos sin manejar en Node.
      this.logger.error(
        `El manejador del evento Kafka falló; el offset no se confirmará: ${this.errorMessage(error)}`,
      );
    }
  }

  private rememberOffset(payload: unknown): void {
    if (!payload || typeof payload !== 'object') return;
    const record = payload as Record<string, unknown>;
    const message = (record.message ?? {}) as Record<string, unknown>;
    const topic = typeof record.topic === 'string' ? record.topic : undefined;
    const partition =
      typeof record.partition === 'number' ? Math.trunc(record.partition) : undefined;
    const rawOffset = message.offset ?? record.offset;
    const offset =
      typeof rawOffset === 'string' || typeof rawOffset === 'number'
        ? String(rawOffset)
        : undefined;

    if (!topic || partition === undefined || offset === undefined) return;
    this.pendingOffsets.set(`${topic}:${partition}`, { topic, partition, offset });
  }

  private async ensureConsumer(): Promise<Consumer> {
    if (this.consumer && this.connected) return this.consumer;
    if (this.connecting) return this.connecting;

    this.connecting = this.openConsumer().finally(() => {
      this.connecting = undefined;
    });
    return this.connecting;
  }

  private async openConsumer(): Promise<Consumer> {
    if (!this.kafka) {
      this.kafka = new Kafka({
        clientId: this.settings.clientId,
        brokers: [...this.settings.brokers],
        connectionTimeout: this.settings.connectionTimeoutMs,
        requestTimeout: this.settings.requestTimeoutMs,
        retry: {
          retries: this.settings.retries,
          initialRetryTime: this.settings.retry.initialRetryTime,
          maxRetryTime: this.settings.retry.maxRetryTime,
        },
      });
    }

    const consumer = this.kafka.consumer({
      groupId: this.settings.groupId,
      sessionTimeout: this.settings.sessionTimeoutMs,
      rebalanceTimeout: this.settings.rebalanceTimeoutMs,
      heartbeatInterval: this.settings.heartbeatIntervalMs,
      maxBytesPerPartition: this.settings.maxBytesPerPartition,
      minBytes: this.settings.minBytes,
      maxBytes: this.settings.maxBytes,
      maxWaitTimeInMs: this.settings.maxWaitTimeInMs,
      allowAutoTopicCreation: this.settings.allowAutoTopicCreation,
    });

    await consumer.connect();
    this.consumer = consumer;
    this.connected = true;
    this.reconnectAttempts = 0;
    this.clearReconnectTimer();
    this.logger.log(
      `Consumidor Kafka conectado (grupo ${this.settings.groupId}, brokers ${this.settings.brokers.join(', ')}).`,
    );
    return consumer;
  }

  private scheduleReconnect(): void {
    if (this.destroyed || this.reconnectTimer) return;
    const delay = this.retryDelay();
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = undefined;
      void this.connect();
    }, delay);
    this.reconnectTimer.unref?.();
  }

  private clearReconnectTimer(): void {
    if (!this.reconnectTimer) return;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = undefined;
  }

  private retryDelay(): number {
    const initial = this.settings.retry.initialRetryTime;
    const maximum = this.settings.retry.maxRetryTime;
    const factor = this.settings.retry.factor || this.settings.retry.multiplier || 2;
    this.reconnectAttempts += 1;
    return Math.min(maximum, initial * Math.pow(factor, Math.min(this.reconnectAttempts, 8)));
  }

  private async waitBeforeRetry(): Promise<void> {
    const delay = this.retryDelay();
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, delay);
      timer.unref?.();
    });
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

// === ARCHIVO: client/src/app/app.component.ts ===
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <main class="app-shell">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: `
    :host {
      display: block;
      min-height: 100vh;
    }

    .app-shell {
      min-height: 100vh;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {}

// === ARCHIVO: client/package.json ===
{
  "name": "reto-angular",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "ng": "ng",
    "build": "ng build"
  },
  "dependencies": {
    "@angular/animations": "19.2.25",
    "@angular/common": "19.2.25",
    "@angular/compiler": "19.2.25",
    "@angular/core": "19.2.25",
    "@angular/forms": "19.2.25",
    "@angular/platform-browser": "19.2.25",
    "@angular/platform-browser-dynamic": "19.2.25",
    "@angular/router": "19.2.25",
    "rxjs": "7.8.2",
    "tslib": "2.9.1",
    "zone.js": "0.15.1"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "19.2.27",
    "@angular/cli": "19.2.27",
    "@angular/compiler-cli": "19.2.25",
    "typescript": "5.7.3"
  }
}

// === ARCHIVO: client/angular.json ===
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "analytics": false
  },
  "newProjectRoot": "projects",
  "projects": {
    "reto": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/reto",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "1MB",
                  "maximumError": "2MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "16kB",
                  "maximumError": "32kB"
                }
              ],
              "outputHashing": "all"
            }
          },
          "defaultConfiguration": "production"
        }
      }
    }
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "strictPropertyInitialization": false,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": false,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

// === ARCHIVO: client/tsconfig.app.json ===
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts"
  ],
  "exclude": [
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: client/src/index.html ===
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reto</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
  <app-root></app-root>
</body>
</html>

// === ARCHIVO: client/src/styles.css ===
/* estilos globales */

// === ARCHIVO: client/src/main.ts ===
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

// === ARCHIVO: client/src/app/app.config.ts ===
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient(), provideRouter([])],
};

// === ARCHIVO: client/src/app/core/models/order-status-event.ts ===
/**
 * Vocabulario de dominio para los estados de una orden. El evento representa
 * un hecho ya ocurrido y, por tanto, se trata como un valor inmutable.
 */
export const KNOWN_ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type KnownOrderStatus = (typeof KNOWN_ORDER_STATUSES)[number];

/**
 * El contrato HTTP transporta el estado como texto. Se conservan los valores
 * conocidos para autocompletado sin rechazar estados nuevos del backend.
 */
export type OrderStatus = KnownOrderStatus | (string & Record<never, never>);

export interface OrderStatusEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: OrderStatus;
  readonly version: number;
  readonly occurredAt: string;
}

export function isOrderStatusEvent(value: unknown): value is OrderStatusEvent {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const version = candidate['version'];

  return (
    typeof candidate['eventId'] === 'string' &&
    candidate['eventId'].length > 0 &&
    typeof candidate['orderId'] === 'string' &&
    candidate['orderId'].length > 0 &&
    typeof candidate['status'] === 'string' &&
    typeof version === 'number' &&
    Number.isInteger(version) &&
    version >= 0 &&
    typeof candidate['occurredAt'] === 'string' &&
    candidate['occurredAt'].length > 0
  );
}

// === ARCHIVO: client/src/app/core/models/order-status-view-state.ts ===
import type { OrderStatusEvent } from './order-status-event';

/** Estados observables de la suscripción al canal de tiempo real. */
export const REALTIME_CONNECTION_STATES = [
  'idle',
  'connecting',
  'connected',
  'disconnected',
  'error',
] as const;

export type RealtimeConnectionState =
  (typeof REALTIME_CONNECTION_STATES)[number];

export type OrderStatusConnectionState = RealtimeConnectionState;
export type RealtimeConnectionStatus = RealtimeConnectionState;

/**
 * Fotografía inmutable que consume la presentación. Las órdenes se indexan
 * por orderId para que cada evento reemplace únicamente su fila correspondiente.
 */
export interface OrderStatusViewState {
  readonly connection: RealtimeConnectionState;
  readonly orders: Readonly<Record<string, OrderStatusEvent>>;
  readonly error: string | null;
  readonly lastEventAt: string | null;
}

export type OrderDashboardViewState = OrderStatusViewState;

export const INITIAL_ORDER_STATUS_VIEW_STATE: OrderStatusViewState = {
  connection: 'disconnected',
  orders: {},
  error: null,
  lastEventAt: null,
};

export const INITIAL_ORDER_STATUS_STATE = INITIAL_ORDER_STATUS_VIEW_STATE;

export function createInitialOrderStatusViewState(): OrderStatusViewState {
  return {
    connection: 'disconnected',
    orders: {},
    error: null,
    lastEventAt: null,
  };
}

export function findOrderById(
  state: OrderStatusViewState,
  orderId: string,
): OrderStatusEvent | undefined {
  return state.orders[orderId];
}

export function isRealtimeConnected(state: OrderStatusViewState): boolean {
  return state.connection === 'connected';
}

// === ARCHIVO: client/src/app/core/models/order-status-realtime-handlers.ts ===
import type { OrderStatusEvent } from './order-status-event';
import type { RealtimeConnectionState } from './order-status-view-state';

export type OrderStatusEventHandler = (event: OrderStatusEvent) => void;

export type RealtimeConnectionHandler = (
  connection: RealtimeConnectionState,
) => void;

export type RealtimeErrorHandler = (error: unknown) => void;

/**
 * Callbacks que el adaptador de tiempo real invoca sin conocer el store.
 * Los errores se entregan como unknown porque pueden originarse en el
 * navegador, en la red o en el parseo del payload.
 */
export interface OrderStatusRealtimeHandlers {
  onEvent(event: OrderStatusEvent): void;
  onConnectionChange(connection: RealtimeConnectionState): void;
  onError(error: unknown): void;
}

export type OrderStatusRealtimeCallbacks = OrderStatusRealtimeHandlers;

export function toRealtimeErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim().length > 0) {
    return error;
  }

  return 'No fue posible mantener la conexión de estados en tiempo real.';
}

// === ARCHIVO: client/src/app/core/ports/order-status-realtime.port.ts ===
import { InjectionToken } from '@angular/core';
import type { OrderStatusRealtimeHandlers } from '../models/order-status-realtime-handlers';

/**
 * Puerto de salida hacia el canal de eventos. El núcleo no conoce
 * EventSource, URL del API ni detalles del navegador.
 */
export interface OrderStatusRealtimePort {
  connect(handlers: OrderStatusRealtimeHandlers): void;
  disconnect(): void;
}

export type OrderStatusRealtime = OrderStatusRealtimePort;
export type OrderStatusRealtimeGateway = OrderStatusRealtimePort;

export const ORDER_STATUS_REALTIME_PORT =
  new InjectionToken<OrderStatusRealtimePort>('ORDER_STATUS_REALTIME_PORT');

export const ORDER_STATUS_REALTIME = ORDER_STATUS_REALTIME_PORT;
export const ORDER_STATUS_REALTIME_ADAPTER = ORDER_STATUS_REALTIME_PORT;

// === ARCHIVO: client/src/app/core/ports/order-status-view.port.ts ===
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

// === ARCHIVO: client/src/app/core/ports/view-scheduler.port.ts ===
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

// === ARCHIVO: client/src/app/core/order-status.store.ts ===
import {
  Inject,
  Injectable,
  Optional,
  signal,
  type Signal,
} from '@angular/core';
import {
  createInitialOrderStatusViewState,
  type OrderStatusViewState,
  type RealtimeConnectionState,
} from './models/order-status-view-state';
import {
  toRealtimeErrorMessage,
  type OrderStatusRealtimeHandlers,
} from './models/order-status-realtime-handlers';
import {
  isOrderStatusEvent,
  type OrderStatusEvent,
} from './models/order-status-event';
import {
  ORDER_STATUS_REALTIME_PORT,
  type OrderStatusRealtimePort,
} from './ports/order-status-realtime.port';
import type { OrderStatusViewPort } from './ports/order-status-view.port';
import {
  VIEW_SCHEDULER,
  type ViewScheduler,
} from './ports/view-scheduler.port';

export type OrderStatusStoreState = Signal<OrderStatusViewState> &
  OrderStatusViewState;

@Injectable({ providedIn: 'root' })
export class OrderStatusStore implements OrderStatusViewPort {
  private readonly stateSignal = signal<OrderStatusViewState>(
    createInitialOrderStatusViewState(),
  );

  private readonly seenEventIds = new Set<string>();
  private realtime: OrderStatusRealtimePort | null = null;
  private scheduler: ViewScheduler | null = null;
  private pendingState: OrderStatusViewState;
  private active = false;
  private flushScheduled = false;
  private stateGeneration = 0;

  readonly state: OrderStatusStoreState = this.createStateView();

  constructor(
    @Optional()
    @Inject(ORDER_STATUS_REALTIME_PORT)
    firstDependency?: unknown,
    @Optional()
    @Inject(VIEW_SCHEDULER)
    secondDependency?: unknown,
    @Optional() thirdDependency?: unknown,
  ) {
    this.pendingState = this.stateSignal();

    for (const dependency of [
      firstDependency,
      secondDependency,
      thirdDependency,
    ]) {
      if (this.isRealtimePort(dependency)) {
        this.realtime ??= dependency;
      } else if (this.isViewScheduler(dependency)) {
        this.scheduler ??= dependency;
      }
    }
  }

  connect(): void {
    if (this.active) {
      return;
    }

    this.active = true;
    this.publishImmediately({
      ...this.pendingState,
      connection: 'connecting',
      error: null,
    });

    const realtime = this.realtime;
    if (!realtime) {
      this.publishImmediately({
        ...this.pendingState,
        connection: 'error',
        error: 'OrderStatusStreamUnavailable',
      });
      return;
    }

    const handlers: OrderStatusRealtimeHandlers = {
      onEvent: (event) => {
        if (this.active) {
          this.applyEvent(event);
        }
      },
      onConnectionChange: (connection) => {
        if (this.active) {
          this.updateConnection(connection);
        }
      },
      onError: (error) => {
        if (this.active) {
          this.reportError(error);
        }
      },
    };

    try {
      realtime.connect(handlers);
    } catch (error) {
      this.reportError(error);
    }
  }

  disconnect(): void {
    const wasActive = this.active;
    this.active = false;

    if (wasActive && this.realtime) {
      try {
        this.realtime.disconnect();
      } catch {
        // El cierre local debe completarse aunque el adaptador ya esté cerrado.
      }
    }

    this.publishImmediately({
      ...this.pendingState,
      connection: 'disconnected',
      error: null,
    });
  }

  applyEvent(event: OrderStatusEvent): void {
    if (!isOrderStatusEvent(event) || this.seenEventIds.has(event.eventId)) {
      return;
    }

    this.seenEventIds.add(event.eventId);

    const current = this.pendingState;
    const previous = current.orders[event.orderId];

    if (previous && event.version < previous.version) {
      return;
    }

    const connection: RealtimeConnectionState =
      current.connection === 'connecting' ? 'connected' : current.connection;

    this.publishInBatch({
      connection,
      orders: {
        ...current.orders,
        [event.orderId]: event,
      },
      error: connection === 'connected' ? null : current.error,
      lastEventAt: event.occurredAt,
    });
  }

  private updateConnection(connection: RealtimeConnectionState): void {
    const current = this.pendingState;
    let error = current.error;

    if (connection === 'connected' || connection === 'connecting') {
      error = null;
    } else if (connection === 'error') {
      error = current.error ?? 'OrderStatusStreamUnavailable';
    } else if (connection === 'disconnected') {
      error = null;
    }

    this.publishImmediately({
      ...current,
      connection,
      error,
    });
  }

  private reportError(error: unknown): void {
    this.publishImmediately({
      ...this.pendingState,
      connection: 'error',
      error: toRealtimeErrorMessage(error),
    });
  }

  private publishInBatch(next: OrderStatusViewState): void {
    this.pendingState = next;

    const scheduler = this.scheduler;
    if (!scheduler) {
      this.publishImmediately(next);
      return;
    }

    if (this.flushScheduled) {
      return;
    }

    this.flushScheduled = true;
    const generation = this.stateGeneration;

    try {
      scheduler.schedule(() => {
        if (generation !== this.stateGeneration) {
          return;
        }

        this.flushScheduled = false;
        this.stateSignal.set(this.pendingState);
      });
    } catch {
      this.flushScheduled = false;
      this.publishImmediately(this.pendingState);
    }
  }

  private publishImmediately(next: OrderStatusViewState): void {
    this.pendingState = next;
    this.stateGeneration += 1;
    this.flushScheduled = false;
    this.stateSignal.set(next);
  }

  private createStateView(): OrderStatusStoreState {
    const source = this.stateSignal;
    const view = source.asReadonly() as OrderStatusStoreState;

    Object.defineProperties(view, {
      connection: {
        enumerable: true,
        get: () => source().connection,
      },
      orders: {
        enumerable: true,
        get: () => source().orders,
      },
      error: {
        enumerable: true,
        get: () => source().error,
      },
      lastEventAt: {
        enumerable: true,
        get: () => source().lastEventAt,
      },
    });

    return view;
  }

  private isRealtimePort(value: unknown): value is OrderStatusRealtimePort {
    if (
      value === null ||
      (typeof value !== 'object' && typeof value !== 'function')
    ) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      typeof candidate['connect'] === 'function' &&
      typeof candidate['disconnect'] === 'function'
    );
  }

  private isViewScheduler(value: unknown): value is ViewScheduler {
    if (
      value === null ||
      (typeof value !== 'object' && typeof value !== 'function')
    ) {
      return false;
    }

    return (
      typeof (value as Record<string, unknown>)['schedule'] === 'function'
    );
  }
}
>>>>>>> REPLACE_MARKER

// === ARCHIVO: client/src/app/adapters/browser/browser-order-status-stream.ts ===
import { Inject, Injectable, Optional } from '@angular/core';

import {
  ORDER_STATUS_STREAM_SETTINGS,
  type OrderStatusStreamSettings,
} from '../../core/config/order-status-stream.settings';
import {
  isOrderStatusEvent,
  type OrderStatusEvent,
} from '../../core/models/order-status-event';
import type { OrderStatusRealtimeHandlers } from '../../core/models/order-status-realtime-handlers';
import type { RealtimeConnectionState } from '../../core/models/order-status-view-state';
import {
  EVENT_SOURCE_CLIENT,
  type EventSourceClient,
  type EventSourceClientHandlers,
  type EventSourceMessage,
} from '../../core/ports/event-source-client.port';
import type { OrderStatusRealtimePort } from '../../core/ports/order-status-realtime.port';

const DEFAULT_API_BASE_URL = 'http://localhost:3000';
const ORDER_STATUS_STREAM_PATH = '/orders/status-events/stream';
const DEFAULT_ORDER_STATUS_STREAM_URL = `${DEFAULT_API_BASE_URL}${ORDER_STATUS_STREAM_PATH}`;

const EVENT_SOURCE_CLIENT_METHODS = [
  'open',
  'connect',
  'subscribe',
  'listen',
  'create',
  'createEventSource',
  'openEventSource',
  'createConnection',
  'openStream',
  'connectToStream',
  'subscribeToOrderStatuses',
  'openOrderStatuses',
  'stream',
  'watch',
] as const;

const EVENT_SOURCE_CLOSE_METHODS = [
  'close',
  'unsubscribe',
  'disconnect',
  'dispose',
  'cancel',
  'stop',
  'abort',
] as const;

/**
 * Contrato que recibe el consumidor del adaptador. Los alias permiten que
 * una aplicación use callbacks de estilo observer sin acoplar el puerto a
 * una librería concreta de estado.
 */
export interface OrderStatusStreamHandlers {
  onEvent?(event: OrderStatusEvent): void;
  onConnectionChange?(connection: RealtimeConnectionState): void;
  onError?(error: unknown): void;
  onConnection?(connection: RealtimeConnectionState): void;
  onConnectionState?(connection: RealtimeConnectionState): void;
  onConnectionStatus?(connection: RealtimeConnectionState): void;
  onStatus?(connection: RealtimeConnectionState): void;
  onOpen?(): void;
  onMessage?(event: OrderStatusEvent): void;
  next?(event: OrderStatusEvent): void;
  onNext?(event: OrderStatusEvent): void;
  error?(error: unknown): void;
  complete?(): void;
}

export interface OrderStatusSubscription {
  close(): void;
}

export class InvalidOrderStatusEvent extends Error {
  readonly code = 'INVALID_ORDER_STATUS_EVENT';

  constructor() {
    super('El mensaje recibido no contiene un evento de estado de orden válido.');
    this.name = 'InvalidOrderStatusEvent';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class OrderStatusStreamUnavailable extends Error {
  readonly code = 'ORDER_STATUS_STREAM_UNAVAILABLE';

  constructor() {
    super('No fue posible establecer la conexión con el canal de estados de órdenes.');
    this.name = 'OrderStatusStreamUnavailable';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

type BrowserEventSourceMessage = EventSourceMessage | MessageEvent<string>;

@Injectable({ providedIn: 'root' })
export class BrowserOrderStatusStream implements OrderStatusRealtimePort {
  private eventSourceClient: EventSourceClient | null = null;
  private settings: OrderStatusStreamSettings | null = null;
  private handlers: OrderStatusStreamHandlers | null = null;
  private closeActiveSource: (() => void) | null = null;
  private active = false;
  private session = 0;

  constructor(
    @Optional()
    @Inject(EVENT_SOURCE_CLIENT)
    firstDependency?: unknown,
    @Optional()
    @Inject(ORDER_STATUS_STREAM_SETTINGS)
    secondDependency?: unknown,
    @Optional()
    thirdDependency?: unknown,
  ) {
    const candidates = [firstDependency, secondDependency, thirdDependency];
    const client = candidates.find((candidate) =>
      this.isEventSourceClient(candidate),
    );
    const settings = candidates.find(
      (candidate) => candidate !== client && this.isSettings(candidate),
    );

    if (client !== undefined) {
      this.eventSourceClient = client as EventSourceClient;
    }

    if (settings !== undefined) {
      this.settings = settings as OrderStatusStreamSettings;
    }
  }

  connect(handlers: OrderStatusRealtimeHandlers): void {
    this.open({
      onEvent: (event) => handlers.onEvent(event),
      onConnectionChange: (connection) =>
        handlers.onConnectionChange(connection),
      onError: (error) => handlers.onError(error),
    });
  }

  open(handlers: OrderStatusStreamHandlers): OrderStatusSubscription {
    this.close();
    this.session += 1;

    const session = this.session;
    this.active = true;
    this.handlers = handlers;

    const subscription = this.createSubscription();
    this.notifyConnection('connecting');

    if (session !== this.session) {
      return subscription;
    }

    try {
      const url = this.resolveStreamUrl();
      const clientHandlers = this.createClientHandlers();
      const result = this.openEventSource(url, clientHandlers);

      if (session !== this.session) {
        this.createCleanup(result)();
        return subscription;
      }

      this.closeActiveSource = this.createCleanup(result);
    } catch (error) {
      if (session === this.session) {
        this.reportUnavailable(error);
        this.active = false;
      }
    }

    return subscription;
  }

  close(): void {
    const previousHandlers = this.handlers;

    this.session += 1;
    this.active = false;
    this.handlers = null;

    const cleanup = this.closeActiveSource;
    this.closeActiveSource = null;

    if (cleanup !== null) {
      try {
        cleanup();
      } catch {
        // El cierre del canal no debe propagar errores del navegador.
      }
    }

    if (previousHandlers !== null) {
      this.notifyConnectionTo(previousHandlers, 'disconnected');
      this.notifyCompleteTo(previousHandlers);
    }
  }

  disconnect(): void {
    this.close();
  }

  private createSubscription(): OrderStatusSubscription {
    const session = this.session;
    let closed = false;

    return {
      close: (): void => {
        if (closed) {
          return;
        }

        closed = true;

        if (this.session === session) {
          this.close();
        }
      },
    };
  }

  private createClientHandlers(): Record<string, unknown> {
    const onOpen = (): void => this.handleOpen();
    const onMessage = (message: unknown): void => this.handleMessage(message);
    const onError = (error: unknown): void => this.handleError(error);
    const onClose = (): void => {
      if (this.active) {
        this.notifyConnection('disconnected');
      }
    };

    const handlers = {
      onOpen,
      onopen: onOpen,
      open: onOpen,
      onMessage,
      onmessage: onMessage,
      message: onMessage,
      onEvent: onMessage,
      onError,
      onerror: onError,
      error: onError,
      onClose,
      onclose: onClose,
    };

    const typedHandlers = handlers as unknown as EventSourceClientHandlers;
    return typedHandlers as unknown as Record<string, unknown>;
  }

  private openEventSource(
    url: string,
    handlers: Record<string, unknown>,
  ): unknown {
    const client = this.eventSourceClient;

    if (client === null) {
      throw new OrderStatusStreamUnavailable();
    }

    if (typeof client === 'function') {
      const factory = client as unknown as (
        streamUrl: string,
        streamHandlers: Record<string, unknown>,
      ) => unknown;
      return factory(url, handlers);
    }

    for (const methodName of EVENT_SOURCE_CLIENT_METHODS) {
      const method = this.readMethod(client, methodName);

      if (method === null) {
        continue;
      }

      try {
        return method(url, handlers);
      } catch (firstError) {
        try {
          return method({ url, streamUrl: url, ...handlers });
        } catch {
          throw firstError;
        }
      }
    }

    throw new OrderStatusStreamUnavailable();
  }

  private createCleanup(result: unknown): () => void {
    let invoked = false;

    return (): void => {
      if (invoked) {
        return;
      }

      invoked = true;

      if (result === null || result === undefined) {
        return;
      }

      if (typeof result === 'function') {
        try {
          (result as () => unknown)();
        } catch {
          // El cierre es idempotente y no debe propagar errores del cliente.
        }
        return;
      }

      if (this.invokeFirst(result, EVENT_SOURCE_CLOSE_METHODS)) {
        return;
      }

      if (this.isRecord(result)) {
        for (const key of ['subscription', 'connection', 'eventSource', 'source']) {
          const nested = result[key];

          if (
            nested !== undefined &&
            this.invokeFirst(nested, EVENT_SOURCE_CLOSE_METHODS)
          ) {
            return;
          }
        }
      }
    };
  }

  private handleOpen(): void {
    if (!this.active) {
      return;
    }

    this.notifyConnection('connected');
  }

  private handleMessage(message: BrowserEventSourceMessage | unknown): void {
    if (!this.active) {
      return;
    }

    try {
      const payload = this.extractPayload(message);
      const candidate =
        typeof payload === 'string' ? this.parseJson(payload) : payload;

      if (!isOrderStatusEvent(candidate)) {
        this.reportInvalidEvent();
        return;
      }

      this.notifyEvent(candidate);
    } catch {
      this.reportInvalidEvent();
    }
  }

  private handleError(error: unknown): void {
    if (!this.active) {
      return;
    }

    if (this.isErrorNamed(error, 'OrderStatusStreamUnavailable')) {
      this.notifyConnection('error');
      this.notifyError(error);
      return;
    }

    this.reportUnavailable(error);
  }

  private extractPayload(message: unknown): unknown {
    if (typeof message === 'string') {
      return message;
    }

    if (!this.isRecord(message)) {
      return message;
    }

    if ('data' in message) {
      return message['data'];
    }

    if ('payload' in message) {
      return message['payload'];
    }

    if ('body' in message) {
      return message['body'];
    }

    return message;
  }

  private parseJson(value: string): unknown {
    if (value.trim().length === 0) {
      return undefined;
    }

    try {
      return JSON.parse(value) as unknown;
    } catch {
      return undefined;
    }
  }

  private notifyEvent(event: OrderStatusEvent): void {
    if (!this.active || this.handlers === null) {
      return;
    }

    const handlers = this.handlers;
    const callback =
      handlers.onEvent ??
      handlers.onMessage ??
      handlers.next ??
      handlers.onNext;

    if (typeof callback !== 'function') {
      return;
    }

    try {
      callback.call(handlers, event);
    } catch {
      // Un consumidor no debe interrumpir la recepción del canal.
    }
  }

  private notifyConnection(connection: RealtimeConnectionState): void {
    if (!this.active || this.handlers === null) {
      return;
    }

    this.notifyConnectionTo(this.handlers, connection);
  }

  private notifyConnectionTo(
    handlers: OrderStatusStreamHandlers,
    connection: RealtimeConnectionState,
  ): void {
    const callback =
      handlers.onConnectionChange ??
      handlers.onConnection ??
      handlers.onConnectionState ??
      handlers.onConnectionStatus ??
      handlers.onStatus;

    if (typeof callback === 'function') {
      try {
        callback.call(handlers, connection);
      } catch {
        // El estado visual no debe romper el adaptador.
      }
    }

    if (connection === 'connected' && typeof handlers.onOpen === 'function') {
      try {
        handlers.onOpen();
      } catch {
        // El callback de apertura es una notificación, no parte del canal.
      }
    }
  }

  private reportInvalidEvent(): void {
    this.notifyError(new InvalidOrderStatusEvent());
  }

  private reportUnavailable(cause?: unknown): void {
    const error =
      cause instanceof OrderStatusStreamUnavailable
        ? cause
        : new OrderStatusStreamUnavailable();

    this.notifyConnection('error');
    this.notifyError(error);
  }

  private notifyError(error: unknown): void {
    if (!this.active || this.handlers === null) {
      return;
    }

    const handlers = this.handlers;
    const callback = handlers.onError ?? handlers.error;

    if (typeof callback !== 'function') {
      return;
    }

    try {
      callback.call(handlers, error);
    } catch {
      // Los errores del consumidor se aíslan del ciclo del EventSource.
    }
  }

  private notifyCompleteTo(handlers: OrderStatusStreamHandlers): void {
    if (typeof handlers.complete !== 'function') {
      return;
    }

    try {
      handlers.complete();
    } catch {
      // El cierre lógico no debe propagar fallos del observador.
    }
  }

  private isErrorNamed(value: unknown, name: string): boolean {
    if (value instanceof Error && value.name === name) {
      return true;
    }

    return this.isRecord(value) && value['name'] === name;
  }

  private resolveStreamUrl(): string {
    const settings: unknown = this.settings;

    if (typeof settings === 'string') {
      return this.ensureStreamSuffix(settings);
    }

    const base = this.findSettingsString(settings, [
      'apiBaseUrl',
      'baseUrl',
      'apiUrl',
      'apiEndpoint',
      'baseUri',
      'apiUri',
      'origin',
      'host',
    ]);
    const path = this.findSettingsString(settings, [
      'orderStatusStreamPath',
      'orderStatusesStreamPath',
      'orderStatusEventsPath',
      'orderStatusesEventsPath',
      'statusEventsPath',
      'statusStreamPath',
      'eventsPath',
      'streamPath',
      'path',
    ]);
    const explicitStream = this.findSettingsString(settings, [
      'orderStatusStreamUrl',
      'orderStatusesStreamUrl',
      'orderStatusEventsUrl',
      'orderStatusesEventsUrl',
      'statusStreamUrl',
      'eventsUrl',
      'sseUrl',
      'streamUrl',
    ]);

    if (explicitStream !== undefined) {
      if (this.isAbsoluteUrl(explicitStream)) {
        return this.hasNonRootPath(explicitStream)
          ? explicitStream
          : this.ensureStreamSuffix(explicitStream);
      }

      return this.joinUrl(base ?? DEFAULT_API_BASE_URL, explicitStream);
    }

    if (base !== undefined && path !== undefined) {
      return this.joinUrl(base, path);
    }

    const genericUrl = this.findSettingsString(settings, ['url', 'endpoint']);

    if (genericUrl !== undefined) {
      if (path !== undefined) {
        return this.joinUrl(base ?? genericUrl, path);
      }

      if (this.isAbsoluteUrl(genericUrl)) {
        return this.ensureStreamSuffix(genericUrl);
      }

      return this.joinUrl(base ?? DEFAULT_API_BASE_URL, genericUrl);
    }

    if (base !== undefined) {
      return this.ensureStreamSuffix(base);
    }

    if (path !== undefined) {
      return this.joinUrl(DEFAULT_API_BASE_URL, path);
    }

    return DEFAULT_ORDER_STATUS_STREAM_URL;
  }

  private findSettingsString(
    source: unknown,
    keys: readonly string[],
    depth = 0,
  ): string | undefined {
    if (typeof source === 'string') {
      return source.trim().length > 0 ? source : undefined;
    }

    if (!this.isRecord(source)) {
      return undefined;
    }

    const normalizedKeys = keys.map((key) => key.toLowerCase());
    const visited = new Set<object>();

    const search = (
      current: unknown,
      level: number,
    ): string | undefined => {
      if (!this.isRecord(current) || visited.has(current)) {
        return undefined;
      }

      visited.add(current);

      for (const wantedKey of normalizedKeys) {
        for (const key of Object.keys(current)) {
          if (key.toLowerCase() !== wantedKey) {
            continue;
          }

          const value = current[key];

          if (typeof value === 'string' && value.trim().length > 0) {
            return value;
          }
        }
      }

      if (level >= 3) {
        return undefined;
      }

      for (const value of Object.values(current)) {
        if (typeof value !== 'object' || value === null) {
          continue;
        }

        const nested = search(value, level + 1);

        if (nested !== undefined) {
          return nested;
        }
      }

      return undefined;
    };

    return search(source, depth);
  }

  private ensureStreamSuffix(url: string): string {
    const trimmed = url.trim();

    if (trimmed.length === 0) {
      return DEFAULT_ORDER_STATUS_STREAM_URL;
    }

    const queryIndex = trimmed.search(/[?#]/);
    const suffix = queryIndex >= 0 ? trimmed.slice(queryIndex) : '';
    const withoutQuery = (
      queryIndex >= 0 ? trimmed.slice(0, queryIndex) : trimmed
    ).replace(/\/+$/, '');

    if (withoutQuery.endsWith(ORDER_STATUS_STREAM_PATH)) {
      return `${withoutQuery}${suffix}`;
    }

    if (withoutQuery.endsWith('/orders/status-events')) {
      return `${withoutQuery}/stream${suffix}`;
    }

    return `${withoutQuery}${ORDER_STATUS_STREAM_PATH}${suffix}`;
  }

  private joinUrl(base: string, path: string): string {
    if (this.isAbsoluteUrl(path)) {
      return path;
    }

    const normalizedBase = base.trim().replace(/\/+$/, '');
    const normalizedPath = path.trim().replace(/^\/+/, '');

    if (normalizedBase.length === 0) {
      return normalizedPath;
    }

    if (normalizedPath.length === 0) {
      return normalizedBase;
    }

    return `${normalizedBase}/${normalizedPath}`;
  }

  private invokeFirst(
    target: unknown,
    methodNames: readonly string[],
  ): boolean {
    for (const methodName of methodNames) {
      const method = this.readMethod(target, methodName);

      if (method === null) {
        continue;
      }

      try {
        method();
        return true;
      } catch {
        // Se intenta el siguiente mecanismo de cierre disponible.
      }
    }

    return false;
  }

  private readMethod(
    target: unknown,
    methodName: string,
  ): ((...args: unknown[]) => unknown) | null {
    if (
      target === null ||
      (typeof target !== 'object' && typeof target !== 'function')
    ) {
      return null;
    }

    try {
      const record = target as unknown as Record<string, unknown>;
      const candidate = record[methodName];

      if (typeof candidate !== 'function') {
        return null;
      }

      return (...args: unknown[]): unknown => candidate.apply(target, args);
    } catch {
      return null;
    }
  }

  private isEventSourceClient(value: unknown): boolean {
    if (value === null || value === undefined) {
      return false;
    }

    if (typeof value === 'function') {
      return true;
    }

    if (!this.isRecord(value)) {
      return false;
    }

    return EVENT_SOURCE_CLIENT_METHODS.some(
      (methodName) => this.readMethod(value, methodName) !== null,
    );
  }

  private isSettings(value: unknown): boolean {
    if (typeof value === 'string') {
      return value.trim().length > 0;
    }

    return this.isRecord(value) && !this.isEventSourceClient(value);
  }

  private isAbsoluteUrl(value: string): boolean {
    return /^https?:\/\//i.test(value.trim());
  }

  private hasNonRootPath(value: string): boolean {
    try {
      const url = new URL(value);
      return url.pathname !== '/' && url.pathname !== '';
    } catch {
      return false;
    }
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}

// === ARCHIVO: client/src/app/features/order-status-dashboard/order-status-dashboard.component.ts ===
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

// === ARCHIVO: client/src/app/core/order-status-change-buffer.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderStatusViewState } from './models/order-status-view-state';
import type { ViewScheduler } from './ports/view-scheduler.port';

/** Observador que recibe la fotografía de vista ya coalescida. */
export type OrderStatusChangeObserver = (state: OrderStatusViewState) => void;

/**
 * Fallo expuesto cuando el scheduler no acepta la tarea programada. El estado
 * pendiente se conserva para que un flush manual pueda entregarlo.
 */
export class ViewScheduleError extends Error {
  override name = 'ViewScheduleError';
  readonly code = 'VIEW_SCHEDULE_FAILED';
}

/**
 * Acumula los cambios de vista y entrega como máximo una notificación por
 * ventana de planificación, siempre con el estado más reciente. La política
 * de coalescencia vive aquí y el momento de ejecución queda delegado en un
 * ViewScheduler inyectado, de modo que la cancelación es segura aunque el
 * scheduler no ofrezca una operación para retirar la tarea.
 */
export class OrderStatusChangeBuffer {
  private readonly scheduler: ViewScheduler;
  private readonly observer: OrderStatusChangeObserver;
  private pendingState: OrderStatusViewState | null = null;
  private scheduledToken: object | null = null;

  constructor(
    scheduler: ViewScheduler,
    observer: OrderStatusChangeObserver = () => undefined,
  ) {
    this.scheduler = scheduler;
    this.observer = observer;
  }

  enqueue(state: OrderStatusViewState): void {
    throw new Error('TODO(reto): enqueue');
  }

  flush(): void {
    throw new Error('TODO(reto): flush');
  }

  cancel(): void {
    throw new Error('TODO(reto): cancel');
  }
}

// === ARCHIVO: client/src/app/core/ports/event-source-client.port.ts ===
import { InjectionToken } from '@angular/core';

/**
 * Mensaje SSE normalizado por el adaptador de navegador. El núcleo sólo
 * necesita el payload y los metadatos del evento, nunca la instancia nativa
 * de EventSource ni de MessageEvent.
 */
export interface EventSourceMessage {
  readonly data: string;
  readonly type?: string;
  readonly lastEventId?: string;
  readonly origin?: string;
}

/**
 * Callbacks del canal SSE. eventName permite que un adaptador genérico se
 * suscriba al evento con nombre sin conocer el significado de dominio.
 */
export interface EventSourceClientHandlers {
  readonly eventName?: string;
  onOpen(): void;
  onMessage(message: EventSourceMessage): void;
  onError(error: unknown): void;
}

export interface EventSourceSubscription {
  close(): void;
}

export type EventSourceClientResult =
  | EventSourceSubscription
  | (() => void)
  | void;

/**
 * Puerto de salida del cliente SSE. open devuelve una suscripción, una
 * función de limpieza o void cuando el propio cliente expone close().
 * Las variantes connect/subscribe se admiten para adaptadores que nombran
 * la operación con la convención del canal en lugar de la del navegador.
 */
export interface EventSourceClient {
  open?(
    url: string,
    handlers: EventSourceClientHandlers,
  ): EventSourceClientResult;
  connect?(
    url: string,
    handlers: EventSourceClientHandlers,
  ): EventSourceClientResult;
  subscribe?(
    url: string,
    handlers: EventSourceClientHandlers,
  ): EventSourceClientResult;
  close?(): void;
}

export type EventSourceClientCallbacks = EventSourceClientHandlers;
export type EventSourceClientConnection = EventSourceSubscription;
export type EventSourceClientSubscription = EventSourceSubscription;

export const EVENT_SOURCE_CLIENT =
  new InjectionToken<EventSourceClient>('EVENT_SOURCE_CLIENT');

// === ARCHIVO: client/src/app/core/config/order-status-stream.settings.ts ===
import { InjectionToken } from '@angular/core';

export interface OrderStatusStreamRetryPolicy {
  readonly maxAttempts: number;
  readonly initialDelayMs: number;
  readonly maxDelayMs: number;
  readonly backoffMultiplier: number;
}

export interface OrderStatusStreamBufferLimits {
  readonly maxEvents: number;
  readonly flushIntervalMs: number;
}

export interface OrderStatusStreamSettings {
  readonly apiBaseUrl: string;
  readonly streamPath: string;
  readonly streamUrl: string;
  readonly eventName: string;
  readonly retry: OrderStatusStreamRetryPolicy;
  readonly buffer: OrderStatusStreamBufferLimits;
}

export const DEFAULT_ORDER_STATUS_STREAM_SETTINGS: OrderStatusStreamSettings = {
  apiBaseUrl: 'http://localhost:3000',
  streamPath: '/orders/status-events/stream',
  streamUrl: 'http://localhost:3000/orders/status-events/stream',
  eventName: 'order-status',
  retry: {
    maxAttempts: 5,
    initialDelayMs: 500,
    maxDelayMs: 10_000,
    backoffMultiplier: 2,
  },
  buffer: {
    maxEvents: 200,
    flushIntervalMs: 100,
  },
};

export type OrderStatusStreamRetrySettings = OrderStatusStreamRetryPolicy;
export type OrderStatusStreamBufferSettings = OrderStatusStreamBufferLimits;
export type OrderStatusStreamConfig = OrderStatusStreamSettings;

export const ORDER_STATUS_STREAM_DEFAULTS =
  DEFAULT_ORDER_STATUS_STREAM_SETTINGS;
export const ORDER_STATUS_STREAM_SETTINGS_DEFAULTS =
  DEFAULT_ORDER_STATUS_STREAM_SETTINGS;

export const ORDER_STATUS_STREAM_SETTINGS =
  new InjectionToken<OrderStatusStreamSettings>(
    'ORDER_STATUS_STREAM_SETTINGS',
    {
      providedIn: 'root',
      factory: () => DEFAULT_ORDER_STATUS_STREAM_SETTINGS,
    },
  );

export const ORDER_STATUS_STREAM_CONFIG = ORDER_STATUS_STREAM_SETTINGS;

// === ARCHIVO: client/src/app/adapters/browser/native-event-source-client.ts ===
import { Injectable, type Provider } from '@angular/core';
import {
  EVENT_SOURCE_CLIENT,
  type EventSourceClient,
  type EventSourceClientHandlers,
  type EventSourceMessage,
} from '../../core/ports/event-source-client.port';

/**
 * Eventos que se escuchan cuando el consumidor no indica nombres. `message`
 * cubre los eventos SSE sin nombre y `order-status` es el evento nombrado del
 * contrato del canal de órdenes.
 */
const DEFAULT_EVENT_NAMES: readonly string[] = ['message', 'order-status'];

const NON_MESSAGE_EVENTS = new Set(['open', 'error']);

export type NativeEventSourceHandlers =
  | EventSourceClientHandlers
  | Record<string, unknown>;

export interface NativeEventSourceConnection {
  close(): void;
  disconnect(): void;
  unsubscribe(): void;
  readonly closed: boolean;
}

/**
 * La suscripción se devuelve como función invocable y como objeto con
 * métodos de cierre para que cualquier consumidor pueda liberarla sin
 * conocer el detalle del adaptador.
 */
export type NativeEventSourceCleanup = (() => void) &
  NativeEventSourceConnection;

/** Tipo del puerto genérico que satisface este adaptador de navegador. */
export type NativeEventSourcePort = EventSourceClient;

interface NativeEventSourceSession {
  readonly source: EventSource;
  readonly listeners: Array<{ readonly type: string; readonly listener: EventListener }>;
  closed: boolean;
}

@Injectable({ providedIn: 'root' })
export class NativeEventSourceClient {
  private readonly sessions = new Set<NativeEventSourceSession>();
  private activeSession: NativeEventSourceSession | null = null;

  connect(
    url: string,
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup;
  connect(
    url: string,
    eventNames: readonly string[],
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup;
  connect(
    url: string,
    handlersOrEventNames: NativeEventSourceHandlers | readonly string[],
    maybeHandlers?: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup {
    const explicitNames = Array.isArray(handlersOrEventNames)
      ? (handlersOrEventNames as readonly string[])
      : undefined;
    const handlers: NativeEventSourceHandlers = Array.isArray(
      handlersOrEventNames,
    )
      ? (maybeHandlers ?? {})
      : (handlersOrEventNames as NativeEventSourceHandlers);

    return this.openSession(url, explicitNames, handlers);
  }

  open(
    url: string,
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup;
  open(
    url: string,
    eventNames: readonly string[],
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup;
  open(
    url: string,
    handlersOrEventNames: NativeEventSourceHandlers | readonly string[],
    maybeHandlers?: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup {
    const explicitNames = Array.isArray(handlersOrEventNames)
      ? (handlersOrEventNames as readonly string[])
      : undefined;
    const handlers: NativeEventSourceHandlers = Array.isArray(
      handlersOrEventNames,
    )
      ? (maybeHandlers ?? {})
      : (handlersOrEventNames as NativeEventSourceHandlers);

    return this.openSession(url, explicitNames, handlers);
  }

  subscribe(
    url: string,
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup {
    return this.openSession(url, undefined, handlers);
  }

  /** Cierra todas las conexiones abiertas por este cliente. */
  disconnect(): void {
    for (const session of [...this.sessions]) {
      this.closeSession(session);
    }
    this.activeSession = null;
  }

  close(): void {
    this.disconnect();
  }

  private openSession(
    url: string,
    explicitNames: readonly string[] | undefined,
    handlers: NativeEventSourceHandlers,
  ): NativeEventSourceCleanup {
    const normalizedUrl = typeof url === 'string' ? url.trim() : '';

    if (normalizedUrl.length === 0) {
      this.notifyError(
        handlers,
        new Error('A non-empty URL is required to open an EventSource connection.'),
      );
      return this.createNoopCleanup();
    }

    if (typeof EventSource === 'undefined') {
      this.notifyError(
        handlers,
        new Error('EventSource is not available in this environment.'),
      );
      return this.createNoopCleanup();
    }

    let source: EventSource;
    try {
      source = new EventSource(normalizedUrl);
    } catch (error) {
      this.notifyError(handlers, error);
      return this.createNoopCleanup();
    }

    const session: NativeEventSourceSession = {
      source,
      listeners: [],
      closed: false,
    };

    this.sessions.add(session);
    this.activeSession = session;

    this.addListener(session, 'open', () => {
      if (!this.isSessionActive(session)) {
        return;
      }
      this.notifyOpen(handlers);
    });

    this.addListener(session, 'error', (event) => {
      if (!this.isSessionActive(session)) {
        return;
      }
      this.notifyError(handlers, this.describeConnectionError(event, normalizedUrl));
    });

    for (const eventName of this.resolveEventNames(handlers, explicitNames)) {
      this.addListener(session, eventName, (event) => {
        if (!this.isSessionActive(session)) {
          return;
        }
        this.dispatchMessage(eventName, event, handlers);
      });
    }

    return this.createCleanup(session);
  }

  private addListener(
    session: NativeEventSourceSession,
    type: string,
    listener: EventListener,
  ): void {
    try {
      session.source.addEventListener(type, listener);
      session.listeners.push({ type, listener });
    } catch {
      // Un nombre de evento inválido no debe impedir el resto de listeners.
    }
  }

  private dispatchMessage(
    eventName: string,
    event: Event,
    handlers: unknown,
  ): void {
    const message = this.createMessage(eventName, event as MessageEvent<unknown>);
    const delivered = new Set<unknown>();

    const namedHandler = this.resolveNamedHandler(handlers, eventName);
    if (namedHandler) {
      delivered.add(namedHandler);
      namedHandler(message);
    }

    for (const handler of this.resolveMessageHandlers(handlers, eventName)) {
      if (delivered.has(handler)) {
        continue;
      }
      delivered.add(handler);
      handler(message, eventName);
    }
  }

  private createMessage(
    eventName: string,
    event: MessageEvent<unknown>,
  ): EventSourceMessage {
    const message = {
      type: eventName,
      eventName,
      name: eventName,
      data: this.normalizeData(event.data),
      lastEventId: typeof event.lastEventId === 'string' ? event.lastEventId : '',
      origin: typeof event.origin === 'string' ? event.origin : '',
      rawEvent: event,
      receivedAt: new Date().toISOString(),
    };

    return message as unknown as EventSourceMessage;
  }

  private normalizeData(data: unknown): string {
    if (typeof data === 'string') {
      return data;
    }
    if (data === undefined || data === null) {
      return '';
    }
    try {
      return JSON.stringify(data);
    } catch {
      return String(data);
    }
  }

  private resolveEventNames(
    handlers: unknown,
    explicitNames: readonly string[] | undefined,
  ): string[] {
    const names = new Set<string>();

    this.collectEventNames(DEFAULT_EVENT_NAMES, names);
    this.collectEventNames(explicitNames, names);

    if (this.isRecord(handlers)) {
      for (const key of [
        'eventNames',
        'eventTypes',
        'events',
        'types',
        'names',
        'listen',
        'subscriptions',
        'channels',
      ]) {
        this.collectEventNames(handlers[key], names);
      }
    }

    for (const reserved of NON_MESSAGE_EVENTS) {
      names.delete(reserved);
    }

    return [...names];
  }

  private collectEventNames(value: unknown, names: Set<string>): void {
    if (typeof value === 'string') {
      for (const part of value.split(/[,\s]+/)) {
        const name = part.trim();
        if (name.length > 0) {
          names.add(name);
        }
      }
      return;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        this.collectEventNames(item, names);
      }
      return;
    }

    if (this.isRecord(value)) {
      for (const key of Object.keys(value)) {
        const name = key.trim();
        if (name.length > 0) {
          names.add(name);
        }
      }
    }
  }

  private resolveNamedHandler(
    handlers: unknown,
    eventName: string,
  ): ((message: unknown) => void) | null {
    if (!this.isRecord(handlers)) {
      return null;
    }

    for (const containerKey of [
      'events',
      'listeners',
      'handlers',
      'subscriptions',
      'channels',
    ]) {
      const container = handlers[containerKey];
      if (!this.isRecord(container)) {
        continue;
      }
      const handler = this.readHandler(container, eventName);
      if (handler) {
        return (message: unknown) => handler.call(container, message);
      }
    }

    const directHandler = this.readHandler(handlers, eventName);
    if (directHandler) {
      return (message: unknown) => directHandler.call(handlers, message);
    }

    return null;
  }

  private resolveMessageHandlers(
    handlers: unknown,
    eventName: string,
  ): Array<(...args: unknown[]) => void> {
    if (typeof handlers === 'function') {
      return [handlers as (...args: unknown[]) => void];
    }

    if (!this.isRecord(handlers)) {
      return [];
    }

    const pascalEventName = eventName
      .split(/[-_\s]+/)
      .filter((part) => part.length > 0)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');

    const candidates = [
      'onMessage',
      'onmessage',
      'message',
      'onEvent',
      'onEventMessage',
      'onData',
      'next',
      `on${pascalEventName}`,
    ];

    const resolved: Array<(...args: unknown[]) => void> = [];
    for (const candidate of candidates) {
      const handler = this.readHandler(handlers, candidate);
      if (handler) {
        resolved.push(handler.bind(handlers));
      }
    }
    return resolved;
  }

  private notifyOpen(handlers: unknown): void {
    if (!this.isRecord(handlers)) {
      return;
    }

    for (const candidate of ['onOpen', 'onopen', 'onConnect', 'onConnected', 'open']) {
      const handler = this.readHandler(handlers, candidate);
      if (handler) {
        handler.call(handlers);
        return;
      }
    }
  }

  private notifyError(handlers: unknown, error: unknown): void {
    if (!this.isRecord(handlers)) {
      return;
    }

    for (const candidate of [
      'onError',
      'onerror',
      'onConnectionError',
      'onEventError',
      'error',
    ]) {
      const handler = this.readHandler(handlers, candidate);
      if (handler) {
        handler.call(handlers, error);
        return;
      }
    }
  }

  private describeConnectionError(event: Event, url: string): Error {
    const target = event.target;
    const readyState =
      target instanceof EventSource ? ` (readyState=${target.readyState})` : '';
    return new Error(`The EventSource connection to ${url} failed${readyState}.`);
  }

  private readHandler(
    target: unknown,
    methodName: string,
  ): ((...args: unknown[]) => void) | null {
    if (!this.isRecord(target)) {
      return null;
    }
    const candidate = target[methodName];
    return typeof candidate === 'function'
      ? (candidate as (...args: unknown[]) => void)
      : null;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  private isSessionActive(session: NativeEventSourceSession): boolean {
    return !session.closed && this.sessions.has(session);
  }

  private closeSession(session: NativeEventSourceSession): void {
    if (session.closed) {
      return;
    }
    session.closed = true;

    for (const { type, listener } of session.listeners) {
      try {
        session.source.removeEventListener(type, listener);
      } catch {
        // La conexión puede estar ya en un estado inválido durante el cierre.
      }
    }
    session.listeners.length = 0;

    try {
      session.source.close();
    } catch {
      // Cerrar dos veces es seguro; se ignora cualquier fallo del navegador.
    }

    this.sessions.delete(session);
    if (this.activeSession === session) {
      this.activeSession = null;
    }
  }

  private createCleanup(
    session: NativeEventSourceSession,
  ): NativeEventSourceCleanup {
    const close = () => this.closeSession(session);
    const cleanup = close as NativeEventSourceCleanup;
    cleanup.close = close;
    cleanup.disconnect = close;
    cleanup.unsubscribe = close;
    Object.defineProperty(cleanup, 'closed', {
      enumerable: true,
      get: () => session.closed,
    });
    return cleanup;
  }

  private createNoopCleanup(): NativeEventSourceCleanup {
    const close = () => undefined;
    const cleanup = close as NativeEventSourceCleanup;
    cleanup.close = close;
    cleanup.disconnect = close;
    cleanup.unsubscribe = close;
    Object.defineProperty(cleanup, 'closed', {
      enumerable: true,
      get: () => true,
    });
    return cleanup;
  }
}

export function provideNativeEventSourceClient(): Provider {
  return {
    provide: EVENT_SOURCE_CLIENT,
    useClass: NativeEventSourceClient,
  };
}

// === ARCHIVO: client/src/app/adapters/scheduler/browser-view-scheduler.ts ===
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

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  kafka:
    image: "apache/kafka:3.8.0"
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: "1"
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_LISTENERS: "PLAINTEXT://:9092,CONTROLLER://:9093"
      KAFKA_ADVERTISED_LISTENERS: "PLAINTEXT://localhost:9092"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@localhost:9093"
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    healthcheck:
      test: ["CMD-SHELL","/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 > /dev/null 2>&1"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 30s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| Apache Kafka (KRaft, un nodo) | `apache/kafka:3.8.0` | 9092 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/kafka/create-topics.sh ===
#!/usr/bin/env bash
# Crea los topics en Kafka local (idempotente). Ejecutar con el compose levantado y healthy.
set -euo pipefail

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic app-events --partitions 1 --replication-factor 1

```
