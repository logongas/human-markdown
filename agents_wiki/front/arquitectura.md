---
description: Carpetas de front/src/app (api, core, shared, features), dónde va cada cosa, cómo se nombra, las rutas y quién puede importar de quién
---

# Arquitectura del front

El front es una app de Angular 22 con Angular Material, con componentes *standalone*, `input()` e
`inject()`. Todo va en `/front/src`: el SASS global en `styles/` (ver
[Sistema de diseño](sistema-diseno/TEMA.md)) y los componentes en `app/`.

La idea que lo explica todo: **los componentes los pone Angular Material** (ADR-01 de
[ADR.md](ADR.md)). No se programan tablas, tarjetas, campos, menús ni diálogos: se usan los de
Material y se cambia su aspecto con sus tokens. Por eso hay carpetas que parecería que van a estar
llenas y están casi vacías.

## Árbol

Los nombres entre `<>` son huecos: `<funcionalidad>` es el nombre de la funcionalidad,
`<controller>` el del controller del back y `<nombre>` el del componente.

```
front/src/
├─ index.html                             solo <mlt-app> y las fuentes del texto y de los iconos
├─ main.ts                                arranca App con appConfig
├─ styles.scss                            los @use de styles/ y el tema de Material
├─ styles/                                todo el SASS global, ver sistema-diseno/
└─ app/
   ├─ app.ts / app.html                   el componente raíz mlt-app: solo <router-outlet />
   ├─ app.config.ts                       los providers de toda la app
   ├─ app.routes.ts                       una ruta por funcionalidad
   ├─ api/                                todo lo que habla con el back
   │  ├─ api.ts                           API_BASE_URL, apiUrl() y mensajesError()
   │  ├─ <controller>/                    servicio de un controller del back y los modelos que devuelve
   │  └─ views/                           modelos que devuelven varios controllers
   ├─ core/
   │  └─ <tema>/                          servicio sin interfaz común a toda la app (auth/)
   ├─ shared/                             componentes con interfaz que no son una funcionalidad
   │  ├─ ui/                              genéricos: no saben nada de esta app
   │  │  ├─ componentes/<nombre>/         componente de interfaz reutilizable, con selector mlt-*
   │  │  ├─ dialogos/<nombre>/            diálogo reutilizable, con su -service.ts
   │  │  └─ layout/<nombre>/              contenedor que coloca a otros componentes
   │  └─ common/<nombre>/                 pieza propia de esta app que no es funcionalidad (el marco)
   └─ features/
      └─ <funcionalidad>/                 una funcionalidad del menú, en singular
         ├─ paginas/                      <funcionalidad>.routes.ts y las páginas
         │  └─ <nombre>/                  página que crea el router; sin selector
         ├─ dialogos/<nombre>/            diálogo de la funcionalidad, con su -service.ts; sin selector
         ├─ componentes/<nombre>/         componente de negocio reutilizable, con selector mlt-*
         └─ <subfuncionalidad>/           parte con su propia opción de menú; dentro, las mismas carpetas
```

Cada componente es una carpeta con su `.ts`, su `.html`, su `.spec.ts` y, si lo necesita, su
`.scss`, todos con el nombre de la carpeta en kebab-case (`producto-ficha/producto-ficha.ts`).

## La raíz

- `app.ts` y `app.html`: el componente raíz no pinta nada, solo tiene el `<router-outlet />`. El
  marco (cabecera, menú y pie) va en `shared/common/main-layout`, para que una página sin marco
  (como un login) pueda salir sin él.
- `app.config.ts`: lo que vale para toda la app. Conecta las piezas de las otras carpetas: las
  rutas de `app.routes.ts`, `provideHttpClient` con los interceptores de `core/`, y el idioma y la
  moneda (`registerLocaleData(localeEs)`, `LOCALE_ID` `es-ES` y `DEFAULT_CURRENCY_CODE` `EUR`).
- `styles.scss`: carga las carpetas de `styles/` y aplica el tema de Material (ver
  [Sistema de diseño](sistema-diseno/TEMA.md)).

## api/

Refleja el API del back: una carpeta por controller, en kebab-case y sin `Controller`.

- `api.ts`: la URL base `API_BASE_URL`, la función `apiUrl()`, que monta todas las URL del API, y
  `mensajesError()`, que saca los mensajes de una respuesta de error.
- `<controller>/`: el servicio `<controller>-api.ts`, su `.spec.ts` y los `.model.ts` de lo que
  devuelve. Cada método devuelve un `httpResource`, que es lo que recibe `mlt-recurso` en la página:

  ```ts
  // ProductoController
  @Injectable({ providedIn: 'root' })
  export class ProductoApi {
    getProductos() {
      return httpResource<Producto[] | null>(() => apiUrl('Producto'));
    }

    getProducto(id: Signal<number>) {
      return httpResource<Producto | null>(() => apiUrl('Producto', id()));
    }
  }
  ```
