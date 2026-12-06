import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import { Tono } from '../../tono';

/** Etiqueta pequeña con tono; es un enlace con `enlace`, un botón con `pulsable` y un texto en los demás casos. */
@Component({
  selector: 'mlt-chip',
  imports: [NgTemplateOutlet, RouterLink, MatIcon],
  templateUrl: './chip.html',
})
export class Chip {
  readonly tono = input<Tono>('neutro');
  readonly mono = input(false);
  readonly forma = input<'rectangulo' | 'pildora'>('rectangulo');
  readonly tamano = input<'normal' | 'pequeno'>('normal');
  /** Para usarlo sobre un fondo oscuro o activo. */
  readonly invertido = input(false);
  readonly tachado = input(false);
  /** Nombre del icono que va al final (p. ej. `arrow_forward`). */
  readonly iconoFinal = input<string>();
  readonly titulo = input<string>();
  readonly enlace = input<string | unknown[]>();
  readonly pulsable = input(false);
  readonly ask = input<string>();

  protected readonly clases = computed(() => ({
    'c-chip': true,
    [`c-chip--${this.tono()}`]: true,
    'c-chip--mono': this.mono(),
    'c-chip--pildora': this.forma() === 'pildora',
    'c-chip--pequeno': this.tamano() === 'pequeno',
    'c-chip--invertido': this.invertido(),
    'c-chip--tachado': this.tachado(),
  }));
}
