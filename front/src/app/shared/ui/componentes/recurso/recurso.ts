import { HttpResourceRef } from '@angular/common/http';
import { Component, computed, input } from '@angular/core';

import { Cargando } from '../cargando/cargando';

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
    return error ? [error instanceof Error ? error.message : String(error)] : [];
  });
}
