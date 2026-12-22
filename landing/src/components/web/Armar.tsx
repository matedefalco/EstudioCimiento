"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Command } from "cmdk";
import { Check, Search, X } from "lucide-react";
import { useNegocio } from "./contexto";
import { MODULOS, moduloDe, pesos, type ModuloId } from "./estado";
import { Icono, RESORTE } from "./piezas";

const EN_SU_LUGAR = { opacity: 1, rotate: 0, x: 0, y: 0 };

/** Las piezas llegan sueltas, alternando el lado, y encajan al verse. */
const suelta = (i: number) => (i % 2 ? { rotate: 14, x: 50, y: 40 } : { rotate: -12, x: -50, y: 40 });

interface ArmarProps {
  elegidos: ModuloId[];
  alternar: (id: ModuloId) => void;
}

export function Armar({ elegidos, alternar }: ArmarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, margin: "-25%" });
  const quieto = useReducedMotion();
  const armada = visible || quieto;
  const { estado, resultado } = useNegocio();
  // Arranca sin ítem resaltado: cmdk hace scroll hasta el resaltado al cargar la página.
  const [resaltado, setResaltado] = useState("ninguno");

  const enVivo: Partial<Record<ModuloId, [string, string]>> = {
    fin: [pesos(resultado.queda), "quedan"],
    cli: [pesos(resultado.cobrar), "por cobrar"],
    hab: [`${resultado.hoy} de ${estado.habitos.length}`, "hoy"],
  };

  return (
    <section className="armar" id="armar">
      <div className="w">
        <div className="arm-t">
          <h2>Armá la tuya con lo que te falta</h2>
          <p>Buscá lo que hoy hacés a mano. Cada módulo se suma a tu plataforma.</p>
        </div>
        <div className="arm-g">
          <Command
            value={resaltado}
            onValueChange={setResaltado}
            className="cmd"
            label="Qué hacés hoy a mano"
          >
            <div className="cmd-i">
              <Search size={20} />
              <Command.Input placeholder="Buscar: facturas, stock, cobrar" />
            </div>
            <Command.List>
              <Command.Empty>No lo tenemos en la lista. Contanoslo abajo y vemos si se puede.</Command.Empty>
              {MODULOS.map((m) => {
                const elegido = elegidos.includes(m.id);
                return (
                  <Command.Item
                    key={m.id}
                    value={m.nombre}
                    keywords={[m.necesidad, m.busqueda]}
                    onSelect={() => alternar(m.id)}
                    data-elegido={elegido}
                  >
                    <span className="tic">{elegido && <Check size={16} strokeWidth={3} />}</span>
                    <span>
                      <b>{m.necesidad}</b>
                      <em>{m.nombre}</em>
                    </span>
                  </Command.Item>
                );
              })}
            </Command.List>
          </Command>
          <div className="plata" ref={ref} aria-live="polite">
            <h3>
              Tu plataforma
              <small>
                {elegidos.length} {elegidos.length === 1 ? "módulo" : "módulos"}
              </small>
            </h3>
            {elegidos.length ? (
              <div className="losas">
                <AnimatePresence mode="popLayout">
                  {elegidos.map((id, i) => {
                    const { nombre } = moduloDe(id);
                    const dato = enVivo[id];
                    return (
                      <motion.div
                        layout
                        key={id}
                        data-l={id}
                        initial={quieto ? false : { opacity: 0, ...suelta(i) }}
                        animate={armada ? EN_SU_LUGAR : { opacity: 1, ...suelta(i) }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ ...RESORTE, delay: armada && !quieto ? i * 0.07 : 0 }}
                      >
                        <span>
                          <Icono id={id} />
                          {nombre}
                        </span>
                        {dato ? (
                          <b className="num">
                            {dato[0]}
                            <small>{dato[1]}</small>
                          </b>
                        ) : (
                          <em>Lo diseñamos con vos</em>
                        )}
                        <button type="button" aria-label={`Sacar ${nombre}`} onClick={() => alternar(id)}>
                          <X size={18} />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <p className="vacio">Elegí al menos un módulo de la lista y aparece acá.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
