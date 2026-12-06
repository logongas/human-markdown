import { computed, inject, Injectable } from '@angular/core';

import { SpecApi } from '../../api/spec/spec-api';
import { Especificacion } from './modelo';

/** La especificación cargada del API y su modelo con las referencias cruzadas. */
@Injectable({ providedIn: 'root' })
export class SpecService {
  readonly recurso = inject(SpecApi).getSpec();

  /** `null` mientras carga o si falla. */
  readonly modelo = computed(() => {
    const json = this.recurso.hasValue() ? this.recurso.value() : null;
    return json ? new Especificacion(json) : null;
  });

  /** El modelo, para las páginas que se pintan cuando ya ha cargado (`mlt-recurso` en el marco). */
  get m(): Especificacion {
    const m = this.modelo();
    if (!m) throw new Error('La especificación aún no se ha cargado');
    return m;
  }

  /** Clave para guardar en el navegador lo de esta spec: «proyecto/modulo». */
  get clave(): string {
    return `${this.m.meta.proyecto}/${this.m.meta.modulo}`;
  }
}
