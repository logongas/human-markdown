# Wiki de human-markdown

human-markdown es una app para que una persona vea, revise y corrija la especificación de un
proyecto **antes** de escribir código. La especificación la escribe un agente (Claude Code abierto
en herdr) en markdown, y la app la enseña de forma interactiva: datos, pantallas, casos de uso,
reglas, estados y pendientes, todo enlazado. Desde la app la persona marca lo que ha revisado y
pide cambios al agente sobre cualquier pieza.

Rehace con una arquitectura sólida lo que se prototipó en `human-spec`
(`/home/logongas/Documentos/desarrollo/human-spec/`). Tiene dos partes: un front en Angular 22 y
un back en Node.js con NestJS 12, que hace de puente con herdr. Esta wiki cuenta qué hace, cómo
está construida y por qué.

- [Cómo funciona esta wiki](wiki.md) — Carpetas, nombres reservados y formato de cada fichero de la wiki

## Dominio

- [Glosario](dominio/glosario.md) — Las palabras de human-markdown (especificación, entidad, regla, revisado, petición…) y qué significan
- [Usuarios](dominio/usuarios.md) — Quién usa la app (la persona que revisa) y con quién se comunica (el agente en herdr)
- [Flujo de trabajo](dominio/flujo-de-trabajo.md) — Cómo se pasa de la intención de una persona a una especificación y a un diseño, iterando sobre lo que se ve en la app
- [Especificación](dominio/especificacion.md) — Qué contiene una especificación, cómo se identifican sus piezas y cómo se relacionan entre sí
- [Reglas](dominio/reglas.md) — Los cinco tipos de regla (RES, CC, VAL, RN, RUI), dónde se escribe cada uno y cómo elegir el tipo
- [Revisado](dominio/revisado.md) — Cómo marca la persona lo que ha revisado, qué cubre cada marca y cuándo deja de valer
- [Petición de cambio](dominio/peticion-de-cambio.md) — Cómo pide la persona un cambio sobre una pieza concreta desde la app y qué le llega al agente

## Común

- [Arquitectura](comun/arquitectura.md) — Qué partes tiene el proyecto, con qué tecnología está hecha cada una y cómo se relacionan con herdr
- [Git](comun/git.md) — Rama principal de desarrollo, issues, ramas, worktrees y formato de los commits

## Front

- [Arquitectura del front](front/arquitectura.md) — Carpetas de front/src/app (api, core, shared, features), dónde va cada cosa, cómo se nombra, las rutas y quién puede importar de quién
- [Glosario del front](front/glosario.md) — Las palabras propias del front (funcionalidad, página, diálogo, marco, detalle, flash, vista partida, token de sistema, token de diseño, estado privado, global, layout…) y qué significan
- [Decisiones del front](front/ADR.md) — Decisiones del front - Material en vez de componentes propios, solo *-overrides, un servicio por diálogo, botón propio, globales g--, carpetas sNN_ de SASS, matcher para segmentos opcionales, detalle por parámetro de consulta y páginas creadas con los datos ya cargados
- [Diálogos](front/dialogo/TEMA.md) — Cómo se hace un diálogo (componente de contenido dentro de mlt-dialogo y un servicio con open()), el marco mlt-dialogo y ejemplos de mensaje y confirmación
- [Sistema de diseño](front/sistema-diseno/TEMA.md) — El SASS del front - carpeta styles/ (s01 a s06), tokens de sistema --mlt-sys-*, tokens de diseño y estado privado de cada componente, globales g--, layouts l- y cómo se personaliza Angular Material
