import { inject, Injectable, linkedSignal } from '@angular/core';

import { SpecPosicion } from '../../api/spec/spec.model';
import { Especificacion } from '../spec/modelo';
import { SpecService } from '../spec/spec.service';

/** Posición de cada nodo de un diagrama, por su id. */
export type Posiciones = Record<string, SpecPosicion>;

/**
 * Posiciones de las cajas de los diagramas. Se guardan en el navegador; si no hay nada guardado para un
 * diagrama, se parte de vista.posiciones de la spec, y si tampoco hay, la colocación es automática (`null`).
 * La clave de un diagrama es `vista[/segmento]` (`diagramas-entidades/Cuentas`), la misma que usa spec.json.
 */
@Injectable({ providedIn: 'root' })
export class PosicionesService {
  private readonly spec = inject(SpecService);

  /** Lo guardado en este navegador para esta spec, por clave de diagrama (también los `{}`). */
  private readonly guardadas = linkedSignal<Especificacion | null, Record<string, Posiciones>>({
    source: this.spec.modelo,
    computation: (m) => (m ? this.leerNavegador(m) : {}),
  });

  /** Posiciones del diagrama, o `null` si hay que colocarlo automáticamente. `{}` también es automática. */
  posiciones(clave: string): Posiciones | null {
    const guardadas = this.guardadas();
    if (clave in guardadas) return guardadas[clave];
    return this.spec.modelo()?.vista.posiciones?.[clave] ?? null;
  }

  /** Recuerda las posiciones (redondeadas) de un diagrama. */
  guardar(clave: string, posiciones: Posiciones): void {
    const redondeadas: Posiciones = Object.fromEntries(
      Object.entries(posiciones).map(([id, p]) => [id, { x: Math.round(p.x), y: Math.round(p.y) }]),
    );
    this.guardadas.set({ ...this.guardadas(), [clave]: redondeadas });
    const m = this.spec.modelo();
    if (!m) return;
    try {
      localStorage.setItem(this.claveLs(m, clave), JSON.stringify(redondeadas));
    } catch {
      // Sin acceso al almacenamiento: se queda solo en memoria.
    }
  }

  /** Vuelve a la colocación automática. Guarda `{}` (no borra la clave) para que no gane lo de spec.json. */
  automatica(clave: string): void {
    this.guardar(clave, {});
  }

  /** `true` si el diagrama tiene alguna posición efectiva. */
  personalizada(clave: string): boolean {
    return Object.keys(this.posiciones(clave) ?? {}).length > 0;
  }

  /** Para exportar: las de spec.json con lo de este navegador encima (un `{}` borra la clave), ordenadas. */
  vigentes(): Record<string, Posiciones> {
    const m = this.spec.modelo();
    if (!m) return {};
    const todas: Record<string, Posiciones> = { ...(m.vista.posiciones ?? {}) };
    for (const [clave, p] of Object.entries(this.leerNavegador(m))) {
      if (Object.keys(p).length) todas[clave] = p;
      else delete todas[clave];
    }
    return Object.fromEntries(Object.keys(todas).sort().map((k) => [k, todas[k]]));
  }

  private claveLs = (m: Especificacion, clave: string) => `${this.prefijoLs(m)}${clave}`;
  private prefijoLs = (m: Especificacion) => `hs-layout:${m.meta.proyecto}/${m.meta.modulo}/`;

  /** Todo lo guardado en el navegador para esta spec; lo que no se pueda leer se ignora. */
  private leerNavegador(m: Especificacion): Record<string, Posiciones> {
    const prefijo = this.prefijoLs(m);
    const resultado: Record<string, Posiciones> = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k?.startsWith(prefijo)) continue;
        try {
          const valor = JSON.parse(localStorage.getItem(k) ?? 'null');
          if (valor && typeof valor === 'object' && !Array.isArray(valor)) resultado[k.slice(prefijo.length)] = valor;
        } catch {
          // JSON roto: se ignora y se sigue con lo de spec.json.
        }
      }
    } catch {
      // Sin acceso al almacenamiento.
    }
    return resultado;
  }
}