- `views/`: los modelos que devuelven varios controllers, para que ninguna carpeta de controller
  dependa de otra.

## core/

Servicios y funciones sin interfaz comunes a toda la app, cada uno en la carpeta de su tema
(`core/navegacion/` tiene el destacado temporal de un elemento, el *flash*, y los matchers de
ruta). Un tema puede usar a otro de `core/` si no hay ciclos. Si hay sesión, va en `core/auth/`: quién ha entrado, los guards (sin sesión, al login; con sesión, fuera del login) y
el interceptor que manda al login cuando el back dice que la sesión ha caducado.

## shared/

- `ui/`: lo genérico, que no conoce esta app y podría llevarse a otra.
  - `componentes/`: componentes de interfaz, uno por carpeta.
  - `dialogos/`: diálogos reutilizables, uno por carpeta con su componente y su `-service.ts`
    (ver [Diálogos](dialogo/TEMA.md)).
  - `layout/`: contenedores que colocan a otros componentes (`mlt-pagina`,
    `mlt-layout-formulario`).
- `common/`: lo propio de esta app que no es una funcionalidad: el marco.
  - `main-layout`: `mat-sidenav-container` con el menú a la izquierda y el `<router-outlet>` a la
    derecha. En móvil el menú flota (`mode="over"`) y en escritorio se queda fijo (`mode="side"`).
    El menú y el `<router-outlet>` solo se crean cuando los datos que leen ya han cargado
    (ADR-09 de [ADR.md](ADR.md)).
  - `cabecera`: `mat-toolbar`, con el menú del usuario en un `mat-menu`.
  - `menu-lateral`: `mat-nav-list` con un `<a mat-list-item routerLink="...">` por opción.
  - `pie`.

### Cuándo se crea un componente en shared/ui/componentes

No hay un componente propio por cada componente de Material. Se crea uno solo en dos casos:

- **Material no lo tiene**: el título de una página, los mensajes de error, un campo de solo
  lectura.
- **El mismo código de Material se repite en muchas páginas**: una tabla de Material es un
  `matColumnDef`, un `matHeaderCellDef` y un `matCellDef` por columna, más las filas; con
  `mlt-tabla` es una línea por columna.

Un componente que solo envuelve a uno de Material sin aportar nada sobra: un `mlt-icono` que por
dentro es un `mat-icon` solo esconde la API de Material. Por eso `mat-icon` se usa directamente.

| Componente | Por dentro | Qué aporta |
|------------|------------|------------|
| `mlt-tabla` | `mat-card` y `mat-table` | Las columnas con `<mlt-columna>` |
| `mlt-tarjeta` | `mat-card` | El título con icono y que se pueda plegar |
| `mlt-campo-edicion` | `mat-form-field` y `matInput` | Etiqueta, campo y el botón de ver la contraseña |
| `mlt-cargando` | `mat-progress-bar` | La barra mientras carga, los errores si falla y el contenido al terminar |
| `mlt-recurso` | `mlt-cargando` | Recibe un `httpResource` de `api/` y pasa sus datos a la tabla o la ficha de dentro |
| `mlt-dialogo` | `mat-dialog-close` | El marco de todos los diálogos: título y botón de cerrar |
| `mlt-titulo`, `mlt-texto`, `mlt-mensajes`, `mlt-campo-lectura` | HTML propio | Material no tiene nada parecido |

**La excepción es el botón** (`<button boton>`): no usa `matButton`, tiene su propio CSS con BEM y
tokens (ADR-04 de [ADR.md](ADR.md)). Copia las medidas y los estados de los botones de Material 3,
pero no sus clases.

## features/

Una carpeta por funcionalidad del menú, en singular. Dentro van hasta tres carpetas, cada una con
una subcarpeta por componente y solo si tiene algo:

| Carpeta | Qué va | Selector | `.scss` |
|---------|--------|----------|---------|
| `paginas/` | Las que crea el router, y el fichero de rutas `<funcionalidad>.routes.ts` | No | Nunca |
| `dialogos/` | Las que se abren con su `-service.ts` (ver [Diálogos](dialogo/TEMA.md)) | No | Si lo necesita |
| `componentes/` | Componentes de negocio reutilizables: fichas, resúmenes | `mlt-*` | Sí: es lo que es solo de esta app |

