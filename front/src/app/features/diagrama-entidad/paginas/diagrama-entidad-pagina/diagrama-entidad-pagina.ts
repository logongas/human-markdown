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
import { DiagramaEntidades } from '../../componentes/diagrama-entidades/diagrama-entidades';

/** Vista Diagramas de entidades: la lista de diagramas y, a la derecha, el elegido; pulsar una entidad navega a `?entidad=`. */
@Component({
  imports: [Pagina, Titulo, VistaPartida, VistaPartidaItem, RevisionProgreso, CabeceraPanel, ColocacionAutomatica, DiagramaEntidades],
  templateUrl: './diagrama-entidad-pagina.html',
})
export class DiagramaEntidadPagina {
  private readonly spec = inject(SpecService);
  private readonly router = inject(Router);

  /** Nombre del diagrama (segmento de la ruta). */
  readonly diagrama = input<string>();
  /** Entidad del detalle (queryParam `entidad`). */
  readonly entidad = input<string>();

  protected readonly rutaDeDiagrama = rutaDeDiagrama;
  protected readonly claveDiagrama = claveDiagrama;
  protected readonly clavesDeDiagrama = clavesDeDiagrama;

  protected readonly diagramas = computed(() => this.spec.m.diagramasDe('entidades'));
  protected readonly activo = computed(() => diagramaActivo(this.spec.m, 'entidades', this.diagrama(), this.entidad()));
  protected readonly clavePosiciones = computed(() => clavePosicionesDiagrama('entidades', this.activo()));

  private readonly lienzo = viewChild(DiagramaEntidades);

  constructor() {
    afterRenderEffect(() => this.lienzo()?.resaltar(this.entidad() ?? null));
  }

  /** Pulsar una caja: navega al mismo diagrama con `?entidad=<nombre>` (el diálogo con la ficha es de otra fase). */
  protected abrirDetalle(nombre: string): void {
    void this.router.navigate(rutaDeDiagrama('entidades', this.activo().nombre), { queryParams: parametrosDeDetalle('entidades', nombre) });
  }
}
