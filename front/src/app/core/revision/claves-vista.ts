import { Especificacion } from '../spec/modelo';

export type IdVista =
  | 'progreso'
  | 'contexto'
  | 'requisitos'
  | 'actores'
  | 'entidades'
  | 'diagramas-entidades'
  | 'pantallas'
  | 'diagramas-pantallas'
  | 'casos'
  | 'reglas'
  | 'estados'
  | 'pendiente';

/** Clave de revisado de un diagrama (`tipo`: «entidades» o «pantallas»). */
export const claveDiagrama = (tipo: 'entidades' | 'pantallas', d: { nombre: string; completo?: boolean }) =>
  d.completo ? `diagrama:${tipo}` : `diagrama:${tipo}/${d.nombre}`;

/** Lo que se revisa en cada vista (con lo que tiene dentro). */
export function clavesDeVista(m: Especificacion): Partial<Record<IdVista, string[]>> {
  return {
    contexto: ['seccion:Resumen', 'seccion:Problema'],
    requisitos: m.requisitos.map((r) => r.id),
    actores: m.actores.map((a) => `actor:${a.nombre}`),
    entidades: m.entidades.map((e) => `entidad:${e.nombre}`),
    'diagramas-entidades': ['diagrama:entidades', ...m.diagramas.entidades.map((d) => `diagrama:entidades/${d.nombre}`)],
    pantallas: m.pantallas.map((p) => p.id),
    'diagramas-pantallas': ['diagrama:pantallas', ...m.diagramas.pantallas.map((d) => `diagrama:pantallas/${d.nombre}`)],
    casos: m.casos.map((c) => c.id),
    reglas: m.reglas.map((r) => r.id),
    estados: m.estados.map((st) => `estados:${st.entidad}`),
  };
}
