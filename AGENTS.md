# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de un sistema de eventos en tiempo real con Kafka**.

| | |
|---|---|
| Tema | Consumo de eventos en tiempo real con Kafka |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript / NestJS 10 |
| Patron arquitectonico | hexagonal/clean con puertos y adaptadores; casos de uso en application, adaptadores Kafka y SSE en infrastructure y composición de dependencias con NestJS |
| Tiempo estimado | 10 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- class-transformer 0.5.1
- class-validator 0.15.1
- express 5.3.0
- kafkajs 2.2.4
- reflect-metadata 0.2.2
- rxjs 7.8.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración del entorno y publicación de eventos**: Entorno de desarrollo configurado y lógica para publicar eventos en Kafka.
- **Fase 3 — Optimización y escalabilidad**: Optimizaciones integradas al flujo: compactación de eventos por lote antes de difundirlos y agrupación de notificaciones de estado antes de actualizar la vista, ambas cubiertas con pruebas deterministas.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/application/publish-order-status.ts` — La pieza p1 (fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/order-status-batch-projector.ts` — La pieza p9 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/app/core/order-status-change-buffer.ts` — La pieza p10 (fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración del entorno y publicación de eventos | Validación y construcción de eventos de dominio independientes del broker | `api/src/application/publish-order-status.ts:PublishOrderStatus` | Un comando válido produce un evento con orderId, estado y fecha de ocurrencia y lo publica usando orderId como clave de partición.; Los comandos sin orderId o con un estado no soportado se rechazan antes de invocar el puerto de publicación.; La publicación solo se considera exitosa después del ack del broker; un fallo de Kafka se expone como error de publicación. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración del entorno y publicación de eventos | Adaptación de eventos de dominio a registros Kafka y mapeo de errores del broker | — | Un comando válido produce un evento con orderId, estado y fecha de ocurrencia y lo publica usando orderId como clave de partición.; Los comandos sin orderId o con un estado no soportado se rechazan antes de invocar el puerto de publicación.; La publicación solo se considera exitosa después del ack del broker; un fallo de Kafka se expone como error de publicación. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f3 — Optimización y escalabilidad | Compactación determinista y atómica de lotes para reducir difusiones innecesarias | `api/src/application/order-status-batch-projector.ts:OrderStatusBatchProjector` | Un lote con varios estados de una misma orden produce como máximo una salida por orden y conserva su estado más reciente.; Un lote vacío produce una salida vacía y un lote con un evento inválido se rechaza sin salida parcial.; Varias actualizaciones de vista dentro de una misma ventana programada generan una sola notificación con el estado final.; La cancelación no emite estados y un fallo del scheduler conserva el último estado pendiente para un flush posterior. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Optimización y escalabilidad | Coalescencia de notificaciones de interfaz con scheduler inyectado y cancelación segura | `client/src/app/core/order-status-change-buffer.ts:OrderStatusChangeBuffer` | Un lote con varios estados de una misma orden produce como máximo una salida por orden y conserva su estado más reciente.; Un lote vacío produce una salida vacía y un lote con un evento inválido se rechaza sin salida parcial.; Varias actualizaciones de vista dentro de una misma ventana programada generan una sola notificación con el estado final.; La cancelación no emite estados y un fallo del scheduler conserva el último estado pendiente para un flush posterior. | — | — |

Fases retiradas de este reto: f2 — owner-incomplete.

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

### 1. Referencias colgando (5)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.onEvent`
      Se invoca `onEvent` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.onConnectionChange`
      Se invoca `onConnectionChange` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.onError`
      Se invoca `onError` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.onOpen`
      Se invoca `onOpen` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `client/src/app/adapters/browser/browser-order-status-stream.ts` — `OrderStatusStreamHandlers.complete`
      Se invoca `complete` sobre `OrderStatusStreamHandlers`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (64)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/domain/models/order-status-event.ts`
