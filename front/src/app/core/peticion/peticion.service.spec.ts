import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PeticionApi } from '../../api/peticion/peticion-api';
import { PeticionService } from './peticion.service';

describe('PeticionService', () => {
  const enviar = vi.fn();

  function servicio(): PeticionService {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: PeticionApi, useValue: { enviar } }],
    });
    return TestBed.inject(PeticionService);
  }

  beforeEach(() => {
    localStorage.clear();
    enviar.mockReset();
    enviar.mockResolvedValue({});
    document.title = 'Explorador';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  describe('panel', () => {
    it('vacío si no hay nada recordado', () => {
      expect(servicio().panel()).toBe('');
    });

    it('se lee de hs-ask-pane en localStorage', () => {
      localStorage.setItem('hs-ask-pane', 'w11:p2');
      expect(servicio().panel()).toBe('w11:p2');
    });

    it('si localStorage falla al leer, es vacío', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('sin acceso');
      });
      expect(servicio().panel()).toBe('');
    });
  });

  describe('recordarPanel', () => {
    it('lo recorta, lo expone y lo guarda en localStorage', () => {
      const s = servicio();
      s.recordarPanel('  w1:p3 ');
      expect(s.panel()).toBe('w1:p3');
      expect(localStorage.getItem('hs-ask-pane')).toBe('w1:p3');
    });

    it('un panel vacío lo borra', () => {
      const s = servicio();
      s.recordarPanel('w1:p3');
      s.recordarPanel('   ');
      expect(s.panel()).toBe('');
      expect(localStorage.getItem('hs-ask-pane')).toBe('');
    });

    it('si localStorage falla al guardar, se recuerda en memoria', () => {
      const s = servicio();
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('cuota');
      });
      expect(() => s.recordarPanel('w9:p9')).not.toThrow();
      expect(s.panel()).toBe('w9:p9');
    });
  });

  describe('mensaje', () => {
    it('lleva el título del documento, la url del router, el contexto y el texto', () => {
      const m = servicio().mensaje(['vista «Inicio»', 'regla VAL-01'], ' Cambia esto ');
      expect(m).toContain('«Explorador»');
      expect(m.split('\n')[0]).toContain('(/)');
      expect(m).toContain('Dónde: vista «Inicio» › regla VAL-01');
      expect(m.endsWith('Petición: Cambia esto')).toBe(true);
    });
  });

  describe('enviar', () => {
    it('manda el panel y el mensaje completo a PeticionApi y devuelve su respuesta', async () => {
      enviar.mockResolvedValue({ aviso: 'ok' });
      const s = servicio();
      s.recordarPanel('w11:p2');
      const r = await s.enviar(['vista «Inicio»'], 'Hola');
      expect(r).toEqual({ aviso: 'ok' });
      expect(enviar).toHaveBeenCalledTimes(1);
      expect(enviar).toHaveBeenCalledWith({ panel: 'w11:p2', mensaje: s.mensaje(['vista «Inicio»'], 'Hola') });
    });

    it('sin panel recordado manda panel undefined', async () => {
      await servicio().enviar(['vista «Inicio»'], 'Hola');
      expect(enviar.mock.calls[0][0].panel).toBeUndefined();
    });

    it('si falla propaga el error y no cambia ni guarda el panel', async () => {
      const error = new Error('herdr rechaza');
      enviar.mockRejectedValue(error);
      const s = servicio();
      s.recordarPanel('w1:p1');
      localStorage.setItem('hs-ask-pane', 'w1:p1');
      const setItem = vi.spyOn(Storage.prototype, 'setItem');
      await expect(s.enviar(['vista «Inicio»'], 'Hola')).rejects.toBe(error);
      expect(s.panel()).toBe('w1:p1');
      expect(setItem).not.toHaveBeenCalled();
      expect(localStorage.getItem('hs-ask-pane')).toBe('w1:p1');
    });

    it('enviar no recuerda el panel por sí solo', async () => {
      const s = servicio();
      await s.enviar(['v'], 't');
      expect(s.panel()).toBe('');
      expect(localStorage.getItem('hs-ask-pane')).toBeNull();
    });
  });
});
