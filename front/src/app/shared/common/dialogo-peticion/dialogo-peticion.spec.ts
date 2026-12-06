import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { PeticionService } from '../../../core/peticion/peticion.service';
import { DatosDialogoPeticion, DialogoPeticion } from './dialogo-peticion';

describe('DialogoPeticion', () => {
  const datos: DatosDialogoPeticion = { contexto: ['vista «Pendiente»', 'supuesto S-01'] };
  const panel = signal('');
  const recordarPanel = vi.fn((valor: string) => panel.set(valor));
  const mensaje = vi.fn((contexto: string[], texto: string) => `MENSAJE ${contexto.join(' > ')} | ${texto}`);
  const enviar = vi.fn();
  const close = vi.fn();

  beforeEach(async () => {
    panel.set('');
    recordarPanel.mockClear();
    mensaje.mockClear();
    enviar.mockReset().mockResolvedValue({ aviso: 'ok' });
    close.mockReset();
    await TestBed.configureTestingModule({
      imports: [DialogoPeticion],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: datos },
        { provide: MatDialogRef, useValue: { close } },
        { provide: PeticionService, useValue: { panel, recordarPanel, mensaje, enviar } },
      ],
    }).compileComponents();
  });

  async function crear() {
    const fixture = TestBed.createComponent(DialogoPeticion);
    await fixture.whenStable();
    return fixture;
  }

  type Fx = { nativeElement: unknown; whenStable(): Promise<unknown> };
  const raiz = (f: Fx) => f.nativeElement as HTMLElement;
  const area = (f: Fx) => raiz(f).querySelector<HTMLTextAreaElement>('textarea')!;
  const agente = (f: Fx) => raiz(f).querySelector<HTMLInputElement>('input.c-campo-edicion__texto')!;
  const botonEnviar = (f: Fx) => Array.from(raiz(f).querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent!.trim() === 'Enviar')!;
  const botonCancelar = (f: Fx) => Array.from(raiz(f).querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent!.trim() === 'Cancelar')!;
  const errores = (f: Fx) => Array.from(raiz(f).querySelectorAll('mlt-mensajes li')).map((l) => l.textContent);

  async function escribir(f: Fx, el: HTMLInputElement | HTMLTextAreaElement, texto: string) {
    el.value = texto;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    await f.whenStable();
  }

  async function asentar(f: Fx) {
    await new Promise((r) => setTimeout(r));
    await f.whenStable();
  }

  it('se crea', async () => {
    const fixture = await crear();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('pone el título del marco y data-sin-robot en el contenido', async () => {
    const fixture = await crear();
    expect(raiz(fixture).querySelector('h2')!.textContent).toContain('Pedir un cambio a Claude');
    expect(raiz(fixture).querySelector('[data-sin-robot]')).not.toBeNull();
  });

  it('enseña un chip por cada trozo del contexto, con un › entre ellos', async () => {
    const fixture = await crear();
    const chips = Array.from(raiz(fixture).querySelectorAll('mlt-chip')).map((c) => c.textContent!.trim());
    expect(chips).toEqual(['vista «Pendiente»', 'supuesto S-01']);
    expect(raiz(fixture).querySelectorAll('span[aria-hidden="true"]').length).toBe(1);
  });

  it('el campo Agente enseña el panel recordado y al escribir lo recuerda', async () => {
    panel.set('w1:p1');
    const fixture = await crear();
    expect(agente(fixture).value).toBe('w1:p1');
    await escribir(fixture, agente(fixture), 'w11:p2');
    expect(recordarPanel).toHaveBeenCalledWith('w11:p2');
  });

  it('Enviar está desactivado con el texto vacío o solo espacios', async () => {
    const fixture = await crear();
    expect(botonEnviar(fixture).disabled).toBe(true);
    await escribir(fixture, area(fixture), '   ');
    expect(botonEnviar(fixture).disabled).toBe(true);
    await escribir(fixture, area(fixture), 'Cambia el nombre');
    expect(botonEnviar(fixture).disabled).toBe(false);
  });

  it('sin texto, enviar no hace nada', async () => {
    const fixture = await crear();
    await (fixture.componentInstance as unknown as { enviar(): Promise<void> }).enviar();
    expect(enviar).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
  });

  it('la vista previa tiene «…» sin texto y cambia al escribir', async () => {
    const fixture = await crear();
    raiz(fixture).querySelector<HTMLDetailsElement>('details.c-dialogo-peticion__vista')!.open = true;
    await fixture.whenStable();
    expect(raiz(fixture).querySelector('pre')!.textContent).toBe('MENSAJE vista «Pendiente» > supuesto S-01 | …');
    await escribir(fixture, area(fixture), 'Hola');
    expect(mensaje).toHaveBeenLastCalledWith(datos.contexto, 'Hola');
    expect(raiz(fixture).querySelector('pre')!.textContent).toBe('MENSAJE vista «Pendiente» > supuesto S-01 | Hola');
  });

  it('la vista previa empieza plegada', async () => {
    const fixture = await crear();
    const detalles = raiz(fixture).querySelector<HTMLDetailsElement>('details.c-dialogo-peticion__vista')!;
    expect(detalles.open).toBe(false);
    expect(detalles.querySelector('summary')!.textContent!.trim()).toBe('Ver el texto que se enviará');
  });

  it('con éxito envía contexto y texto y cierra el diálogo con la respuesta', async () => {
    const fixture = await crear();
    await escribir(fixture, area(fixture), 'Cambia el nombre');
    botonEnviar(fixture).click();
    await asentar(fixture);
    expect(enviar).toHaveBeenCalledTimes(1);
    expect(enviar).toHaveBeenCalledWith(datos.contexto, 'Cambia el nombre');
    expect(close).toHaveBeenCalledWith({ aviso: 'ok' });
    expect(errores(fixture)).toEqual([]);
  });

  it('Ctrl+Enter en el área envía', async () => {
    const fixture = await crear();
    await escribir(fixture, area(fixture), 'Cambia el nombre');
    area(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true }));
    await asentar(fixture);
    expect(enviar).toHaveBeenCalledWith(datos.contexto, 'Cambia el nombre');
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('Enter sin Ctrl no envía', async () => {
    const fixture = await crear();
    await escribir(fixture, area(fixture), 'Cambia el nombre');
    area(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await asentar(fixture);
    expect(enviar).not.toHaveBeenCalled();
  });

  it('si falla muestra los mensajes de un error HTTP, no cierra y deja volver a enviar', async () => {
    enviar.mockRejectedValueOnce(new HttpErrorResponse({ status: 409, error: { mensajes: ['Panel ocupado', 'Otro'] } }));
    const fixture = await crear();
    await escribir(fixture, area(fixture), 'Cambia el nombre');
    botonEnviar(fixture).click();
    await asentar(fixture);
    expect(errores(fixture)).toEqual(['Panel ocupado', 'Otro']);
    expect(close).not.toHaveBeenCalled();
    expect(botonEnviar(fixture).disabled).toBe(false);

    botonEnviar(fixture).click();
    await asentar(fixture);
    expect(enviar).toHaveBeenCalledTimes(2);
    expect(close).toHaveBeenCalledWith({ aviso: 'ok' });
    expect(errores(fixture)).toEqual([]);
  });

  it('un error cualquiera muestra su mensaje y no cierra', async () => {
    enviar.mockRejectedValueOnce(new Error('Sin conexión'));
    const fixture = await crear();
    await escribir(fixture, area(fixture), 'x');
    botonEnviar(fixture).click();
    await asentar(fixture);
    expect(errores(fixture)).toEqual(['Sin conexión']);
    expect(close).not.toHaveBeenCalled();
  });

  it('mientras envía deshabilita Enviar y no permite un segundo envío', async () => {
    let resolver!: (valor: unknown) => void;
    enviar.mockReturnValueOnce(new Promise((r) => (resolver = r)));
    const fixture = await crear();
    await escribir(fixture, area(fixture), 'x');
    botonEnviar(fixture).click();
    await fixture.whenStable();
    expect(botonEnviar(fixture).disabled).toBe(true);
    await (fixture.componentInstance as unknown as { enviar(): Promise<void> }).enviar();
    expect(enviar).toHaveBeenCalledTimes(1);
    resolver({});
    await asentar(fixture);
    expect(close).toHaveBeenCalledWith({});
  });

  it('Cancelar es un botón de Material outlined y Enviar uno relleno (filled)', async () => {
    const fixture = await crear();
    expect(botonCancelar(fixture).hasAttribute('matButton')).toBe(true);
    expect(botonCancelar(fixture).classList).toContain('mat-mdc-outlined-button');
    expect(botonCancelar(fixture).classList).not.toContain('mat-mdc-unelevated-button');
    expect(botonEnviar(fixture).classList).toContain('mat-mdc-unelevated-button');
    expect(botonEnviar(fixture).classList).not.toContain('mat-mdc-outlined-button');
  });

  it('los chips del contexto van separados por un › con su clase y oculto a los lectores', async () => {
    const fixture = await crear();
    const sep = raiz(fixture).querySelector('.c-dialogo-peticion__separador')!;
    expect(sep.textContent!.trim()).toBe('›');
    expect(sep.getAttribute('aria-hidden')).toBe('true');
  });

  it('Cancelar es un botón de cierre que no envía nada', async () => {
    const fixture = await crear();
    expect(botonCancelar(fixture).hasAttribute('mat-dialog-close')).toBe(true);
    expect(botonCancelar(fixture).type).toBe('button');
    expect(enviar).not.toHaveBeenCalled();
  });
});
