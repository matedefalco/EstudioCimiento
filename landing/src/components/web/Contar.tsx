"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { Field } from "@base-ui/react/field";
import { Check } from "lucide-react";
import { useLeadSubmit } from "@/hooks/useLeadSubmit";
import type { QuoteSubmission } from "@/types";
import { moduloDe, type ModuloId } from "./estado";
import { Boton, Icono, Lista } from "./piezas";

type Equipo = QuoteSubmission["team_size"];

const EQUIPOS: { valor: Equipo; texto: string }[] = [
  { valor: "solo", texto: "Solo yo" },
  { valor: "small", texto: "2 a 5 personas" },
  { valor: "mid", texto: "6 a 15 personas" },
];

const VACIO = { tarea: "", nombre: "", mail: "", whatsapp: "" };
type Campo = keyof typeof VACIO;

function revisar(datos: typeof VACIO) {
  const errores: Partial<Record<Campo, string>> = {};
  if (!datos.nombre.trim()) errores.nombre = "Decinos cómo te llamás.";
  if (!/^\S+@\S+\.\S+$/.test(datos.mail.trim())) errores.mail = "Poné un mail, así te respondemos.";
  return errores;
}

interface ContarProps {
  elegidos: ModuloId[];
  irA: (ancla: string) => void;
}

export function Contar({ elegidos, irA }: ContarProps) {
  const [datos, setDatos] = useState(VACIO);
  const [equipo, setEquipo] = useState<Equipo>("solo");
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const { submit, status } = useLeadSubmit();

  const enviar = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (status === "loading") return;
    const encontrados = revisar(datos);
    setErrores(encontrados);
    const [primero] = Object.keys(encontrados);
    if (primero) {
      ev.currentTarget.querySelector<HTMLElement>(`[name=${primero}]`)?.focus();
      return;
    }
    if (!elegidos.length) return;
    submit({
      name: datos.nombre.trim(),
      email: datos.mail.trim(),
      whatsapp: datos.whatsapp.trim() || undefined,
      message: datos.tarea.trim() || undefined,
      modules: elegidos.map((id) => moduloDe(id).nombre),
      team_size: equipo,
      origin: "web",
    });
  };

  const campo = (
    nombre: Campo,
    etiqueta: string,
    extra: { placeholder?: string; autoComplete?: string; type?: string; render?: ReactElement } = {},
  ) => (
    <Field.Root className="campo" invalid={!!errores[nombre]}>
      <Field.Label>{etiqueta}</Field.Label>
      <Field.Control
        name={nombre}
        value={datos[nombre]}
        onChange={(ev) => {
          setDatos({ ...datos, [nombre]: ev.target.value });
          setErrores({ ...errores, [nombre]: undefined });
        }}
        {...extra}
      />
      {errores[nombre] && (
        <p className="error" role="alert">
          {errores[nombre]}
        </p>
      )}
    </Field.Root>
  );

  return (
    <section className="contar" id="contar">
      <div className="w con-g">
        <div>
          <h2>Contanos qué hacés a mano</h2>
          <p>Vemos si conviene armarte algo y por dónde empezar.</p>
          <div className="chips">
            {elegidos.map((id) => (
              <span key={id} data-l={id}>
                <Icono id={id} size={18} />
                {moduloDe(id).nombre}
              </span>
            ))}
          </div>
          <Boton variante="texto" onClick={() => irA("armar")}>
            {elegidos.length ? "Cambiar los módulos" : "Elegir módulos"}
          </Boton>
        </div>
        {status === "success" ? (
          <div className="listo" role="status">
            <Check size={36} />
            <h3>Listo, {datos.nombre.trim().split(" ")[0]}</h3>
            <p>Recibimos tu caso. Te respondemos a {datos.mail.trim()}.</p>
          </div>
        ) : (
          <form onSubmit={enviar} noValidate>
            {campo("tarea", "Qué te hace perder más tiempo (opcional)", {
              placeholder: "Paso las ventas a una planilla todas las noches",
              render: <textarea rows={3} />,
            })}
            <div className="dos">
              {campo("nombre", "Tu nombre", { autoComplete: "name" })}
              <Lista
                id="equipo"
                etiqueta="Cuántos son"
                valor={equipo}
                opciones={EQUIPOS}
                onCambio={(v) => setEquipo(v as Equipo)}
              />
              {campo("mail", "Mail", { autoComplete: "email", type: "email" })}
              {campo("whatsapp", "WhatsApp (opcional)", { autoComplete: "tel", type: "tel" })}
            </div>
            <Boton type="submit" disabled={!elegidos.length}>
              {status === "loading" ? "Enviando" : "Contar mi caso"}
            </Boton>
            {!elegidos.length && <p>Elegí al menos un módulo para enviarlo.</p>}
            {status === "error" && (
              <p className="error" role="alert">
                No pudimos enviarlo. Tus datos siguen acá: probá de nuevo en un rato.
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
