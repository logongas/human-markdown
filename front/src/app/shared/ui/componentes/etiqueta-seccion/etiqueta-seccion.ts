import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

import { Tono } from '../../tono';

/** Cabecera de sección en mayúsculas pequeñas, con una nota pequeña y un icono opcionales. */
@Component({
  selector: 'mlt-etiqueta-seccion',
  imports: [NgTemplateOutlet, MatIcon],
  templateUrl: './etiqueta-seccion.html',
})
export class EtiquetaSeccion {
  readonly tono = input<Tono>('neutro');
  /** Texto pequeño que va detrás de la etiqueta. */
  readonly nota = input<string>();
  /** Nombre del icono que va delante. */
  readonly icono = input<string>();
  /** Qué etiqueta HTML pinta. */
  readonly como = input<'h3' | 'h4' | 'p'>('h3');
}
