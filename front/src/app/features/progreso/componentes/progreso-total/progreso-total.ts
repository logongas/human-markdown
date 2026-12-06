import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';

import { ProgresoService } from '../../../../core/revision/progreso.service';
import { cuantos } from '../../../../core/spec/referencias';
import { ExportarService } from '../../../../core/vista/exportar.service';
import { Chip } from '../../../../shared/ui/componentes/chip/chip';
import { Nota } from '../../../../shared/ui/componentes/nota/nota';
import { ProgresoBarra } from '../../../../shared/ui/componentes/progreso-barra/progreso-barra';
import { Punto } from '../../../../shared/ui/componentes/punto/punto';
import { Texto } from '../../../../shared/ui/componentes/texto/texto';

/** Resumen de toda la spec: piezas por revisar, barra de progreso y botón para exportar el spec.json. */
@Component({
  selector: 'mlt-progreso-total',
  imports: [MatButton, Chip, Nota, ProgresoBarra, Punto, Texto],
  templateUrl: './progreso-total.html',
  styleUrl: './progreso-total.scss',
})
export class ProgresoTotal {
  private readonly progreso = inject(ProgresoService);
  private readonly exportar = inject(ExportarService);

  protected readonly total = this.progreso.total;
  protected readonly cuantos = cuantos;

  protected descargar(): void {
    this.exportar.descargar();
  }
}
