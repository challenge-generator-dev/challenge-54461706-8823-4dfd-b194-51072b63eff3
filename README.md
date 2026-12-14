# Implementación de un sistema de eventos en tiempo real con Kafka

El sistema debe publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real en la interfaz de usuario. Los eventos representan el estado de las órdenes en un sistema de comercio electrónico. El sistema debe manejar la publicación y el consumo de eventos de manera eficiente y mostrar los cambios en la interfaz de manera inmediata.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Consumo de eventos en tiempo real con Kafka |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 10 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración del entorno y publicación de eventos

**Objetivo:** Configurar el entorno de desarrollo y publicar eventos en un topic Kafka.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Configura el entorno de desarrollo para trabajar con Kafka y Angular.
- Crea un topic en Kafka para publicar los eventos del estado de las órdenes.
- Implementa la lógica para publicar eventos en el topic Kafka cuando el estado de una orden cambia.

**Entregable:** Entorno de desarrollo configurado y lógica para publicar eventos en Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Configuración de Kafka y Angular.
- Uso de la API de Kafka para publicar eventos.

</details>

### Fase 3: Optimización y escalabilidad

**Objetivo:** Optimizar la implementación para mejorar la escalabilidad y el rendimiento.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Implementar OrderStatusBatchProjector como lógica pura y ejecutarlo después de la decodificación de Kafka y antes de OrderStatusFeed; el consumidor conserva la suscripción, el reporte de errores y la confirmación de offsets.
- La compactación debe ser atómica: un evento inválido rechaza el lote completo y nunca produce una salida parcial.
- Integrar OrderStatusChangeBuffer en OrderStatusStore usando un ViewScheduler inyectado, sin trasladar al buffer la conexión, la reducción de eventos ni el renderizado.
- Cancelar el trabajo pendiente al desconectar y probar la coalescencia con un scheduler controlado, sin esperas ni mediciones de rendimiento dependientes del reloj real.
- No basta con documentar recomendaciones: la fase se completa cuando las pruebas demuestran reducción de emisiones, conservación del último estado y comportamiento ante entradas inválidas o fallos del scheduler.

**Entregable:** Optimizaciones integradas al flujo: compactación de eventos por lote antes de difundirlos y agrupación de notificaciones de estado antes de actualizar la vista, ambas cubiertas con pruebas deterministas.

<details>
<summary>Pistas de conocimiento</summary>

- Técnicas de optimización para Kafka y Angular.
- Evaluación de latencia y throughput.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es Kafka y cómo se usa para publicar y consumir eventos?
- **paraQueSirve**: ¿Para qué sirve publicar y consumir eventos en tiempo real con Kafka?
- **comoSeUsa**: ¿Cómo se usa la API de Kafka para publicar y consumir eventos?
- **erroresComunes**: ¿Cuáles son los errores comunes al consumir eventos desde Kafka y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones implica optimizar la implementación para mejorar la escalabilidad y el rendimiento?

## Criterios de Evaluacion

- Configuración del entorno de desarrollo para trabajar con Kafka y Angular.
- Publicación de eventos en un topic Kafka cuando el estado de una orden cambia.
- Consumo de eventos desde el topic Kafka y actualización de la interfaz de usuario en tiempo real.
- Manejo de errores en la consumición de eventos.
- Optimización de la implementación para mejorar la escalabilidad y el rendimiento.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración del entorno y publicación de eventos | Validación y construcción de eventos de dominio independientes del broker | `api/src/application/publish-order-status.ts:PublishOrderStatus` | Un comando válido produce un evento con orderId, estado y fecha de ocurrencia y lo publica usando orderId como clave de partición.; Los comandos sin orderId o con un estado no soportado se rechazan antes de invocar el puerto de publicación.; La publicación solo se considera exitosa después del ack del broker; un fallo de Kafka se expone como error de publicación. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración del entorno y publicación de eventos | Adaptación de eventos de dominio a registros Kafka y mapeo de errores del broker | — | Un comando válido produce un evento con orderId, estado y fecha de ocurrencia y lo publica usando orderId como clave de partición.; Los comandos sin orderId o con un estado no soportado se rechazan antes de invocar el puerto de publicación.; La publicación solo se considera exitosa después del ack del broker; un fallo de Kafka se expone como error de publicación. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f3 — Optimización y escalabilidad | Compactación determinista y atómica de lotes para reducir difusiones innecesarias | `api/src/application/order-status-batch-projector.ts:OrderStatusBatchProjector` | Un lote con varios estados de una misma orden produce como máximo una salida por orden y conserva su estado más reciente.; Un lote vacío produce una salida vacía y un lote con un evento inválido se rechaza sin salida parcial.; Varias actualizaciones de vista dentro de una misma ventana programada generan una sola notificación con el estado final.; La cancelación no emite estados y un fallo del scheduler conserva el último estado pendiente para un flush posterior. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Optimización y escalabilidad | Coalescencia de notificaciones de interfaz con scheduler inyectado y cancelación segura | `client/src/app/core/order-status-change-buffer.ts:OrderStatusChangeBuffer` | Un lote con varios estados de una misma orden produce como máximo una salida por orden y conserva su estado más reciente.; Un lote vacío produce una salida vacía y un lote con un evento inválido se rechaza sin salida parcial.; Varias actualizaciones de vista dentro de una misma ventana programada generan una sola notificación con el estado final.; La cancelación no emite estados y un fallo del scheduler conserva el último estado pendiente para un flush posterior. | — | — |

Fases retiradas de este reto: f2 — owner-incomplete.

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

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

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
