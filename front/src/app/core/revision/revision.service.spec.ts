import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SpecJson, SpecMarca } from '../../api/spec/spec.model';
import { Especificacion } from '../spec/modelo';
import { SpecService } from '../spec/spec.service';
import { RevisionService } from './revision.service';

function jsonMinimo(revisado?: Record<string, SpecMarca>): SpecJson {
  return {
    formato: 'human-spec/spec@1',
    meta: { proyecto: 'Banco', modulo: 'Cuentas' },
    titulo: 'Banco',
    resumen: 'Resumen',
    problema: '',
    actores: [{ nombre: 'Cliente', icono: 'persona' }],
    requisitos: [
      { id: 'R-01', texto: 'Uno', prioridad: 'imprescindible' },
      { id: 'R-02', texto: 'Dos', prioridad: 'deseable' },
      { id: 'R-03', texto: 'Tres', prioridad: 'deseable' },
    ],
    datos: {
      entidades: [
        {
          nombre: 'Cuenta',
          campos: [{ nombre: 'saldo', tipo: 'decimal' }],
          restricciones: [{ id: 'RES-01', texto: 'Saldo >= 0' }],
        },
      ],
    },
    casosUso: [],
    pantallas: { lista: [] },
    vista: revisado ? { revisado } : undefined,
  };
}

const huellaDe = (clave: string) => new Especificacion(jsonMinimo()).revisables.get(clave)!.huella;

