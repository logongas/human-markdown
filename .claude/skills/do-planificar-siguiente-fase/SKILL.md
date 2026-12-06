---
name: do-planificar-siguiente-fase
description: Planifica la siguiente fase de fases.md del front Angular del explorador, creando tareas_faseN/ con su tareas.md y un fichero por tarea, solo cuando la fase anterior está implementada. Mira el código tal como ha quedado, pregunta las dudas de la fase y marca la fase como Planificada. No implementa nada. Usar cuando se pida planificar la siguiente fase (o una fase concreta) del front.
argument-hint: "[número de fase, opcional]"
disable-model-invocation: true
---

# /do-planificar-siguiente-fase [fase]

Planifica **una** fase del front Angular (`/front`) en tareas que luego implementa `/do-implementar-fase`. Se planifica
cada fase solo cuando la anterior está terminada, para ver cómo ha quedado el código.

Los ficheros viven en `agents_plans/2026-12-06-front-angular-explorador/` (ruta fija):

- `fases.md`: las fases con sus dos checks (`- [ ] Planificada`, `- [ ] Implementada`) y el resumen del principio.
- `tareas.md`: el plan base (arquitectura, decisiones, vistas, componentes, dudas).
- `tareas_faseN/`: lo que crea este skill.

Este skill **escribe solo en esa carpeta** (`fases.md` para el check y `tareas_faseN/`). No toca código, ni la wiki, ni los
planes anteriores. Las tareas que planifica **sí pueden crear, ampliar o corregir código de fases anteriores** (ver «Reglas para
todas las fases» de `fases.md`).

## 1. Localizar y comprobar

- Leer `fases.md`. La fase a planificar es la del argumento o, sin él, la primera cuya línea `Implementada` está sin marcar y
  que no está `Planificada`; si todas las no implementadas ya están planificadas, se usa la primera no implementada.
- **Se para y se explica, sin forzar**, si:
  - La fase anterior no está `Implementada` (la Fase 1 depende de la 0, que lo está). Decir qué fase falta y qué skill lanzar.
  - Todas las fases están implementadas (no queda nada que planificar).
- Si la fase ya está `Planificada`: preguntar con `AskUserQuestion` si se vuelve a planificar (sobrescribiendo
  `tareas_faseN/`) o se cancela. **Nunca sobrescribir sin preguntar.**

## 2. Leer lo necesario

- `fases.md` entero (**incluido el bloque «Reglas para todas las fases»**) y de `tareas.md` el apartado de la fase (y su Intención, Decisiones y Dudas pendientes).
- El `tareas_faseK/tareas.md` de cada fase anterior, en especial sus secciones **«Cómo ha quedado»** y **«Qué documentar en la
  wiki»** (las rellena `do-implementar-fase`).
- El skill `k-wiki` y las páginas de `agents_wiki/front/` que afecten a la fase: `arquitectura.md`, `ADR.md`, `glosario.md`,
  `dialogo/`, `sistema-diseno/`.
- El prototipo `/home/logongas/Documentos/desarrollo/human-spec/prototipos/A-explorador.html`, `src/hs-core.js` y
  `src/hs-core.css`, en las partes que cite la fase.

## 3. Analizar el código tal como ha quedado

Lanzar subagentes `Explore` (`model: "sonnet"`, solo lectura), uno por cuestión independiente y en paralelo. Un subagente no
ve esta conversación: su prompt lleva todo lo que necesita. Preguntas típicas:

- API real de los componentes ya hechos (inputs, outputs, selectores, nombres de ficheros).
- Convenciones vigentes: BEM `c-*`, `data-ask`, imports permitidos entre `shared`/`core`/`features`, forma de los `.spec.ts`.
- Tests y servicios existentes que la fase va a usar o ampliar.

- **Inventario de patrones repetidos** (siempre): qué patrones visuales o de colocación va a repetir esta fase (chips, filas, cabeceras,
  avisos, tarjetas, layouts…) y cuáles ya tienen componente genérico en `shared/ui` o en una feature; los que falten se planifican
  como componentes genéricos con variantes, no como copias locales.
- **Qué código anterior hay que ampliar o corregir** según «Cómo ha quedado» de las fases previas (inputs, modificadores o `output`
  que faltan, fallos, desvíos del plan).

Deben devolver **ficheros y líneas**. Lo que se escriba en las tareas se apoya en lo que devuelvan, no en lo que decía el plan.

## 4. Preguntar las dudas

Con `AskUserQuestion`, la respuesta recomendada la primera, **sin suponer nada**:

- Las «Dudas que se resuelven al planificarla» que `fases.md` asigna a esa fase.
- Cualquier decisión nueva que salga del análisis y solo pueda tomar el usuario. Lo que tenga una respuesta obvia a la luz de
  la intención se decide y se anota en «Decisiones».

## 5. Escribir `tareas_faseN/`

Carpeta `agents_plans/2026-12-06-front-angular-explorador/tareas_faseN/` (si se replanifica, vaciar antes los `NN-*.md`).

### `tareas.md`

Cabecera YAML con `description`. Contenido:

- **Objetivo** de la fase.
- **Decisiones tomadas** en la sesión (y las que ya traía el plan).
- **Reglas generales de la fase** que valen para todas las tareas (convenciones, qué no tocar, lo que se aplaza a otras
  fases).
- **Tareas**, una línea con check por tarea:
  `- [ ] 01 · nombre → 01-nombre.md · depende de: — · grupo: A`
- **Orden y paralelismo**: las tareas del mismo grupo van en paralelo; los grupos se ejecutan en orden (A, luego B...).
- **Comprobación**: los comandos (`cd front && npx ng build --configuration development`, `npx ng test --watch=false`) y si la
  fase requiere comparación **en navegador** (las fases 3, 4, 5 y 6; la 1 y la 2 no).
- Una sección vacía **«Cómo ha quedado»** y otra vacía **«Qué documentar en la wiki»** (las rellena
  `do-implementar-fase`).

### Un `NN-nombre.md` por tarea

Cabecera YAML con `description`. Debe poder ejecutarse leyendo solo ese fichero y las reglas generales de la fase. Lleva:

- **Objetivo**.
- **Ficheros a crear o modificar** (rutas exactas).
- **Contrato**: inputs, outputs, selector y servicios que expone o consume, apoyado en el código real.
- **Referencia del prototipo**: ficheros y líneas.
- **Criterios de aceptación**, comprobables.
- **Tests esperados**: `.spec.ts` (mínimo «se crea» con `setInput`) y tests de lógica pura.
- **Fuera de alcance de la tarea**.

Tamaño de tarea: lo que cabe en un subagente (un componente o un grupo de componentes muy ligados).

**Cambios sobre código anterior**: cada uno es **una tarea propia** (el implementador de `do-implementar-fase` solo toca los
ficheros de su tarea): la tarea nombra los ficheros que modifica, mantiene la API salvo que diga otra cosa y pide actualizar sus tests
sin debilitarlos. Lo mismo para los componentes genéricos que falten.

## 6. Terminar

- Marcar `- [x] Planificada` en la fase de `fases.md`.
- Decir la ruta de `tareas_faseN/` y un resumen de las tareas y grupos.
- **No implementar nada.** Sugerir `/do-implementar-fase`.
