---
description: Las palabras propias del front (funcionalidad, página, diálogo, marco, token de sistema, token de diseño, estado privado, global, layout…) y qué significan
---

# Glosario del front

- **Área**: hijo de un bloque de layout (`l-flex__area`, `l-extremo__area-izquierda`). Es lo que el layout coloca.
- **Bloque de layout**: clase `l-` que solo coloca a sus áreas con flex o grid, sin tocar su aspecto.
- **Componente**: en `shared/ui/componentes/` o en `features/<funcionalidad>/componentes/`, componente de Angular reutilizable con selector `mlt-*`. En CSS, bloque `c-`.
- **Componente de contenido**: el componente de un diálogo que pinta lo de dentro de la ventana, envuelto en `mlt-dialogo`.
- **Diálogo**: ventana modal hecha con `MatDialog`. Son dos piezas: un componente de contenido y un servicio con `open()`, que es el único sitio desde el que se abre.
- **Estado privado**: variables `--<componente>-privateState-*` con lo que le toca ahora al componente según sus modificadores. Solo lo cambian los modificadores; desde fuera no se toca.
- **Funcionalidad**: una opción del menú, con su carpeta en singular en `features/`. Si tiene partes con opción propia en el menú, cada una es una **subfuncionalidad**.
- **Marco**: lo que rodea a todas las páginas (cabecera, menú lateral, pie), en `shared/common/main-layout`. El marco de un diálogo es `mlt-dialogo`.
- **Modificador global**: clase `g--` que cambia una sola propiedad con un token de sistema y `!important`, con versiones `@tablet`, `@desktop` y `@fulldesktop`.
- **Página**: componente que crea el router, en `features/<funcionalidad>/paginas/`. Sin selector y sin `.scss`: pide datos a `api/` y coloca componentes.
- **Token de diseño**: variable `--<componente>-*` con una decisión del diseñador sobre un componente. Tiene un único valor, que por defecto es un token de sistema.
- **Token de sistema**: variable `--mlt-sys-*`, global, con uno de los valores permitidos (colores, fuentes, tamaños, espacios). Se genera desde las escalas de SASS.
