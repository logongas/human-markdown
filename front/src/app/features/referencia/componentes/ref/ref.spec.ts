import { TestBed } from '@angular/core/testing';

import { Ref, RefPulsada } from './ref';

describe('Ref', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Ref] }).compileComponents();
  });

  async function crear(id: string) {
    const fixture = TestBed.createComponent(Ref);
    fixture.componentRef.setInput('id', id);
    await fixture.whenStable();
    return fixture;
  }

  const chip = (f: { nativeElement: unknown }) => (f.nativeElement as HTMLElement).querySelector('mlt-chip')!;
  const boton = (f: { nativeElement: unknown }) => (f.nativeElement as HTMLElement).querySelector('button')!;

  it('se crea', async () => {
    const fixture = await crear('R-01');
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('pinta el id dentro de un chip pulsable (button) en monoespaciado', async () => {
    const fixture = await crear('VAL-04');
    expect(boton(fixture).textContent!.trim()).toBe('VAL-04');
    expect(boton(fixture).classList.contains('c-chip--mono')).toBe(true);
  });

  it('pone data-ref y la clase c-ref', async () => {
    const el = chip(await crear('VAL-04'));
    expect(el.getAttribute('data-ref')).toBe('VAL-04');
    expect(el.classList.contains('c-ref')).toBe(true);
  });

  it.each(['R-01', 'VAL-04', 'RN-02', 'RUI-03'])('pone la clase por tipo para %s', async (id) => {
    const tipo = id.split('-')[0];
    const el = chip(await crear(id));
    expect(el.classList.contains(`c-ref--${tipo}`)).toBe(true);
    expect(el.classList.contains('c-ref')).toBe(true);
  });

  it('pone el nombre del tipo como title', async () => {
    expect(boton(await crear('VAL-04')).getAttribute('title')).toBe('Validación');
    expect(boton(await crear('RN-02')).getAttribute('title')).toBe('Regla de negocio');
    expect(boton(await crear('R-01')).getAttribute('title')).toBe('Requisito');
    expect(boton(await crear('RUI-03')).getAttribute('title')).toBe('Regla de pantalla');
  });

  it('usa tono peligro para VAL', async () => {
    expect(boton(await crear('VAL-04')).classList.contains('c-chip--peligro')).toBe(true);
  });

  it('usa tono acento para RN', async () => {
    expect(boton(await crear('RN-02')).classList.contains('c-chip--acento')).toBe(true);
  });

  it.each(['R-01', 'RUI-03', 'CU-02', 'P-03'])('usa tono neutro para %s', async (id) => {
    const el = boton(await crear(id));
    expect(el.classList.contains('c-chip--neutro')).toBe(true);
    expect(el.classList.contains('c-chip--peligro')).toBe(false);
    expect(el.classList.contains('c-chip--acento')).toBe(false);
  });

  it('emite pulsada con doble false al hacer clic', async () => {
    const fixture = await crear('VAL-04');
    const emitidas: RefPulsada[] = [];
    fixture.componentInstance.pulsada.subscribe((p) => emitidas.push(p));
    boton(fixture).click();
    expect(emitidas.length).toBe(1);
    expect(emitidas[0].id).toBe('VAL-04');
    expect(emitidas[0].doble).toBe(false);
    expect(emitidas[0].elemento).toBe(chip(fixture));
  });

  it('emite pulsada con doble true con detail 2', async () => {
    const fixture = await crear('R-01');
    const emitidas: RefPulsada[] = [];
    fixture.componentInstance.pulsada.subscribe((p) => emitidas.push(p));
    boton(fixture).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 2 }));
    expect(emitidas.length).toBe(1);
    expect(emitidas[0]).toMatchObject({ id: 'R-01', doble: true });
  });

  it('con detail 0 (clic de teclado, Enter o Espacio sobre el button) emite doble false', async () => {
    const fixture = await crear('R-01');
    const emitidas: RefPulsada[] = [];
    fixture.componentInstance.pulsada.subscribe((p) => emitidas.push(p));
    boton(fixture).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
    expect(emitidas.length).toBe(1);
    expect(emitidas[0].doble).toBe(false);
  });

  it('hace preventDefault y stopPropagation del evento', async () => {
    const fixture = await crear('R-01');
    const enPadre = vi.fn();
    (fixture.nativeElement as HTMLElement).addEventListener('click', enPadre);
    document.body.addEventListener('click', enPadre);
    document.body.appendChild(fixture.nativeElement);
    const evento = new MouseEvent('click', { bubbles: true, cancelable: true });
    boton(fixture).dispatchEvent(evento);
    document.body.removeEventListener('click', enPadre);
    expect(evento.defaultPrevented).toBe(true);
    // El listener del padre del chip no debe recibir el evento (stopPropagation en el host).
    expect(enPadre).not.toHaveBeenCalled();
  });
});
