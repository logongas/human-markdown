import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ProgresoService } from '../../../../core/revision/progreso.service';
import { Cuenta } from '../../../../core/revision/revision.service';
import { ExportarService } from '../../../../core/vista/exportar.service';
import { ProgresoTotal } from './progreso-total';

describe('ProgresoTotal', () => {
  const total = signal<Cuenta>({ ok: 6, cambio: 0, no: 4, total: 10, falta: 4 });
  const descargar = vi.fn();

  beforeEach(async () => {
    total.set({ ok: 6, cambio: 0, no: 4, total: 10, falta: 4 });
    descargar.mockReset();
    await TestBed.configureTestingModule({
      imports: [ProgresoTotal],
      providers: [
        provideRouter([]),
        { provide: ProgresoService, useValue: { total } },
        { provide: ExportarService, useValue: { descargar: () => descargar() } },
      ],
    }).compileComponents();
  });

  async function crear() {
    const fixture = TestBed.createComponent(ProgresoTotal);
    await fixture.whenStable();
    return fixture;
  }

  const raiz = (f: { nativeElement: unknown }) => f.nativeElement as HTMLElement;
  const boton = (f: { nativeElement: unknown }) => raiz(f).querySelector<HTMLButtonElement>('button.c-progreso-total__exportar')!;

  it('se crea', async () => {
    const fixture = await crear();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('pinta cuántas piezas faltan y el total', async () => {
    const fixture = await crear();
    expect(raiz(fixture).querySelector('.c-progreso-total__falta mlt-texto')!.textContent!.trim()).toBe('4');
    expect(raiz(fixture).querySelector('.c-progreso-total__falta mlt-nota')!.textContent!.trim()).toBe('de 10 piezas por revisar');
  });

  it('pinta bajo la barra la leyenda de los tres colores', async () => {
    const fixture = await crear();
    const items = Array.from(raiz(fixture).querySelectorAll('.c-progreso-total__leyenda .c-progreso-total__leyenda-item'));
    expect(items.map((i) => i.textContent!.trim())).toEqual(['revisado', 'cambió desde que lo revisaste', 'sin revisar']);
    expect(items.map((i) => i.querySelector('mlt-punto .c-punto')!.className)).toEqual([
      expect.stringContaining('c-punto--exito'),
      expect.stringContaining('c-punto--aviso'),
      expect.stringContaining('c-punto--neutro'),
    ]);
  });

  it('pinta la barra con lo revisado sobre el total', async () => {
    const fixture = await crear();
    const barra = raiz(fixture).querySelector('[role="progressbar"]')!;
    expect(barra.getAttribute('aria-valuenow')).toBe('6');
    expect(barra.getAttribute('aria-valuemax')).toBe('10');
    expect(raiz(fixture).querySelector('.c-progreso-barra--grande')).not.toBeNull();
  });

  it('sin cambiadas no pinta el chip de aviso', async () => {
    const fixture = await crear();
    expect(raiz(fixture).querySelector('mlt-chip')).toBeNull();
  });

  it('con una cambiada pinta «⚠ 1 cambiada»', async () => {
    total.set({ ok: 5, cambio: 1, no: 4, total: 10, falta: 5 });
    const fixture = await crear();
    const chip = raiz(fixture).querySelector('mlt-chip')!;
    expect(chip.textContent!.trim()).toBe('⚠ 1 cambiada');
    expect(chip.querySelector('.c-chip--aviso')).not.toBeNull();
  });

  it('con varias cambiadas pinta «⚠ N cambiadas»', async () => {
    total.set({ ok: 3, cambio: 3, no: 4, total: 10, falta: 7 });
    const fixture = await crear();
    expect(raiz(fixture).querySelector('mlt-chip')!.textContent!.trim()).toBe('⚠ 3 cambiadas');
  });

  it('se actualiza cuando cambia el recuento', async () => {
    const fixture = await crear();
    total.set({ ok: 10, cambio: 0, no: 0, total: 10, falta: 0 });
    await fixture.whenStable();
    expect(raiz(fixture).querySelector('.c-progreso-total__falta mlt-texto')!.textContent!.trim()).toBe('0');
  });

  it('el botón dice «Exportar spec.json» y no descarga hasta pulsarlo', async () => {
    const fixture = await crear();
    expect(boton(fixture).textContent!.trim()).toBe('Exportar spec.json');
    expect(boton(fixture).type).toBe('button');
    expect(descargar).not.toHaveBeenCalled();
  });

  it('al pulsar el botón llama a ExportarService.descargar una vez', async () => {
    const fixture = await crear();
    boton(fixture).click();
    expect(descargar).toHaveBeenCalledTimes(1);
  });
});
