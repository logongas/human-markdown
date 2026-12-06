---
name: do-implementar-fase
description: Implementa una fase ya planificada de fases.md del front Angular del explorador, con subagentes en un bucle de implementar, verificar, escribir tests y ejecutar build, tests y navegador (máximo 3 vueltas). Si todo pasa marca la fase como Implementada, anota cómo ha quedado y hace commit con do-git-commit. Usar cuando se pida implementar la siguiente fase (o una concreta) del front.
argument-hint: "[número de fase, opcional]"
disable-model-invocation: true
---

# /do-implementar-fase [fase]

Implementa **una** fase del front Angular (`/front`) que ya se planificó con `/do-planificar-siguiente-fase`. Los ficheros
viven en `agents_plans/2026-12-06-front-angular-explorador/` (`fases.md`, `tareas.md`, `tareas_faseN/`).

Los subagentes **no ven esta conversación**: el prompt de cada uno lleva todo lo que necesita (ruta de la tarea, reglas del
front, qué no tocar y, desde la vuelta 2, la lista de fallos de la anterior).

## 1. Elegir y comprobar

- La fase es la del argumento o, sin él, la primera `Planificada` y no `Implementada` en `fases.md`.
- **Se para y se explica** si:
  - La fase no está `Planificada`: decir que primero se lance `/do-planificar-siguiente-fase`.
  - La fase anterior no está `Implementada`.
  - No hay ninguna fase planificada pendiente.

## 2. Leer

- `fases.md`, `tareas_faseN/tareas.md` (reglas generales, grupos, comprobación) y todos los `NN-nombre.md`.
- El skill `k-wiki` y la arquitectura del front (`agents_wiki/front/`: `arquitectura.md`, `ADR.md`, `glosario.md`, y
  `dialogo/` y `sistema-diseno/` si afectan).
- **Comprobar que el código base compila** antes de empezar: `cd front && npx ng build --configuration development`. Si no
  compila, parar y decirlo (no se implementa sobre una base rota).

## 3. Bucle: máximo 3 vueltas

En cada vuelta, por este orden:

1. **Implementar**: un subagente `general-purpose` por tarea, lanzando en paralelo las del mismo grupo y respetando el orden de
   los grupos de `tareas.md`. Cada uno toca **solo los ficheros de su tarea** (que pueden ser de una fase anterior si la tarea es un cambio o una ampliación de ese código: «Reglas para todas las fases» de `fases.md`), sigue las convenciones de la wiki, **no hace
   commits y no escribe tests** (de eso se ocupa el paso 3). En las vueltas 2 y 3 solo se relanzan las tareas con fallos, con
   la lista de fallos como entrada.
2. **Verificar**: un subagente `general-purpose` **de solo lectura** (se le dice expresamente que no modifique nada) comprueba,
   tarea por tarea, los criterios de aceptación y las reglas de arquitectura: carpetas, imports permitidos entre
   `shared`/`core`/`features`, clases BEM `c-*`, prefijo `mlt-`, nada de `innerHTML` ni HTML vanilla en páginas y diálogos,
   sin `MatDialog` fuera de su servicio, nada fuera del alcance de la tarea (los ficheros de fases anteriores que la tarea nombra **sí** están dentro), y que los patrones repetidos usan el componente genérico que ya existe en vez de HTML y CSS copiados. Devuelve **OK/KO por tarea** con ficheros y
   líneas. **Si hay algún KO se pasa directamente a la vuelta siguiente**, saltando los tests de esta vuelta (no se gastan
   tests en código que se va a cambiar).
3. **Tests**: un subagente `general-purpose` escribe los `.spec.ts` y los tests de lógica que pide cada tarea (mínimo «se
   crea» con `setInput` en cada componente). **Nunca se borran ni se debilitan tests para que pasen**; si una tarea cambia código anterior, se actualizan sus tests para reflejar el cambio sin quitar comprobaciones.
4. **Ejecutar**: un subagente `general-purpose` lanza `cd front && npx ng build --configuration development` y
   `npx ng test --watch=false` y devuelve un resumen de los fallos (mensaje, fichero, línea).
   - En las fases con navegador (**3, 4, 5 y 6**) además levanta `npx ng serve` en segundo plano, abre la app con las
     herramientas de navegador disponibles (skills `anthropic-skills:chrome-browser` o `anthropic-skills:built-in-browser`),
     compara cada vista afectada con `/home/logongas/Documentos/desarrollo/human-spec/prototipos/A-explorador.html` y sus
     capturas `prototipos/capturas/A-explorador_*.png`, y **apaga el servidor** al terminar.
   - Si no hay herramientas de navegador, lo dice: **no se da por bueno**.
5. Si hay **cualquier** fallo (build, tests, navegador): vuelta siguiente, solo con esos fallos como entrada para los
   implementadores. El fallo puede estar en el código o en un test mal escrito: se arregla lo que esté mal.

## 4. Si tras 3 vueltas sigue fallando

Parar. **No marcar nada, no commitear**, y contar al usuario qué falla, qué se probó y qué se recomienda.

## 5. Si todo pasa

- Marcar los checks de cada tarea en `tareas_faseN/tareas.md`, `- [x] Implementada` en la fase de `fases.md` y `[x]` en la
  línea de esa fase del resumen del principio.
- Rellenar en `tareas_faseN/tareas.md`:
  - **«Cómo ha quedado»**: ficheros y APIs reales creados (selectores, inputs, outputs, rutas) y desvíos respecto a lo
    planificado, con el porqué. Es lo que leerá `/do-planificar-siguiente-fase` para la fase siguiente.
  - **«Qué documentar en la wiki»**: lo que habrá que contar en la Fase 6.
- **No se toca la wiki** salvo que la fase sea la 6 (en ese caso se actualiza con un solo subagente que sigue `k-wiki`, como
  describe `do-plan-aplicar` en «Actualizar la documentación»).

## 6. Commit

Invocar el skill `do-git-commit` con un texto que describa la fase.

## 7. Resumen final

Qué se hizo, cuántas vueltas hicieron falta, qué falló por el camino, lo que se haya visto fuera de alcance y la sugerencia de
lanzar `/do-planificar-siguiente-fase` (o, tras la Fase 6, que el front está terminado).
