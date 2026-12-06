import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

import { SpecService } from '../../../core/spec/spec.service';
import { Recurso } from '../../ui/componentes/recurso/recurso';
import { Cabecera } from '../cabecera/cabecera';
import { MenuLateral } from '../menu-lateral/menu-lateral';
import { Pie } from '../pie/pie';

/** El marco de todas las páginas: cabecera, menú lateral a la izquierda, página y pie. */
@Component({
  selector: 'mlt-main-layout',
  imports: [MatSidenavContainer, MatSidenav, MatSidenavContent, RouterOutlet, Recurso, Cabecera, MenuLateral, Pie],
  templateUrl: './main-layout.html',
})
export class MainLayout {
  protected readonly spec = inject(SpecService);

  protected readonly escritorio = toSignal(inject(BreakpointObserver).observe('(min-width: 900px)').pipe(map((r) => r.matches)), {
    initialValue: true,
  });
  protected readonly abierto = signal(false);
  protected readonly modo = computed(() => (this.escritorio() ? 'side' : 'over'));
}
