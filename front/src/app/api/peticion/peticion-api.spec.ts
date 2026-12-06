import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { apiUrl, mensajesError } from '../api';
import { PeticionApi } from './peticion-api';

describe('PeticionApi', () => {
  let api: PeticionApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(PeticionApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('hace un POST a la URL de apiUrl("Peticion") con la petición como cuerpo', async () => {
    const promesa = api.enviar({ panel: 'w11:p2', mensaje: 'Hola' });
    const req = http.expectOne(apiUrl('Peticion'));
    expect(req.request.method).toBe('POST');
    expect(req.request.url).toBe('/api/Peticion');
    expect(req.request.body).toEqual({ panel: 'w11:p2', mensaje: 'Hola' });
    req.flush({ aviso: 'enviado' });
    expect(await promesa).toEqual({ aviso: 'enviado' });
  });

  it('el panel es opcional: el cuerpo va tal cual', async () => {
    const promesa = api.enviar({ mensaje: 'Hola' });
    const req = http.expectOne('/api/Peticion');
    expect(req.request.body).toEqual({ mensaje: 'Hola' });
    req.flush({});
    expect(await promesa).toEqual({});
  });

  it('un error 409 se propaga como HttpErrorResponse con sus mensajes', async () => {
    const promesa = api.enviar({ mensaje: 'Hola' });
    http.expectOne('/api/Peticion').flush({ mensajes: ['El agente espera un permiso'] }, { status: 409, statusText: 'Conflict' });
    const error = await promesa.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HttpErrorResponse);
    expect((error as HttpErrorResponse).status).toBe(409);
    expect(mensajesError(error)).toEqual(['El agente espera un permiso']);
  });

  it('un error de red también se propaga', async () => {
    const promesa = api.enviar({ mensaje: 'Hola' });
    http.expectOne('/api/Peticion').error(new ProgressEvent('error'));
    const error = await promesa.catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HttpErrorResponse);
  });
});
