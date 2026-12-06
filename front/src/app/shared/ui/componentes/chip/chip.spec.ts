import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Chip } from './chip';

@Component({
  imports: [Chip],
  template: `<mlt-chip [pulsable]="true" (click)="pulsados = pulsados + 1">Texto</mlt-chip>`,
})
class HostPulsable {
  pulsados = 0;
}

describe('Chip', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Chip, HostPulsable], providers: [provideRouter([])] }).compileComponents();
  });

  async function crear(entradas: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(Chip);
    for (const [clave, valor] of Object.entries(entradas)) {
      fixture.componentRef.setInput(clave, valor);
    }
    await fixture.whenStable();
    return fixture;
  }

  it('se crea', async () => {
    const fixture = await crear({ tono: 'acento' });
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('pinta un span por defecto', async () => {
    const fixture = await crear();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('span.c-chip')).not.toBeNull();
    expect(el.querySelector('a')).toBeNull();
    expect(el.querySelector('button')).toBeNull();
  });

  it('pinta un button con pulsable', async () => {
    const fixture = await crear({ pulsable: true });
    const el: HTMLElement = fixture.nativeElement;
    const boton = el.querySelector('button.c-chip');
    expect(boton).not.toBeNull();
    expect(boton!.getAttribute('type')).toBe('button');
    expect(el.querySelector('a')).toBeNull();
  });

  it('pinta un a con enlace', async () => {
    const fixture = await crear({ enlace: '/requisitos' });
    const el: HTMLElement = fixture.nativeElement;
    const a = el.querySelector('a.c-chip');
    expect(a).not.toBeNull();
    expect(a!.getAttribute('href')).toBe('/requisitos');
    expect(el.querySelector('button')).toBeNull();
  });

  it('el enlace tiene prioridad sobre pulsable', async () => {
    const fixture = await crear({ enlace: ['/entidades', 'movimiento'], pulsable: true });
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('a.c-chip')!.getAttribute('href')).toBe('/entidades/movimiento');
    expect(el.querySelector('button')).toBeNull();
  });

  it('pone la clase del tono', async () => {
    const fixture = await crear({ tono: 'peligro' });
    const chip = (fixture.nativeElement as HTMLElement).querySelector('.c-chip')!;
    expect(chip.classList.contains('c-chip--peligro')).toBe(true);
    expect(chip.classList.contains('c-chip--neutro')).toBe(false);
  });

  it('usa el tono neutro por defecto y sin modificadores', async () => {
    const fixture = await crear();
    const chip = (fixture.nativeElement as HTMLElement).querySelector('.c-chip')!;
    expect(chip.classList.contains('c-chip--neutro')).toBe(true);
    for (const m of ['mono', 'pildora', 'pequeno', 'invertido', 'tachado']) {
      expect(chip.classList.contains(`c-chip--${m}`)).toBe(false);
    }
  });

  it('pone las clases de los modificadores', async () => {
    const fixture = await crear({ mono: true, forma: 'pildora', tamano: 'pequeno', invertido: true, tachado: true });
    const chip = (fixture.nativeElement as HTMLElement).querySelector('.c-chip')!;
    for (const m of ['mono', 'pildora', 'pequeno', 'invertido', 'tachado']) {
      expect(chip.classList.contains(`c-chip--${m}`)).toBe(true);
    }
  });

  it('pinta el icono final solo si se pide', async () => {
    const sin = await crear();
    expect((sin.nativeElement as HTMLElement).querySelector('mat-icon')).toBeNull();

    const con = await crear({ iconoFinal: 'arrow_forward' });
    const icono = (con.nativeElement as HTMLElement).querySelector('mat-icon');
    expect(icono).not.toBeNull();
    expect(icono!.textContent).toContain('arrow_forward');
  });

  it('vuelca titulo y ask en los atributos', async () => {
    const fixture = await crear({ titulo: 'Validación', ask: 'pregunta' });
    const chip = (fixture.nativeElement as HTMLElement).querySelector('.c-chip')!;
    expect(chip.getAttribute('title')).toBe('Validación');
    expect(chip.getAttribute('data-ask')).toBe('pregunta');
  });

  it('no pone title ni data-ask si no se piden', async () => {
    const fixture = await crear();
    const chip = (fixture.nativeElement as HTMLElement).querySelector('.c-chip')!;
    expect(chip.hasAttribute('title')).toBe(false);
    expect(chip.hasAttribute('data-ask')).toBe(false);
  });

  it('proyecta el contenido', async () => {
    const fixture = TestBed.createComponent(HostPulsable);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('button')!.textContent).toContain('Texto');
  });

  it('el click del button sube al host', async () => {
    const fixture = TestBed.createComponent(HostPulsable);
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();
    expect(fixture.componentInstance.pulsados).toBe(1);
  });
});
