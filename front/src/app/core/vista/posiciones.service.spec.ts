import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SpecJson } from '../../api/spec/spec.model';
import { Especificacion } from '../spec/modelo';
import { SpecService } from '../spec/spec.service';
import { PosicionesService } from './posiciones.service';

const PREFIJO = 'hs-layout:Banco/Cuentas/';

type Posiciones = NonNullable<NonNullable<SpecJson['vista']>['posiciones']>;

function jsonCon(posiciones?: Posiciones): SpecJson {
  return {
    formato: 'human-spec/spec@1',
    meta: { proyecto: 'Banco', modulo: 'Cuentas' },
    titulo: 'Banco',
    resumen: '',
    problema: '',
    actores: [],
    requisitos: [],
    datos: { entidades: [] },
    casosUso: [],
    pantallas: { lista: [] },
    vista: posiciones ? { posiciones } : undefined,
  };
}

describe('PosicionesService', () => {
  const modelo = signal<Especificacion | null>(null);

  function servicio(posiciones?: Posiciones): PosicionesService {
    modelo.set(new Especificacion(jsonCon(posiciones)));
    return TestBed.inject(PosicionesService);
  }

  beforeEach(() => {
    localStorage.clear();
    modelo.set(null);
    TestBed.configureTestingModule({ providers: [{ provide: SpecService, useValue: { modelo } }] });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  describe('posiciones (precedencia de lectura)', () => {
    it('sin nada guardado ni en la spec es null (colocación automática)', () => {
      expect(servicio().posiciones('diagramas-entidades')).toBeNull();
    });

    it('sin modelo es null', () => {
      expect(TestBed.inject(PosicionesService).posiciones('x')).toBeNull();
    });

    it('sin localStorage, gana vista.posiciones de la spec', () => {
      const s = servicio({ 'diagramas-entidades': { Cuenta: { x: 1, y: 2 } } });
      expect(s.posiciones('diagramas-entidades')).toEqual({ Cuenta: { x: 1, y: 2 } });
      expect(s.posiciones('otro')).toBeNull();
    });

    it('lo guardado en el navegador gana sobre vista.posiciones', () => {
      localStorage.setItem(PREFIJO + 'diagramas-entidades', JSON.stringify({ Cuenta: { x: 9, y: 9 } }));
      const s = servicio({ 'diagramas-entidades': { Cuenta: { x: 1, y: 2 } } });
      expect(s.posiciones('diagramas-entidades')).toEqual({ Cuenta: { x: 9, y: 9 } });
    });

    it('un {} guardado en el navegador gana (colocación automática) sobre lo de la spec', () => {
      localStorage.setItem(PREFIJO + 'estados/Cuenta', '{}');
      const s = servicio({ 'estados/Cuenta': { A: { x: 1, y: 2 } } });
      expect(s.posiciones('estados/Cuenta')).toEqual({});
    });

    it('lo de otra spec no se lee', () => {
      localStorage.setItem('hs-layout:Otro/Modulo/diagramas-entidades', JSON.stringify({ A: { x: 1, y: 1 } }));
      expect(servicio().posiciones('diagramas-entidades')).toBeNull();
    });

    it('un JSON roto o que no es un objeto se ignora y sigue lo de la spec', () => {
      localStorage.setItem(PREFIJO + 'a', '{roto');
      localStorage.setItem(PREFIJO + 'b', '[1,2]');
      localStorage.setItem(PREFIJO + 'c', 'null');
      const s = servicio({ a: { N: { x: 1, y: 1 } }, b: { N: { x: 2, y: 2 } } });
      expect(s.posiciones('a')).toEqual({ N: { x: 1, y: 1 } });
      expect(s.posiciones('b')).toEqual({ N: { x: 2, y: 2 } });
      expect(s.posiciones('c')).toBeNull();
    });

    it('la clave puede llevar «/» (vista/segmento)', () => {
      localStorage.setItem(PREFIJO + 'diagramas-entidades/Cuentas', JSON.stringify({ A: { x: 3, y: 4 } }));
      expect(servicio().posiciones('diagramas-entidades/Cuentas')).toEqual({ A: { x: 3, y: 4 } });
    });
  });

  describe('guardar', () => {
    it('redondea x e y, lo recuerda en memoria y lo guarda en localStorage', () => {
      const s = servicio();
      s.guardar('diagramas-pantallas', { 'P-01': { x: 10.4, y: 20.5 }, 'P-02': { x: -0.6, y: 99.49 } });
      const esperado = { 'P-01': { x: 10, y: 21 }, 'P-02': { x: -1, y: 99 } };
      expect(s.posiciones('diagramas-pantallas')).toEqual(esperado);
      expect(JSON.parse(localStorage.getItem(PREFIJO + 'diagramas-pantallas')!)).toEqual(esperado);
    });

    it('lo guardado pisa lo de la spec', () => {
      const s = servicio({ d: { A: { x: 1, y: 1 } } });
      s.guardar('d', { A: { x: 5, y: 5 } });
      expect(s.posiciones('d')).toEqual({ A: { x: 5, y: 5 } });
    });

    it('guardar un diagrama no toca los demás', () => {
      const s = servicio();
      s.guardar('a', { N: { x: 1, y: 1 } });
      s.guardar('b', { N: { x: 2, y: 2 } });
      expect(s.posiciones('a')).toEqual({ N: { x: 1, y: 1 } });
      expect(s.posiciones('b')).toEqual({ N: { x: 2, y: 2 } });
    });

    it('si localStorage falla se queda en memoria', () => {
      const s = servicio();
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('cuota');
      });
      expect(() => s.guardar('a', { N: { x: 1.2, y: 2 } })).not.toThrow();
      expect(s.posiciones('a')).toEqual({ N: { x: 1, y: 2 } });
    });

    it('sin modelo no guarda nada en localStorage', () => {
      const s = TestBed.inject(PosicionesService);
      s.guardar('a', { N: { x: 1, y: 1 } });
      expect(localStorage.length).toBe(0);
    });
  });

  describe('automatica y personalizada', () => {
    it('automatica guarda {} para que no gane lo de la spec', () => {
      const s = servicio({ d: { A: { x: 1, y: 1 } } });
      expect(s.personalizada('d')).toBe(true);
      s.automatica('d');
      expect(s.posiciones('d')).toEqual({});
      expect(s.personalizada('d')).toBe(false);
      expect(localStorage.getItem(PREFIJO + 'd')).toBe('{}');
    });

    it('personalizada es false sin posiciones y true con alguna', () => {
      const s = servicio();
      expect(s.personalizada('d')).toBe(false);
      s.guardar('d', { A: { x: 1, y: 1 } });
      expect(s.personalizada('d')).toBe(true);
    });

    it('personalizada es true si solo hay lo de la spec', () => {
      expect(servicio({ d: { A: { x: 1, y: 1 } } }).personalizada('d')).toBe(true);
    });
  });

  describe('vigentes', () => {
    it('sin modelo es {}', () => {
      expect(TestBed.inject(PosicionesService).vigentes()).toEqual({});
    });

    it('sin nada guardado son las de la spec', () => {
      expect(servicio({ a: { N: { x: 1, y: 1 } } }).vigentes()).toEqual({ a: { N: { x: 1, y: 1 } } });
    });

    it('sin nada en ningún sitio es {}', () => {
      expect(servicio().vigentes()).toEqual({});
    });

    it('lo del navegador reemplaza lo de la spec y añade lo nuevo', () => {
      const s = servicio({ a: { N: { x: 1, y: 1 } }, b: { N: { x: 2, y: 2 } } });
      s.guardar('a', { N: { x: 7, y: 7 } });
      s.guardar('c', { M: { x: 3, y: 3 } });
      expect(s.vigentes()).toEqual({ a: { N: { x: 7, y: 7 } }, b: { N: { x: 2, y: 2 } }, c: { M: { x: 3, y: 3 } } });
    });

    it('un {} del navegador borra la clave de la spec', () => {
      const s = servicio({ a: { N: { x: 1, y: 1 } }, b: { N: { x: 2, y: 2 } } });
      s.automatica('a');
      expect(s.vigentes()).toEqual({ b: { N: { x: 2, y: 2 } } });
    });

    it('un {} del navegador sin nada en la spec no aparece', () => {
      const s = servicio();
      s.automatica('z');
      expect(s.vigentes()).toEqual({});
    });

    it('sale ordenado por clave', () => {
      const s = servicio({ z: { N: { x: 1, y: 1 } }, m: { N: { x: 1, y: 1 } } });
      s.guardar('a', { N: { x: 1, y: 1 } });
      expect(Object.keys(s.vigentes())).toEqual(['a', 'm', 'z']);
    });

    it('no muta lo de la spec', () => {
      const s = servicio({ a: { N: { x: 1, y: 1 } } });
      s.guardar('a', { N: { x: 9, y: 9 } });
      s.vigentes();
      expect(modelo()!.vista.posiciones).toEqual({ a: { N: { x: 1, y: 1 } } });
    });
  });
});
