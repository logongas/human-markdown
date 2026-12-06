---
description: Carpetas, nombres reservados y formato de cada fichero de la wiki
---

# Cómo funciona esta wiki

Cuenta qué hace human-markdown, cómo es ahora y por qué. Su fuente es el código: si una página lo
contradice, manda el código. No guarda histórico (está en git).

## Carpetas

- `dominio/`: qué hace la aplicación y para quién. Aquí no se habla de código.
- `front/`: lo técnico del front (Angular). Tiene dos temas: `front/dialogo/` y
  `front/sistema-diseno/`.
- `back/`: lo técnico del back (NestJS).
- `comun/`: lo técnico que es de las dos partes.

Una carpeta se crea con su primera página.

## Ficheros

- `index.md`: la entrada. Resumen del proyecto y todas las páginas, una por línea con su
  `description`.
- `wiki.md`: esta página.
- `glosario.md`: las palabras propias de su carpeta, una por línea y en orden alfabético. El
  código usa esos términos, no sinónimos.
- `ADR.md`: las decisiones de su carpeta, numeradas (`ADR-01`, `ADR-02`…) y sin reutilizar
  números. Solo las que no son obvias: con alternativas descartadas y un porqué que no se deduce
  del código.
- `TEMA.md`: la entrada de un tema, un asunto demasiado grande para una página, partido en varias
  dentro de su carpeta (con `templates/`, `examples/`, `references/`, `scripts/` o `assets/` si
  hacen falta). Desde fuera solo se enlaza el `TEMA.md`, y un tema no contiene otros temas.
- Cualquier otro: una página sobre un concepto, en minúsculas y con `-` entre palabras.

## Formato

- Cada página, salvo `index.md`, empieza con un frontmatter que solo lleva su `description`: la
  misma frase que la acompaña en `index.md`.
- Las rutas con `/` inicial parten de la raíz del repositorio; sin ella, de la carpeta del
  fichero. Solo `[texto](destino)` es un enlace.
- Al crear, mover o borrar una página, o al cambiar su `description`, se actualiza `index.md`.
- Los planes (`/agents_plans`) no se enlazan desde la wiki.

Al añadir o quitar una carpeta de primer nivel o un tema, se actualiza `wiki.md`.
