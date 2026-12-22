"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useNegocio } from "./contexto";
import { POR_COBRAR, hechoHoy, pesos, type ModuloVivo } from "./estado";
import { Boton, Icono, RESORTE } from "./piezas";

const POSICIONES = [
  { x: "0%", y: "0%", rotate: 0, scale: 1 },
  { x: "5%", y: "-18%", rotate: 2, scale: 0.96 },
  { x: "-3%", y: "-36%", rotate: -2, scale: 0.92 },
];

interface Carta {
  id: ModuloVivo;
  ancla: string;
  nombre: string;
  valor: string;
  leyenda: string;
  detalle: ReactNode;
}

function Filas({ filas }: { filas: [string, string][] }) {
  return (
    <span className="mini">
      {filas.map(([nombre, valor]) => (
        <span key={nombre} className="par">
          {nombre}
          <b>{valor}</b>
        </span>
      ))}
    </span>
  );
}

function EntraYSale({ entra, sale }: { entra: number; sale: number }) {
  const maximo = Math.max(entra, sale);
  const filas = [
    { nombre: "Entró", valor: entra, color: "var(--fin)" },
    { nombre: "Salió", valor: sale, color: "var(--cli)" },
  ];
  return (
    <span className="mini">
      {filas.map((f) => (
        <span key={f.nombre}>
          {f.nombre}
          <i style={{ background: f.color, width: `${(f.valor / maximo) * 52}%` }} />
          {(f.valor / 1e6).toFixed(1).replace(".", ",")} M
        </span>
      ))}
    </span>
  );
}

export function Portada({ irA }: { irA: (ancla: string) => void }) {
  const { estado, resultado } = useNegocio();
  const [activa, setActiva] = useState(0);
  const quieto = useReducedMotion();

  const cartas: Carta[] = [
    {
      id: "fin",
      ancla: "finanzas",
      nombre: "Finanzas",
      valor: pesos(resultado.queda),
      leyenda: "quedan este mes",
      detalle: <EntraYSale entra={resultado.entra} sale={resultado.sale} />,
    },
    {
      id: "cli",
      ancla: "clientes",
      nombre: "Clientes",
      valor: pesos(resultado.cobrar),
      leyenda: "por cobrar",
      detalle: (
        <Filas
          filas={estado.trabajos
            .filter((t) => t.etapa === POR_COBRAR)
            .slice(0, 2)
            .map((t) => [t.cliente, pesos(t.monto)])}
        />
      ),
    },
    {
      id: "hab",
      ancla: "habitos",
      nombre: "Hábitos",
      valor: `${resultado.hoy} de ${estado.habitos.length}`,
      leyenda: "cumplidos hoy",
      detalle: (
        <Filas
          filas={estado.habitos.slice(0, 2).map((h) => [h.nombre, hechoHoy(h) ? "Hecho" : "Falta hoy"])}
        />
      ),
    },
  ];

  return (
    <header className="portada" data-m={cartas[activa].id} id="inicio">
      <div className="w por-g">
        <div>
          <h1>Sabé cuánto te queda a fin de mes</h1>
          <p>
            Armamos plataformas a medida para negocios chicos y te dejamos al mando. Probá una en esta
            página: los módulos andan y el resultado queda siempre abajo.
          </p>
          <div className="fila">
            <Boton onClick={() => irA("contar")}>Contar mi caso</Boton>
            <Boton variante="secundario" onClick={() => irA("clientes")}>
              Probar los módulos
            </Boton>
          </div>
        </div>
        <div className="pila">
          {cartas.map((c, i) => {
            const lugar = (i - activa + cartas.length) % cartas.length;
            const alFrente = lugar === 0;
            return (
              <motion.button
                type="button"
                key={c.id}
                data-k={c.id}
                className="carta"
                aria-label={
                  alFrente ? `${c.nombre}: ${c.valor} ${c.leyenda}. Probar ${c.nombre}` : `Ver ${c.nombre}`
                }
                onClick={() => (alFrente ? irA(c.ancla) : setActiva(i))}
                initial={false}
                animate={{ ...POSICIONES[lugar], zIndex: cartas.length - lugar }}
                transition={quieto ? { duration: 0 } : RESORTE}
              >
                <span className="ct">
                  <Icono id={c.id} />
                  {c.nombre}
                </span>
                <span className="cc" aria-hidden={!alFrente}>
                  <b className="num">{c.valor}</b>
                  <span>{c.leyenda}</span>
                  {c.detalle}
                  <span className="ir">
                    Probar {c.nombre}
                    <ArrowRight size={19} />
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
