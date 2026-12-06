/** Una petición de cambio para el agente. */
export interface PeticionNueva {
  /** Panel de herdr donde está el agente (p. ej. `w11:p2`). */
  panel?: string;
  /** El texto completo que le llega al agente. */
  mensaje: string;
}

/** Respuesta del back cuando el agente ha recibido la petición. */
export interface PeticionEnviada {
  aviso?: string;
}
