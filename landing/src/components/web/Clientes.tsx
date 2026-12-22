"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Tabs } from "@base-ui/react/tabs";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { useNegocio, type Destino } from "./contexto";
import { COBRADO, ETAPAS, POR_COBRAR, conEtapa, pesos, type Trabajo } from "./estado";
import { Boton, RESORTE } from "./piezas";

const ACCIONES = ["Aprobar", "Terminar trabajo", "Marcar cobrado"];
const DESTINOS: Record<number, Destino> = { [POR_COBRAR]: "cobrar", [COBRADO]: "queda" };
const PESTANAS = [
  { valor: "todos", texto: "Todos" },
  ...ETAPAS.map((texto, i) => ({ valor: String(i), texto })),
];

export function Clientes() {
  const { estado, cambiar } = useNegocio();
  const [filtro, setFiltro] = useState("todos");
  const visibles = estado.trabajos.filter((t) => filtro === "todos" || t.etapa === Number(filtro));

  const avanzar = (t: Trabajo, boton: Element) => {
    const siguiente = t.etapa + 1;
    cambiar((e) => conEtapa(e, t.id, siguiente), boton, DESTINOS[siguiente]);
    toast(
      siguiente === COBRADO
        ? `${t.cliente} pagó ${pesos(t.monto)}`
        : `${t.cliente} pasó a ${ETAPAS[siguiente].toLowerCase()}`,
      { action: { label: "Deshacer", onClick: () => cambiar((e) => conEtapa(e, t.id, t.etapa)) } },
    );
  };

  return (
    <Tabs.Root value={filtro} onValueChange={setFiltro} className="tabs">
      <Tabs.List aria-label="Etapa">
        {PESTANAS.map((p) => (
          <Tabs.Tab key={p.valor} value={p.valor}>
            {p.texto}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      <Tabs.Panel value={filtro}>
        {visibles.length ? (
          <ul className="clientes">
            <AnimatePresence initial={false} mode="popLayout">
              {visibles.map((t) => (
                <motion.li
                  layout
                  key={t.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={RESORTE}
                >
                  <div>
                    <b>{t.cliente}</b>
                    <span>{t.detalle}</span>
                  </div>
                  <b className="num">{pesos(t.monto)}</b>
                  {t.etapa === COBRADO ? (
                    <span className="ok">
                      <Check size={17} />
                      Cobrado
                    </span>
                  ) : (
                    <Boton
                      variante={t.etapa === POR_COBRAR ? "primario" : "secundario"}
                      onClick={(ev) => avanzar(t, ev.currentTarget)}
                    >
                      {ACCIONES[t.etapa]}
                    </Boton>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        ) : (
          <p className="vacio">Nadie en esta etapa. Los trabajos llegan acá cuando los avanzás.</p>
        )}
      </Tabs.Panel>
    </Tabs.Root>
  );
}
