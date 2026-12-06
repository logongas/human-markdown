import { Component, computed, input, output } from '@angular/core';

import { NOMBRES_TIPO, tipoRef } from '../../../../core/spec/referencias';
import { Chip } from '../../../../shared/ui/componentes/chip/chip';
import { Tono } from '../../../../shared/ui/tono';

/** Datos de una referencia pulsada: su id, el elemento pulsado y si fue un doble clic. */
export interface RefPulsada {
  id: string;
  elemento: HTMLElement;
  doble: boolean;
}

/** Referencia a un elemento de la spec (`R-01`, `VAL-04`…) pintada como un chip pulsable. */
@Component({
  selector: 'mlt-ref',
  imports: [Chip],
  templateUrl: './ref.html',
})
export class Ref {
  readonly id = input.required<string>();
  /** Se emite al pulsar; `doble` es `true` con doble clic («ir a») y `false` con un clic. */
  readonly pulsada = output<RefPulsada>();

  protected readonly tipo = computed(() => tipoRef(this.id()));
  protected readonly nombreTipo = computed(() => NOMBRES_TIPO[this.tipo()] ?? this.tipo());
  protected readonly tono = computed<Tono>(() => {
    switch (this.tipo()) {
      case 'RN':
        return 'acento';
      case 'VAL':
        return 'peligro';
      default:
        return 'neutro';
    }
  });

  protected pulsar(evento: Event): void {
    evento.preventDefault();
    evento.stopPropagation();
    this.pulsada.emit({
      id: this.id(),
      elemento: evento.currentTarget as HTMLElement,
      doble: (evento as MouseEvent).detail === 2,
    });
  }
}
