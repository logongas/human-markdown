import { computed, inject, Injectable, linkedSignal } from '@angular/core';

import { Especificacion, Pendiente } from '../spec/modelo';
import { huella } from '../spec/referencias';
import { SpecService } from '../spec/spec.service';

export type Decision = 'confirmado' | 'corregido' | 'respondido';
export interface DecisionPendiente {
  huella: string;
  decision: Decision;
  texto?: string;
}

const AVISOS: Record<Decision, (t?: string) => string> = {
  confirmado: () => 'Confirmado. Desaparecerá de aquí cuando Claude lo incorpore.',
  corregido: (t) => `Corrección enviada: «${t}». Desaparecerá de aquí cuando Claude la incorpore.`,
  respondido: (t) => `Respuesta enviada: «${t}». Desaparecerá de aquí cuando Claude la incorpore.`,
};

/**
 * Supuestos y preguntas ya decididos (confirmados, corregidos o respondidos y enviados a Claude). Se recuerda
 * en el navegador; si cambia el texto de uno, vuelve a estar sin hacer.
 */
@Injectable({ providedIn: 'root' })
export class PendienteService {
  private readonly spec = inject(SpecService);

  private readonly decididos = linkedSignal<Especificacion | null, Record<string, DecisionPendiente>>({
    source: this.spec.modelo,
    computation: (m) => {
      if (!m) return {};
      try {
        const guardado = localStorage.getItem(this.claveLs(m));
        return guardado ? JSON.parse(guardado) : structuredClone((m.vista.pendiente ?? {}) as Record<string, DecisionPendiente>);
      } catch {
        return {};
      }
    },
  });

  readonly items = computed<Pendiente[]>(() => {
    const m = this.spec.modelo();
    return m ? [...m.supuestos, ...m.preguntas] : [];
  });
  readonly total = computed(() => this.items().length);
  readonly hechos = computed(() => this.items().filter((x) => this.enviado(x)).length);
  readonly texto = computed(() => `${this.hechos()}/${this.total()}`);
  readonly falta = computed(() => this.hechos() < this.total());

  private claveLs = (m: Especificacion) => `hs-pendiente:${m.meta.proyecto}/${m.meta.modulo}`;

  enviado(x: Pendiente): boolean {
    return this.decididos()[x.id]?.huella === huella(x.texto);
  }

  decision(x: Pendiente): DecisionPendiente | null {
    return this.enviado(x) ? this.decididos()[x.id] : null;
  }

  aviso(d: { decision: Decision; texto?: string }): string {
    return AVISOS[d.decision](d.texto);
  }

  /** Marca (confirmado, corregido o respondido) o desmarca (`null`) un supuesto o pregunta. */
  marcar(x: Pendiente, decision: Decision | null, texto?: string): void {
    const nuevo = { ...this.decididos() };
    if (decision) nuevo[x.id] = texto ? { huella: huella(x.texto), decision, texto } : { huella: huella(x.texto), decision };
    else delete nuevo[x.id];
    this.decididos.set(nuevo);
    const m = this.spec.modelo();
    if (m) localStorage.setItem(this.claveLs(m), JSON.stringify(nuevo));
  }

  /** Para exportar: solo lo decidido que sigue valiendo. */
  vigentes(): Record<string, DecisionPendiente> {
    return Object.fromEntries(this.items().filter((x) => this.enviado(x)).map((x) => [x.id, this.decididos()[x.id]]));
  }
}
