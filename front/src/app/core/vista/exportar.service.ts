import { inject, Injectable } from '@angular/core';

import { SpecJson } from '../../api/spec/spec.model';
import { PendienteService } from '../revision/pendiente.service';
import { RevisionService } from '../revision/revision.service';
import { SpecService } from '../spec/spec.service';
import { construirSpecJson, textoSpecJson } from './exportar';
import { PosicionesService } from './posiciones.service';

/** Junta lo que ha hecho la persona (revisado, posiciones y pendiente) en un spec.json y lo descarga. */
@Injectable({ providedIn: 'root' })
export class ExportarService {
  private readonly spec = inject(SpecService);
  private readonly revision = inject(RevisionService);
  private readonly pendiente = inject(PendienteService);
  private readonly posiciones = inject(PosicionesService);

  /** El spec.json original con la `vista` al día. */
  json(): SpecJson {
    return construirSpecJson(this.spec.m.json, {
      posiciones: this.posiciones.vigentes(),
      revisado: this.revision.marcasVigentes(),
      pendiente: this.pendiente.vigentes(),
    });
  }

  /** Descarga `spec.json`. */
  descargar(): void {
    const url = URL.createObjectURL(new Blob([textoSpecJson(this.json())], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'spec.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