describe('RevisionService', () => {
  const modelo = signal<Especificacion | null>(null);

  function servicio(revisado?: Record<string, SpecMarca>): RevisionService {
    modelo.set(new Especificacion(jsonMinimo(revisado)));
    return TestBed.inject(RevisionService);
  }

  beforeEach(() => {
    localStorage.clear();
    modelo.set(null);
    TestBed.configureTestingModule({ providers: [{ provide: SpecService, useValue: { modelo } }] });
  });

  afterEach(() => localStorage.clear());

  describe('estado', () => {
    it('sin marcas todo está «no»', () => {
      const s = servicio();
      expect(s.estado('R-01')).toBe('no');
      expect(s.has('R-01')).toBe(true);
    });

    it('una clave que no existe es null y has() es false', () => {
      const s = servicio();
      expect(s.estado('R-99')).toBeNull();
      expect(s.has('R-99')).toBe(false);
    });

    it('con la huella al día es «ok» y con otra huella es «cambio»', () => {
      const s = servicio({ 'R-01': { huella: huellaDe('R-01'), fecha: '2026-12-01' }, 'R-02': { huella: 'vieja' } });
      expect(s.estado('R-01')).toBe('ok');
      expect(s.estado('R-02')).toBe('cambio');
      expect(s.estado('R-03')).toBe('no');
    });

    it('sin modelo no hay estado', () => {
      TestBed.inject(RevisionService);
      expect(TestBed.inject(RevisionService).estado('R-01')).toBeNull();
    });

    it('fecha y que', () => {
      const s = servicio({ 'R-01': { huella: huellaDe('R-01'), fecha: '2026-12-01' } });
      expect(s.fecha('R-01')).toBe('2026-12-01');
      expect(s.fecha('R-02')).toBe('');
      expect(s.que('R-01')).toContain('R-01');
      expect(s.que('desconocida')).toBe('desconocida');
    });

    it('un localStorage guardado gana sobre vista.revisado', () => {
      localStorage.setItem('hs-revisado:Banco/Cuentas', JSON.stringify({ 'R-03': { huella: huellaDe('R-03') } }));
      const s = servicio({ 'R-01': { huella: huellaDe('R-01') } });
      expect(s.estado('R-03')).toBe('ok');
      expect(s.estado('R-01')).toBe('no');
    });

    it('un localStorage roto se ignora y se parte sin marcas', () => {
      localStorage.setItem('hs-revisado:Banco/Cuentas', '{no es json');
      expect(servicio().estado('R-01')).toBe('no');
    });
  });

  describe('cuenta', () => {
    it('cuenta ok, cambio y no, y falta = cambio + no', () => {
      const s = servicio({ 'R-01': { huella: huellaDe('R-01') }, 'R-02': { huella: 'vieja' } });
      expect(s.cuenta(['R-01', 'R-02', 'R-03'])).toEqual({ ok: 1, cambio: 1, no: 1, total: 3, falta: 2 });
    });

    it('una clave desconocida cuenta como «no»', () => {
      const s = servicio({ 'R-01': { huella: huellaDe('R-01') } });
      expect(s.cuenta(['R-01', 'nada'])).toEqual({ ok: 1, cambio: 0, no: 1, total: 2, falta: 1 });
    });

    it('sin claves todo es cero', () => {
      expect(servicio().cuenta([])).toEqual({ ok: 0, cambio: 0, no: 0, total: 0, falta: 0 });
    });

    it('todo revisado: falta es 0', () => {
      const s = servicio({ 'R-01': { huella: huellaDe('R-01') }, 'R-02': { huella: huellaDe('R-02') } });
      expect(s.cuenta(['R-01', 'R-02'])).toEqual({ ok: 2, cambio: 0, no: 0, total: 2, falta: 0 });
    });

    it('no suma lo que tiene dentro: solo el check propio de cada clave', () => {
      // entidad:Cuenta tiene hijos (RES-01, operaciones), pero cuenta como una sola pieza
      const s = servicio();
      expect(s.cuenta(['entidad:Cuenta']).total).toBe(1);
      expect(s.progreso('entidad:Cuenta').total).toBeGreaterThan(1);
    });

    it('cuenta la misma clave repetida tantas veces como aparece', () => {
      expect(servicio().cuenta(['R-01', 'R-01'])).toMatchObject({ no: 2, total: 2 });
    });
  });

  describe('progreso', () => {
    it('cuenta la pieza y todo lo que tiene dentro', () => {
      const s = servicio();
      const p = s.progreso('entidad:Cuenta');
      // entidad + RES-01 + 4 operaciones básicas implícitas
      expect(p).toEqual({ hechos: 0, total: 6 });
    });

    it('una lista de claves suma sin repetir', () => {
      const s = servicio({ 'R-01': { huella: huellaDe('R-01') } });
      expect(s.progreso(['R-01', 'R-02', 'R-01'])).toEqual({ hechos: 1, total: 2 });
    });

    it('las claves desconocidas no cuentan', () => {
      expect(servicio().progreso('R-99')).toEqual({ hechos: 0, total: 0 });
    });
  });

  describe('toggle', () => {
    it('marca como revisado con la fecha de hoy y lo guarda en localStorage', () => {
      const s = servicio();
      s.toggle('R-01');
      expect(s.estado('R-01')).toBe('ok');
      expect(s.fecha('R-01')).toBe(new Date().toISOString().slice(0, 10));
      const guardado = JSON.parse(localStorage.getItem('hs-revisado:Banco/Cuentas')!);
      expect(guardado['R-01'].huella).toBe(huellaDe('R-01'));
    });

    it('al pulsar de nuevo se desmarca', () => {
      const s = servicio();
      s.toggle('R-01');
      s.toggle('R-01');
      expect(s.estado('R-01')).toBe('no');
      expect(JSON.parse(localStorage.getItem('hs-revisado:Banco/Cuentas')!)).toEqual({});
    });

    it('una pieza «cambio» se vuelve a marcar como «ok»', () => {
      const s = servicio({ 'R-01': { huella: 'vieja' } });
      s.toggle('R-01');
      expect(s.estado('R-01')).toBe('ok');
    });

    it('una clave desconocida no hace nada', () => {
      const s = servicio();
      s.toggle('R-99');
      expect(localStorage.getItem('hs-revisado:Banco/Cuentas')).toBeNull();
    });
  });

  describe('marcasVigentes', () => {
    it('solo deja las que siguen valiendo, ordenadas por clave', () => {
      const s = servicio({
        'R-03': { huella: huellaDe('R-03'), fecha: '2026-12-02' },
        'R-01': { huella: huellaDe('R-01'), fecha: '2026-12-01' },
        'R-02': { huella: 'vieja' },
      });
      const v = s.marcasVigentes();
      expect(Object.keys(v)).toEqual(['R-01', 'R-03']);
      expect(v['R-01'].fecha).toBe('2026-12-01');
    });

    it('sin marcas es {}', () => {
      expect(servicio().marcasVigentes()).toEqual({});
    });
  });
});
