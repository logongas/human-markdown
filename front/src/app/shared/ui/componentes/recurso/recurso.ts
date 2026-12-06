import { HttpResourceRef } from '@angular/common/http';
import { Component, computed, input } from '@angular/core';

import { Cargando } from '../cargando/cargando';

const MENSAJE_RESPALDO = 'No se han podido cargar los datos.';

/** El texto de un error de carga: el `message` de un `Error` o de un `HttpErrorResponse` (que no es un `Error`) y, si no hay, un mensaje de respaldo. */
export function mensajeDeError(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' && error.message) {
    return error.message;
  }
  if (typeof error === 'string' && error) {
    return error;
  }
  return MENSAJE_RESPALDO;
}

/** Recibe un `httpResource` y enseña su contenido cuando ha cargado. */
@Component({
  selector: 'mlt-recurso',
  imports: [Cargando],
  templateUrl: './recurso.html',
})
export class Recurso {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly recurso = input.required<HttpResourceRef<any>>();

  protected readonly cargando = computed(() => this.recurso().isLoading());
  protected readonly errores = computed(() => {
    const error = this.recurso().error();
    return error ? [mensajeDeError(error)] : [];
  });
}
