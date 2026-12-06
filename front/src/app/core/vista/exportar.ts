import { SpecJson, SpecMarca } from '../../api/spec/spec.model';
import { DecisionPendiente } from '../revision/pendiente.service';
import { Posiciones } from './posiciones.service';

/** spec.json con la `vista` (posiciones, revisado y pendiente) sustituida por lo que ha hecho la persona. Sin mutar `base`. */
export function construirSpecJson(
  base: SpecJson,
  vista: {
    posiciones: Record<string, Posiciones>;
    revisado: Record<string, SpecMarca>;
    pendiente: Record<string, DecisionPendiente>;
  },
): SpecJson {
  return {
    ...base,
    vista: { posiciones: vista.posiciones, revisado: vista.revisado, pendiente: vista.pendiente },
  };
}

/** El texto del fichero spec.json. */
export const textoSpecJson = (json: SpecJson): string => JSON.stringify(json, null, 2) + '\n';
