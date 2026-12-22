"use client";

import { Checkbox } from "@base-ui/react/checkbox";
import { Check } from "lucide-react";
import { useNegocio } from "./contexto";
import { conHabitoHoy, hechoHoy, racha } from "./estado";

function textoRacha(dias: boolean[]) {
  const n = racha(dias);
  if (n === 0) return "Se cortó ayer";
  return n === 1 ? "1 día seguido" : `${n} días seguidos`;
}

export function Habitos() {
  const { estado, cambiar } = useNegocio();

  return (
    <ul className="habitos">
      {estado.habitos.map((h, i) => (
        <li key={h.nombre}>
          <label>
            <Checkbox.Root
              checked={hechoHoy(h)}
              onCheckedChange={(hecho, detalle) =>
                cambiar((e) => conHabitoHoy(e, i, hecho), detalle.event.target as Element | null, "hoy")
              }
            >
              <Checkbox.Indicator>
                <Check size={20} strokeWidth={3} />
              </Checkbox.Indicator>
            </Checkbox.Root>
            <b>{h.nombre}</b>
            <span>{textoRacha(h.dias)}</span>
          </label>
          <div
            className="dias"
            role="img"
            aria-label={`Últimos 14 días: ${h.dias.filter(Boolean).length} cumplidos`}
          >
            {h.dias.map((hecho, dia) => (
              <i key={dia} data-si={hecho ? 1 : 0} />
            ))}
          </div>
        </li>
      ))}
      <li className="ley2">
        <span>Hace 14 días</span>
        <span>Hoy</span>
      </li>
    </ul>
  );
}
