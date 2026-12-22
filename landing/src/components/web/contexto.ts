"use client";

import { createContext, useContext } from "react";
import type { Estado, ResultadoMes } from "./estado";

/** Número de la barra de resultado hacia el que viaja la línea. */
export type Destino = "queda" | "cobrar" | "hoy";

interface Negocio {
  estado: Estado;
  resultado: ResultadoMes;
  /** Cambia el negocio y, si hay origen y destino, muestra la línea del botón al resultado. */
  cambiar: (cambio: (e: Estado) => Estado, origen?: Element | null, destino?: Destino | null) => void;
}

export const NegocioContext = createContext<Negocio | null>(null);

export function useNegocio() {
  const negocio = useContext(NegocioContext);
  if (!negocio) throw new Error("useNegocio va dentro de NegocioContext");
  return negocio;
}
