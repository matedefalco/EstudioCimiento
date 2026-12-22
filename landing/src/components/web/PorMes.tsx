"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useNegocio } from "./contexto";
import { MESES, pesos } from "./estado";

const EJE = { fill: "var(--fg2)", fontSize: 14 };

export default function PorMes() {
  const { resultado } = useNegocio();
  const enMillones = (n: number) => Number((n / 1e6).toFixed(2));
  const datos = [
    ...MESES,
    { mes: "Dic", entra: enMillones(resultado.entra), sale: enMillones(resultado.sale) },
  ];

  return (
    <>
      <div
        role="img"
        aria-label={`Ingresos y gastos de julio a diciembre. Diciembre: entran ${pesos(resultado.entra)} y salen ${pesos(resultado.sale)}.`}
        style={{ height: 250 }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} barGap={3} margin={{ left: 0, right: 4, top: 10 }}>
            <CartesianGrid vertical={false} stroke="var(--linea)" />
            <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={EJE} />
            <YAxis
              width={42}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `${v} M`}
              tick={EJE}
            />
            <Tooltip
              cursor={{ fill: "var(--linea)" }}
              contentStyle={{ border: "2px solid var(--fg)", borderRadius: 12 }}
              formatter={(valor, serie) => [pesos(Number(valor) * 1e6), serie === "entra" ? "Entra" : "Sale"]}
            />
            <Bar dataKey="entra" fill="var(--fin)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="sale" fill="var(--cli)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="ley">
        <i style={{ background: "var(--fin)" }} />
        Entra
        <i style={{ background: "var(--cli)" }} />
        Sale
      </p>
    </>
  );
}
