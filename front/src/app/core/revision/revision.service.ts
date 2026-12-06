import { inject, Injectable, linkedSignal } from '@angular/core';

import { SpecMarca } from '../../api/spec/spec.model';
import { Especificacion } from '../spec/modelo';
import { SpecService } from '../spec/spec.service';

export type EstadoRevision = 'ok' | 'cambio' | 'no';

/** Recuento de piezas por estado; `falta` = `cambio` + `no`. */
export interface Cuenta {
  ok: number;
  cambio: number;
  no: number;
  total: number;
  falta: number;
}

/**
 * Checks de revisado. Se guardan en el navegador; si no hay nada guardado, se parte de vista.revisado de la
 * spec. Una marca vale si su huella coincide con la actual; si no, sale como «cambió desde que lo revisaste».
 */
@Injectable({ providedIn: 'root' })
export class RevisionService {
  private readonly spec = inject(SpecService);

  private readonly marcas = linkedSignal<Especificacion | null, Record<string, SpecMarca>>({
    source: this.spec.modelo,
    computation: (m) => {
      if (!m) return {};
      try {
        const guardado = localStorage.getItem(this.claveLs(m));
        return guardado ? JSON.parse(guardado) : structuredClone(m.vista.revisado ?? {});
      } catch {
        return {};
      }
    },
  });

  private claveLs = (m: Especificacion) => `hs-revisado:${m.meta.proyecto}/${m.meta.modulo}`;

  has(key: string): boolean {
    return !!this.spec.modelo()?.revisables.has(key);
  }

  /** Lo que cubre la marca de esta pieza, para el título del check. */
  que(key: string): string {
    return this.spec.modelo()?.revisables.get(key)?.que ?? key;
  }

  fecha(key: string): string {
    return this.marcas()[key]?.fecha ?? '';
  }

  estado(key: string): EstadoRevision | null {
    const r = this.spec.modelo()?.revisables.get(key);
    if (!r) return null;
    const marca = this.marcas()[key];
    return !marca ? 'no' : marca.huella === r.huella ? 'ok' : 'cambio';
  }

  /** Una pieza, y todo lo que tiene dentro. */
  private subarbol(keys: string[], out = new Set<string>()): Set<string> {
    const R = this.spec.modelo()?.revisables;
    for (const k of keys) {
      const r = R?.get(k);
      if (r && !out.has(k)) {
        out.add(k);
        this.subarbol(r.hijos, out);
      }
    }
    return out;
  }

  /** Cuántas piezas de estas (y de lo que tienen dentro) están revisadas. */
  progreso(keys: string | string[]): { hechos: number; total: number } {
    const todas = [...this.subarbol(([] as string[]).concat(keys))];
    return { hechos: todas.filter((k) => this.estado(k) === 'ok').length, total: todas.length };
  }

  /** Cuenta una a una las claves (solo el check propio de cada una; una clave desconocida cuenta como «no»). */
  cuenta(keys: string[]): Cuenta {
    const c = { ok: 0, cambio: 0, no: 0, total: keys.length, falta: 0 };
    for (const k of keys) c[this.estado(k) ?? 'no']++;
    c.falta = c.cambio + c.no;
    return c;
  }

  toggle(key: string): void {
    const r = this.spec.modelo()?.revisables.get(key);
    if (!r) return;
    const nuevo = { ...this.marcas() };
    if (this.estado(key) === 'ok') delete nuevo[key];
    else nuevo[key] = { huella: r.huella, fecha: new Date().toISOString().slice(0, 10) };
    this.marcas.set(nuevo);
    this.guardar();
  }

  /** vista.revisado: solo las marcas que siguen valiendo, ordenadas por clave. */
  marcasVigentes(): Record<string, SpecMarca> {
    const datos = this.marcas();
    return Object.fromEntries(
      Object.keys(datos)
        .filter((k) => this.estado(k) === 'ok')
        .sort()
        .map((k) => [k, datos[k]]),
    );
  }

  private guardar() {
    const m = this.spec.modelo();
    if (m) localStorage.setItem(this.claveLs(m), JSON.stringify(this.marcas()));
  }
}
