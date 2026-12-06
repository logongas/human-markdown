import { afterRenderEffect, Component, computed, inject, input, viewChild } from '@angular/core';
import { Router } from '@angular/router';

import { claveDiagrama, clavesDeDiagrama } from '../../../../core/revision/claves-vista';
import { parametrosDeDetalle, rutaDeDiagrama } from '../../../../core/spec/enlaces';
import { diagramaActivo } from '../../../../core/spec/seleccion';
import { SpecService } from '../../../../core/spec/spec.service';
import { clavePosicionesDiagrama } from '../../../../core/vista/claves-posiciones';
import { CabeceraPanel } from '../../../../shared/common/cabecera-panel/cabecera-panel';
import { ColocacionAutomatica } from '../../../../shared/common/colocacion-automatica/colocacion-automatica';
import { RevisionProgreso } from '../../../../shared/common/revision-progreso/revision-progreso';
import { Titulo } from '../../../../shared/ui/componentes/titulo/titulo';
import { VistaPartidaItem } from '../../../../shared/ui/componentes/vista-partida-item/vista-partida-item';
import { Pagina } from '../../../../shared/ui/layout/pagina/pagina';
import { VistaPartida } from '../../../../shared/ui/layout/vista-partida/vista-partida';
import { DiagramaPantallas } from '../../componentes/diagrama-pantallas/diagrama-pantallas';

/** Vista Diagramas de pantallas: la lista de diagramas y, a la derecha, el elegido; pulsar una pantalla navega a `?pantalla=`. */
@Component({
  imports: [Pagina, Titulo, VistaPartida, VistaPartidaItem, RevisionProgreso, CabeceraPanel, ColocacionAutomatica, DiagramaPantallas],
  templateUrl: './diagrama-pantalla-pagina.html',
})
export class DiagramaPantallaPagina {
  private readonly spec = inject(SpecService);
  private readonly router = inject(Router);

  /** Nombre del diagrama (segmento de la ruta). */
  readonly diagrama = input<string>();
  /** Id de la pantalla resaltada (queryParam `pantalla`). */
  readonly pantalla = input<string>();

  protected readonly rutaDeDiagrama = rutaDeDiagrama;
  protected readonly claveDiagrama = claveDiagrama;
  protected readonly clavesDeDiagrama = clavesDeDiagrama;

  protected readonly diagramas = computed(() => this.spec.m.diagramasDe('pantallas'));
  protected readonly activo = computed(() => diagramaActivo(this.spec.m, 'pantallas', this.diagrama(), this.pantalla()));
  protected readonly clavePosiciones = computed(() => clavePosicionesDiagrama('pantallas', this.activo()));

  private readonly lienzo = viewChild(DiagramaPantallas);

  constructor() {
    afterRenderEffect(() => this.lienzo()?.resaltar(this.pantalla() ?? null));
  }

  /** Pulsar una pantalla solo navega al mismo diagrama con `?pantalla=<id>`; el diálogo es de la Fase 4. */
  protected abrirDetalle(id: string): void {
    void this.router.navigate(rutaDeDiagrama('pantallas', this.activo().nombre), { queryParams: parametrosDeDetalle('pantallas', id) });
  }
}
