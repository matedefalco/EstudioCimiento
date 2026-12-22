"use client";

import dynamic from "next/dynamic";
import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Field } from "@base-ui/react/field";
import { Tabs } from "@base-ui/react/tabs";
import { toast } from "sonner";
import { useNegocio } from "./contexto";
import { conGasto, pesos } from "./estado";
import { Boton, Lista, RESORTE } from "./piezas";

// Recharts pesa: se baja recién cuando alguien abre la pestaña de meses.
const PorMes = dynamic(() => import("./PorMes"), {
  ssr: false,
  loading: () => <div style={{ height: 250 }} />,
});

const soloNumeros = (texto: string) => texto.replace(/\D/g, "").slice(0, 9);

function comparacion(mes: number, promedio: number) {
  const diferencia = Math.round((mes / promedio - 1) * 100);
  if (diferencia === 0) return "Igual que siempre";
  return diferencia > 0 ? `${diferencia}% más que siempre` : `${-diferencia}% menos que siempre`;
}

export function Finanzas() {
  return (
    <>
      <CargarGasto />
      <Tabs.Root defaultValue="categorias" className="tabs">
        <Tabs.List aria-label="Vista">
          <Tabs.Tab value="categorias">En qué se va</Tabs.Tab>
          <Tabs.Tab value="meses">Últimos 6 meses</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="categorias">
          <PorCategoria />
        </Tabs.Panel>
        <Tabs.Panel value="meses">
          <PorMes />
        </Tabs.Panel>
      </Tabs.Root>
    </>
  );
}

function CargarGasto() {
  const { estado, cambiar } = useNegocio();
  const [categoria, setCategoria] = useState("Materiales");
  const [monto, setMonto] = useState(pesos(45000));
  const [sinMonto, setSinMonto] = useState(false);

  const cargar = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const valor = Number(soloNumeros(monto));
    if (!valor) {
      setSinMonto(true);
      return;
    }
    cambiar(
      (e) => conGasto(e, categoria, valor),
      ev.currentTarget.querySelector("[type=submit]"),
      "queda",
    );
    setMonto("");
    toast(`Gasto de ${pesos(valor)} en ${categoria}`, {
      action: { label: "Deshacer", onClick: () => cambiar((e) => conGasto(e, categoria, -valor)) },
    });
  };

  return (
    <form className="gasto" onSubmit={cargar} noValidate>
      <Field.Root className="campo" invalid={sinMonto}>
        <Field.Label>Gasto</Field.Label>
        <Field.Control
          inputMode="numeric"
          placeholder="$ 45.000"
          value={monto}
          onChange={(ev) => {
            const numeros = soloNumeros(ev.target.value);
            setSinMonto(false);
            setMonto(numeros ? pesos(Number(numeros)) : "");
          }}
        />
      </Field.Root>
      <Lista
        id="categoria"
        etiqueta="Categoría"
        valor={categoria}
        opciones={Object.keys(estado.gastos).map((c) => ({ valor: c, texto: c }))}
        onCambio={setCategoria}
      />
      <Boton type="submit">Cargar gasto</Boton>
      {sinMonto && (
        <p className="error" role="alert">
          Poné un monto mayor a cero.
        </p>
      )}
    </form>
  );
}

function PorCategoria() {
  const { estado } = useNegocio();
  const maximo = Math.max(...Object.values(estado.gastos).flatMap((g) => [g.mes, g.promedio]));

  return (
    <>
      <ul className="barras">
        {Object.entries(estado.gastos).map(([categoria, { mes, promedio }]) => (
          <li key={categoria}>
            <span>{categoria}</span>
            <b className="num">{pesos(mes)}</b>
            <em>{comparacion(mes, promedio)}</em>
            <div className="pista">
              <motion.i initial={false} animate={{ scaleX: mes / maximo }} transition={RESORTE} />
              <u style={{ left: `${(promedio / maximo) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="ley">
        <u />
        Promedio de los últimos 3 meses
      </p>
    </>
  );
}
