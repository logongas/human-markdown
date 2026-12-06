---
description: Decisiones del front - Material en vez de componentes propios, solo *-overrides, un servicio por diálogo, botón propio, globales g-- y carpetas sNN_ de SASS
---

# Decisiones del front

## ADR-01 · Los componentes son los de Angular Material, personalizados con sus tokens

**Contexto:** la app necesita tablas, tarjetas, campos, menús y diálogos accesibles y con el mismo
aspecto en todas las pantallas.
**Decisión:** se usan los componentes de Angular Material y su aspecto se cambia con sus tokens
desde `styles/s02_vendor/material/`. En `shared/ui/componentes/` solo se crea un componente propio
si Material no tiene nada parecido o si envuelve código de Material que se repite en muchas
páginas (`mlt-tabla`).
**Alternativas descartadas:** programar los componentes propios (mucho trabajo y peor
accesibilidad); envolver cada componente de Material en uno propio (`mlt-icono` sobre `mat-icon`),
que solo esconde la API de Material sin aportar nada.
**Consecuencias:** `s04_components` queda casi vacía y `s02_vendor/material/` decide el aspecto de
la app. En las plantillas de las páginas solo aparecen `mat-icon` y `mat-progress-bar`; lo demás
llega envuelto en un `mlt-*`.

## ADR-02 · Material se personaliza solo con sus `*-overrides`

**Contexto:** hay que cambiar colores, esquinas y sombras de los componentes de Material.
**Decisión:** todo se cambia con `mat.theme-overrides` y `mat.<componente>-overrides`, con los
valores en `var(--mlt-sys-...)`. Si solo vale para una parte de la app, se llama al mismo
`*-overrides` dentro de un selector.
**Alternativas descartadas:** sobrescribir con CSS las clases internas de Material (`.mdc-*`,
`.mat-mdc-*`): cambian de una versión a otra y el estilo deja de funcionar sin avisar.
**Consecuencias:** hay un fichero por componente de Material en `s02_vendor/material/`, y la
paleta que se le da a `mat.theme` no se ve: los colores salen de `_variables.scss`.

## ADR-03 · Cada diálogo se abre solo desde su propio servicio

**Contexto:** los diálogos se abren desde muchos sitios con los mismos datos, tamaño y opciones de
accesibilidad.
**Decisión:** cada diálogo tiene un servicio `dialogo-<nombre>-service.ts` con un único `open()`,
cuyo primer argumento es una `ConfiguracionDialogo`. Nadie más inyecta `MatDialog`. Todos se pintan
dentro del marco `mlt-dialogo`.
**Alternativas descartadas:** llamar a `MatDialog.open` desde cada página, repitiendo el tamaño,
`ariaLabel`, `autoFocus` y el tipo de los datos y de la respuesta en cada llamada.
**Consecuencias:** quien abre un diálogo recibe una respuesta tipada (`Promise<boolean>` en el de
confirmar) y todos los diálogos se ven igual. Ver [Diálogos](dialogo/TEMA.md).

## ADR-04 · El botón es propio y no usa `matButton`

**Contexto:** el sistema de diseño necesita un componente de referencia con tokens de diseño,
estado privado y modificadores.
**Decisión:** el botón (`<button boton>`) tiene su propio CSS con BEM y tokens, copiando las
medidas y los estados de los botones de Material 3, pero no sus clases.
**Alternativas descartadas:** usar `matButton` como el resto de componentes de Material.
**Consecuencias:** es la excepción a ADR-01. Dentro de los diálogos de ejemplo se sigue usando
`matButton`.

## ADR-05 · Se ajusta con modificadores globales `g--`, no con `style`

**Contexto:** a veces un elemento concreto necesita otro tamaño, margen o color.
**Decisión:** se usan clases `g--` generadas con bucles desde las escalas, una propiedad cada una,
con `!important` y con versiones `@tablet`, `@desktop` y `@fulldesktop`.
**Alternativas descartadas:** el atributo `style` con `var(--mlt-sys-...)`, que es tedioso y no
permite valores responsivos; un framework solo de utilidades como Tailwind.
**Consecuencias:** las versiones responsivas tienen que ir después de las base y con `!important`,
o no hacen nada. Se usan para ajustar, no para construir componentes.

## ADR-06 · Las carpetas de SASS se llaman `s01_utilities` a `s06_global`

**Contexto:** las carpetas de `styles/` tienen que cargarse en un orden fijo.
**Decisión:** cada carpeta lleva una `s` y un número que fija su orden.
**Alternativas descartadas:** los nombres del patrón 7-1 sin número, que no dicen el orden;
empezar solo por el número (`01_utilities`), que no vale porque SASS usa el nombre de la carpeta
como espacio de nombres en `@use` y no puede empezar por número.
**Consecuencias:** las seis carpetas existen siempre, aunque alguna solo tenga su `_index.scss`.
