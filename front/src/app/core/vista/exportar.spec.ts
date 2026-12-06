import { SpecJson } from '../../api/spec/spec.model';
import { construirSpecJson, textoSpecJson } from './exportar';

const base = (): SpecJson => ({
  formato: 'human-spec/spec@1',
  meta: { proyecto: 'Banco', modulo: 'Cuentas' },
  titulo: 'Banco',
  resumen: 'R',
  problema: 'P',
  actores: [],
  requisitos: [],
  datos: { entidades: [] },
  casosUso: [],
  pantallas: { lista: [] },
  vista: {
    posiciones: { vieja: { A: { x: 0, y: 0 } } },
    revisado: { 'R-01': { huella: 'viejo' } },
    pendiente: { 'S-01': { huella: 'viejo', decision: 'confirmado' } },
  },
});

const vista = () => ({
  posiciones: { 'diagramas-entidades': { Cuenta: { x: 1, y: 2 } } },
  revisado: { 'R-01': { huella: 'abc', fecha: '2026-12-01' } },
  pendiente: { 'S-01': { huella: 'def', decision: 'corregido' as const, texto: 'otro' } },
});

describe('construirSpecJson', () => {
  it('mete las tres secciones de la vista', () => {
    expect(construirSpecJson(base(), vista()).vista).toEqual(vista());
  });

  it('sustituye la vista anterior en vez de mezclarla', () => {
    const v = construirSpecJson(base(), { posiciones: {}, revisado: {}, pendiente: {} }).vista!;
    expect(v).toEqual({ posiciones: {}, revisado: {}, pendiente: {} });
  });

  it('añade la vista si la base no la tenía', () => {
    const b = base();
    delete b.vista;
    expect(construirSpecJson(b, vista()).vista).toEqual(vista());
  });

  it('conserva el resto del documento', () => {
    const b = base();
    const { vista: _anterior, ...resto } = b;
    const { vista: _nueva, ...restoNuevo } = construirSpecJson(b, vista());
    expect(restoNuevo).toEqual(resto);
  });

  it('no muta la base', () => {
    const b = base();
    const copia = structuredClone(b);
    const resultado = construirSpecJson(b, vista());
    expect(b).toEqual(copia);
    expect(resultado).not.toBe(b);
  });
});

describe('textoSpecJson', () => {
  it('termina en un salto de línea', () => {
    expect(textoSpecJson(base()).endsWith('\n')).toBe(true);
    expect(textoSpecJson(base()).endsWith('\n\n')).toBe(false);
  });

  it('es JSON con sangría de 2 espacios que vuelve al mismo objeto', () => {
    const texto = textoSpecJson(base());
    expect(texto).toContain('\n  "formato"');
    expect(JSON.parse(texto)).toEqual(base());
  });
});
