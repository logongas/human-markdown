import { booleanAttribute, Component, input } from '@angular/core';
import { MatProgressBar } from '@angular/material/progress-bar';

/** La barra mientras carga, los errores si falla y el contenido al terminar. */
@Component({
  selector: 'mlt-cargando',
  imports: [MatProgressBar],
  templateUrl: './cargando.html',
})
export class Cargando {
  readonly cargando = input(false, { transform: booleanAttribute });
  readonly errores = input<string[]>([]);
}
