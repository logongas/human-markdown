import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

import { PeticionApi } from '../../api/peticion/peticion-api';
import { PeticionEnviada } from '../../api/peticion/peticion.model';
import { construirMensaje } from './peticion';

const CLAVE_PANEL = 'hs-ask-pane';

/** Envía al agente las peticiones de cambio y recuerda en el navegador el panel de herdr donde está. */
@Injectable({ providedIn: 'root' })
export class PeticionService {
  private readonly api = inject(PeticionApi);
  private readonly router = inject(Router);

  private readonly _panel = signal(leerPanel());

  /** El panel de herdr recordado (global); vacío si no hay. */
  readonly panel = this._panel.asReadonly();

  recordarPanel(panel: string): void {
    const limpio = panel.trim();
    this._panel.set(limpio);
    try {
      localStorage.setItem(CLAVE_PANEL, limpio);
    } catch {
      // sin almacenamiento: solo se recuerda mientras la app está abierta
    }
  }

  /** El texto que le llegará al agente (también para la vista previa). */
  mensaje(contexto: string[], texto: string): string {
    return construirMensaje({ titulo: document.title, url: this.router.url, contexto, texto });
  }

  /** Envía la petición. Si falla, el error se propaga y no se recuerda nada. */
  enviar(contexto: string[], texto: string): Promise<PeticionEnviada> {
    return this.api.enviar({ panel: this.panel() || undefined, mensaje: this.mensaje(contexto, texto) });
  }
}

function leerPanel(): string {
  try {
    return localStorage.getItem(CLAVE_PANEL) ?? '';
  } catch {
    return '';
  }
}
