"use client";

import { useEffect, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Button } from "@base-ui/react/button";
import { Select } from "@base-ui/react/select";
import {
  CalendarCheck,
  Calculator,
  ChartColumn,
  Check,
  ChevronDown,
  FileText,
  ListTodo,
  Package,
  Users,
  Wallet,
} from "lucide-react";
import type { ModuloId, ModuloVivo } from "./estado";

export const RESORTE = { type: "spring", stiffness: 210, damping: 30 } as const;

const ICONOS = {
  fin: Wallet,
  cli: Users,
  hab: CalendarCheck,
  tar: ListTodo,
  sto: Package,
  doc: FileText,
  pre: Calculator,
  rep: ChartColumn,
};

export function Icono({ id, size = 20 }: { id: ModuloId; size?: number }) {
  const Dibujo = ICONOS[id];
  return <Dibujo size={size} strokeWidth={1.75} aria-hidden="true" />;
}

type BotonProps = Omit<ComponentProps<typeof Button>, "className"> & {
  variante?: "primario" | "secundario" | "texto";
};
const CLASES = { primario: "bt p", secundario: "bt s", texto: "bt t" };

export function Boton({ variante = "primario", ...props }: BotonProps) {
  return <Button className={CLASES[variante]} {...props} />;
}

interface ListaProps {
  id: string;
  etiqueta: string;
  valor: string | null;
  opciones: { valor: string; texto: string }[];
  placeholder?: string;
  onCambio: (valor: string) => void;
}

export function Lista({ id, etiqueta, valor, opciones, placeholder, onCambio }: ListaProps) {
  return (
    <div className="campo">
      <span id={id}>{etiqueta}</span>
      <Select.Root
        value={valor}
        onValueChange={(v) => v && onCambio(v)}
        items={opciones.map((o) => ({ value: o.valor, label: o.texto }))}
      >
        <Select.Trigger className="sel" aria-labelledby={id}>
          <Select.Value placeholder={placeholder} />
          <Select.Icon>
            <ChevronDown size={17} />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner sideOffset={6} style={{ zIndex: 60 }}>
            <Select.Popup className="pop">
              {opciones.map((o) => (
                <Select.Item key={o.valor} value={o.valor} className="op">
                  <Select.ItemText>{o.texto}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={16} />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}

function usePantallaChica() {
  const [chica, setChica] = useState(false);
  useEffect(() => {
    const consulta = window.matchMedia("(max-width: 980px)");
    const actualizar = () => setChica(consulta.matches);
    actualizar();
    consulta.addEventListener("change", actualizar);
    return () => consulta.removeEventListener("change", actualizar);
  }, []);
  return chica;
}

/** Lámina que se endereza al entrar en pantalla. */
function Lamina({ id, nombre, children }: { id: ModuloVivo; nombre: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const quieto = useReducedMotion();
  const chica = usePantallaChica();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", chica ? "start 0.72" : "start 0.35"],
  });
  const giro = quieto ? 0 : chica ? 4 : 7;
  const corrimiento = quieto || chica ? 0 : 60;
  const rotate = useTransform(scrollYProgress, (p) => giro * (1 - p));
  const x = useTransform(scrollYProgress, (p) => corrimiento * (1 - p));

  return (
    <motion.div ref={ref} className="lamina" data-k={id} style={{ rotate, x }}>
      <h3>
        <Icono id={id} />
        {nombre}
        <small>Taller Nogal, negocio inventado</small>
      </h3>
      <div className="cuerpo">{children}</div>
    </motion.div>
  );
}

/** Trazo que une un módulo con el siguiente y se dibuja con el scroll. */
function Hilo() {
  const ref = useRef<SVGSVGElement>(null);
  const quieto = useReducedMotion();
  const { scrollYProgress } = useScroll({
    // useScroll mide cualquier elemento, pero su tipo solo admite HTMLElement.
    target: ref as unknown as RefObject<HTMLElement>,
    offset: ["start 0.95", "end 0.6"],
  });
  const pathLength = useTransform(scrollYProgress, (p) => (quieto ? 1 : p));

  return (
    <svg ref={ref} className="hilo" viewBox="0 0 120 260" aria-hidden="true" fill="none">
      <motion.path
        d="M60 0C60 70 18 78 34 130S92 190 60 260"
        stroke="var(--fg)"
        strokeWidth="3"
        strokeLinecap="round"
        style={{ pathLength }}
      />
    </svg>
  );
}

interface SeccionProps {
  id: ModuloVivo;
  ancla: string;
  nombre: string;
  titulo: string;
  texto: string;
  dato: ReactNode;
  children: ReactNode;
}

export function SeccionModulo({ id, ancla, nombre, titulo, texto, dato, children }: SeccionProps) {
  return (
    <section className="modulo" id={ancla} data-m={id}>
      <Hilo />
      <div className="w mod-g">
        <div className="dice">
          <h2>{titulo}</h2>
          <p>{texto}</p>
          <p className="dato">{dato}</p>
        </div>
        <Lamina id={id} nombre={nombre}>
          {children}
        </Lamina>
      </div>
    </section>
  );
}