- **Páginas**: lo que más hay y lo más sencillo. Un `.ts` que pide los datos a `api/` y un `.html`
  que coloca componentes de `shared/`. Lo que decide qué enseña (qué elemento está activo según la
  URL, los grupos de una lista, un resumen) va en un `.ts` puro al lado de la página, con su
  `.spec.ts`. En sus plantillas solo aparecen dos etiquetas de Material,
  `mat-icon` y `mat-progress-bar`; todo lo demás llega envuelto en un `mlt-*`:

  ```html
  <mlt-pagina>
    <mlt-titulo tamanyo-xl titulo="Productos" icono="inventory_2" descripcion="Todo lo que se vende." />

    <mlt-recurso [recurso]="recursoListado">
      <mlt-tabla pulsable (filaPulsada)="abrir($event)">
        <mlt-columna campo="nombre" titulo="Nombre" destacada />
        <mlt-columna campo="precio" titulo="Precio" numerico />
      </mlt-tabla>
    </mlt-recurso>
  </mlt-pagina>
  ```
- **Subfuncionalidades**: una funcionalidad con varias partes que tienen su propia opción en el
  menú lleva una carpeta por parte, cada una con sus propias `paginas/`, `dialogos/` y
  `componentes/`.
- Una funcionalidad puede usar los `componentes/` y los `dialogos/` de otra. Las `paginas/` de otra
  no se importan nunca: se llega a ellas navegando con el router.

## Rutas

Las rutas de las páginas de una funcionalidad van en su `paginas/<funcionalidad>.routes.ts`,
relativas a la ruta de la funcionalidad, y cada página se carga con `loadComponent`:

```ts
export const routes: Routes = [
  { path: '', loadComponent: () => import('./producto-listado/producto-listado').then((m) => m.ProductoListado) },
  { path: ':id', loadComponent: () => import('./producto-formulario/producto-formulario').then((m) => m.ProductoFormulario) },
];
```

`app.routes.ts` no conoce las páginas: tiene una ruta por funcionalidad que carga su fichero con
`loadChildren`. Todas son hijas de `main-layout`, que pinta el marco y pone la página en su
`<router-outlet>`; lo que no lleva marco (un login) va fuera:

```ts
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./shared/common/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'productos' },
      { path: 'productos', loadChildren: () => import('./features/producto/paginas/producto.routes').then((m) => m.routes) },
      {
        path: 'administracion',
        children: [
          { path: 'usuarios', loadChildren: () => import('./features/administracion/usuario/paginas/usuario.routes').then((m) => m.routes) },
        ],
      },
    ],
  },
  { path: '**', redirectTo: 'productos' },
];
```

- Las URL van en plural y en kebab-case (`/productos`, `/pedidos/:id`), aunque las carpetas vayan
  en singular.
- Si `/productos` y `/productos/:id` enseñan la misma página (lista y panel), son **un solo
  `Route` con un `matcher`** de `core/navegacion/matchers.ts`, no dos (ADR-07 de [ADR.md](ADR.md)).
  Con `withComponentInputBinding` el segmento llega a la página como `input()`.
- El detalle de un elemento que se abre encima de una página (un diálogo) va en un parámetro de
  consulta (`?entidad=Cuenta`), no en un segmento (ADR-08 de [ADR.md](ADR.md)).
- Las subfuncionalidades cuelgan de una ruta sin página (`administracion`) que solo agrupa sus
  `children`.

## Quién usa a quién

Cada carpeta solo importa de las que tiene por debajo. Si una importación va al revés, el código
está en la carpeta equivocada.

| Carpeta | Puede importar de |
|---------|-------------------|
| `features/` | `shared/`, `api/` y los `componentes/` y `dialogos/` de otra funcionalidad |
| `shared/common/` | `shared/ui/`, `core/` y `api/` |
| `core/` | `api/` y otro tema de `core/` si no hay ciclos |
| `shared/ui/` | Solo de `shared/ui/` |
| `api/` | Solo de `api/` |

El error típico es un componente de `shared/ui/` que importa un modelo de `api/`: una tabla que
recibe `Producto[]` en vez de una lista de cualquier cosa. En cuanto conoce la app ya no es
genérico, y su sitio es `features/<funcionalidad>/componentes/`.

## Skills

Para programar Angular y Angular Material el proyecto usa dos skills, instalados en el proyecto:

- **angular-developer**, el oficial de Google:
  `npx skills add https://github.com/angular/skills/tree/main/angular-developer`
- **angular-material-developer**, de
  [mofirojean/angular-ui-skills](https://github.com/mofirojean/angular-ui-skills): se copia solo la
  carpeta `skills/angular-material-developer` del repositorio.
