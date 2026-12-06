import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { SpecJson } from '../../api/spec/spec.model';
import { PendienteService } from '../revision/pendiente.service';
import { RevisionService } from '../revision/revision.service';
import { Especificacion } from '../spec/modelo';
import { SpecService } from '../spec/spec.service';
import { ExportarService } from './exportar.service';
import { PosicionesService } from './posiciones.service';

const json: SpecJson = {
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
  vista: { posiciones: { vieja: { A: { x: 0, y: 0 } } } },
};

describe('ExportarService', () => {
  const modelo = signal<Especificacion | null>(null);
  const posicionesFalso = { vigentes: () => ({ d: { A: { x: 1, y: 2 } } }) };
  const revisionFalsa = { marcasVigentes: () => ({ 'R-01': { huella: 'h', fecha: '2026-12-01' } }) };
  const pendienteFalso = { vigentes: () => ({ 'S-01': { huella: 'h', decision: 'confirmado' } }) };

  beforeEach(() => {
    modelo.set(new Especificacion(json));
    TestBed.configureTestingModule({
      providers: [
        { provide: SpecService, useValue: { modelo, get m() { return modelo()!; } } },
        { provide: PosicionesService, useValue: posicionesFalso },
        { provide: RevisionService, useValue: revisionFalsa },
        { provide: PendienteService, useValue: pendienteFalso },
      ],
    });
  });

  const urlOriginal = { crear: URL.createObjectURL, revocar: URL.revokeObjectURL };

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    Object.assign(URL, { createObjectURL: urlOriginal.crear, revokeObjectURL: urlOriginal.revocar });
  });

  describe('json', () => {
    it('es el spec.json original con la vista de los tres servicios', () => {
      const j = TestBed.inject(ExportarService).json();
      expect(j.vista).toEqual({
        posiciones: { d: { A: { x: 1, y: 2 } } },
        revisado: { 'R-01': { huella: 'h', fecha: '2026-12-01' } },
        pendiente: { 'S-01': { huella: 'h', decision: 'confirmado' } },
      });
      expect(j.titulo).toBe('Banco');
    });

    it('no muta el json del modelo', () => {
      TestBed.inject(ExportarService).json();
      expect(modelo()!.json.vista).toEqual({ posiciones: { vieja: { A: { x: 0, y: 0 } } } });
    });
  });

  describe('descargar', () => {
    it('crea una URL con el blob, pulsa un enlace «spec.json» y la libera después', () => {
      vi.useFakeTimers();
      const crearUrl = vi.fn(() => 'blob:falsa');
      const revocarUrl = vi.fn();
      Object.assign(URL, { createObjectURL: crearUrl, revokeObjectURL: revocarUrl });
      const click = vi.fn();
      const enlace = { href: '', download: '', click } as unknown as HTMLAnchorElement;
      const crearElemento = vi.spyOn(document, 'createElement').mockReturnValue(enlace);

      TestBed.inject(ExportarService).descargar();

      expect(crearElemento).toHaveBeenCalledWith('a');
      expect(crearUrl).toHaveBeenCalledTimes(1);
      const blob = (crearUrl.mock.calls[0] as unknown as [Blob])[0];
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('application/json');
      expect(enlace.href).toBe('blob:falsa');
      expect(enlace.download).toBe('spec.json');
      expect(click).toHaveBeenCalledTimes(1);
      expect(revocarUrl).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1000);
      expect(revocarUrl).toHaveBeenCalledWith('blob:falsa');
    });

    it('el contenido del blob es el texto del spec.json con la vista nueva', async () => {
      vi.useFakeTimers();
      const crearUrl = vi.fn((_: Blob) => 'blob:x');
      Object.assign(URL, { createObjectURL: crearUrl, revokeObjectURL: vi.fn() });
      vi.spyOn(document, 'createElement').mockReturnValue({ click: vi.fn() } as unknown as HTMLAnchorElement);

      TestBed.inject(ExportarService).descargar();

      const texto = await crearUrl.mock.calls[0][0].text();
      expect(texto.endsWith('\n')).toBe(true);
      expect(JSON.parse(texto).vista.posiciones).toEqual({ d: { A: { x: 1, y: 2 } } });
    });
  });
});
