import { Component, computed, input } from '@angular/core';

import { partirTexto } from '../../../../core/spec/referencias';
import { Ref } from '../ref/ref';

/** Texto de la spec con negrita, cursiva y referencias pintadas como chips, sin HTML. */
@Component({
  selector: 'mlt-texto-enlazado',
  imports: [Ref],
  templateUrl: './texto-enlazado.html',
})
export class TextoEnlazado {
  readonly texto = input<string | null | undefined>();

  protected readonly segmentos = computed(() => partirTexto(this.texto()));
}
