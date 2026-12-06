import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/** Título de página (h1) o de sección (h2) con icono, descripción y subtítulo proyectado. */
@Component({
  selector: 'mlt-titulo',
  imports: [MatIcon],
  templateUrl: './titulo.html',
})
export class Titulo {
  readonly titulo = input.required<string>();
  readonly nivel = input<1 | 2>(2);
  /** Nombre del icono de Material Symbols. */
  readonly icono = input<string>();
  /** Texto plano del subtítulo; con contenido proyectado se añade detrás. */
  readonly descripcion = input<string>();
}