- `api/src/domain/models/publish-order-status-command.ts`
- `api/src/domain/models/order-status-event-batch.ts`
- `api/src/domain/models/order-status-observer.ts`
- `api/src/domain/ports/order-status-event-publisher.port.ts`
- `api/src/domain/ports/order-status-event-sink.port.ts`
- `api/src/application/publish-order-status.ts`
- `api/src/infrastructure/kafka/kafka-order-status-producer.ts`
- `api/src/infrastructure/kafka/kafka-order-status-consumer.ts`
- `api/src/application/order-status-batch-projector.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f3.test.ts`
- `api/src/domain/ports/order-status-event-error-reporter.port.ts`
- `api/src/domain/errors/order-status-validation.error.ts`
- `api/src/domain/errors/order-status-publish.error.ts`
- `api/src/domain/errors/order-status-consumption.error.ts`
- `api/src/infrastructure/http/order-status-publication.controller.ts`
- `api/src/infrastructure/http/order-status-exception.filter.ts`
- `api/src/infrastructure/config/api-environment.ts`
- `api/src/infrastructure/kafka/kafka-producer-settings.ts`
- `api/src/infrastructure/kafka/kafka-consumer-settings.ts`
- `api/src/infrastructure/kafka/kafka-producer-client.ts`
- `api/src/infrastructure/kafka/logging-order-status-event-error-reporter.ts`
- `api/src/infrastructure/kafka/kafka-topic-provisioner.ts`
- `api/src/infrastructure/kafka/kafka-consumer-lifecycle.ts`
- `api/src/domain/ports/live-order-status-stream.port.ts`
- `api/src/infrastructure/sse/sse-response.ts`
- `api/src/infrastructure/sse/sse-heartbeat-scheduler.ts`
- `api/src/infrastructure/sse/interval-sse-heartbeat-scheduler.ts`
- `api/src/infrastructure/http/health.controller.ts`
- `api/src/application/order-status-feed.ts`
- `api/src/infrastructure/sse/order-status-events.controller.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `api/src/infrastructure/kafka/order-status-event-codec.ts`
- `api/src/infrastructure/kafka/kafka-consumer-client.ts`
- `client/src/app/app.component.ts`
- `client/package.json`
- `client/angular.json`
- `client/tsconfig.json`
- `client/tsconfig.app.json`
- `client/src/index.html`
- `client/src/styles.css`
- `client/src/main.ts`
- `client/src/app/app.config.ts`
- `client/src/app/core/models/order-status-event.ts`
- `client/src/app/core/models/order-status-view-state.ts`
- `client/src/app/core/models/order-status-realtime-handlers.ts`
- `client/src/app/core/ports/order-status-realtime.port.ts`
- `client/src/app/core/ports/order-status-view.port.ts`
- `client/src/app/core/ports/view-scheduler.port.ts`
- `client/src/app/core/order-status.store.ts`
- `client/src/app/adapters/browser/browser-order-status-stream.ts`
- `client/src/app/features/order-status-dashboard/order-status-dashboard.component.ts`
- `client/src/app/core/order-status-change-buffer.ts`
- `client/src/app/core/ports/event-source-client.port.ts`
- `client/src/app/core/config/order-status-stream.settings.ts`
- `client/src/app/adapters/browser/native-event-source-client.ts`
- `client/src/app/adapters/scheduler/browser-view-scheduler.ts`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/kafka/create-topics.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/domain` (presente)
- `api/src/domain/models` (presente)
- `api/src/domain/ports` (presente)
- `api/src/domain/errors` (presente)
- `api/src/application` (presente)
- `api/src/infrastructure` (presente)
- `api/src/infrastructure/config` (presente)
- `api/src/infrastructure/kafka` (presente)
- `api/src/infrastructure/http` (presente)
- `api/src/infrastructure/sse` (presente)
- `client` (presente)
- `client/src/app` (presente)
- `client/src/app/core` (presente)
- `client/src/app/core/models` (presente)
- `client/src/app/core/ports` (presente)
- `client/src/app/core/config` (presente)
- `client/src/app/adapters` (presente)
- `client/src/app/adapters/browser` (presente)
- `client/src/app/adapters/scheduler` (presente)
- `client/src/app/features` (presente)
- `client/src/app/features/order-status-dashboard` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **hexagonal/clean con puertos y adaptadores; casos de uso en application, adaptadores Kafka y SSE en infrastructure y composición de dependencias con NestJS**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2
- Brecha que el reto ataca: Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real (corrida e2e c2-2)
- Mision: Mostrar en vivo el estado de las ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
