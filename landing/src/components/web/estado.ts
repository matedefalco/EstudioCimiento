// Negocio de ejemplo de la página. Todo es inventado: nombres, montos y rutinas.

export type ModuloVivo = "fin" | "cli" | "hab";
export type ModuloId = ModuloVivo | "tar" | "sto" | "doc" | "pre" | "rep";

export interface Trabajo {
  id: number;
  cliente: string;
  detalle: string;
  monto: number;
  /** Índice en ETAPAS */
  etapa: number;
}

export interface Gasto {
  mes: number;
  promedio: number;
}

export interface Habito {
  nombre: string;
  /** Últimos 14 días; el último es hoy */
  dias: boolean[];
}

export interface Estado {
  gastos: Record<string, Gasto>;
  trabajos: Trabajo[];
  habitos: Habito[];
}

export const ETAPAS = ["Presupuesto", "En trabajo", "Por cobrar", "Cobrado"];
export const POR_COBRAR = 2;
export const COBRADO = 3;
const HOY = 13;

const trabajo = (id: number, cliente: string, detalle: string, monto: number, etapa: number): Trabajo => ({
  id,
  cliente,
  detalle,
  monto,
  etapa,
});
const habito = (nombre: string, dias: string): Habito => ({ nombre, dias: [...dias].map((d) => d === "1") });

export const INICIAL: Estado = {
  gastos: {
    Sueldos: { mes: 2100000, promedio: 2050000 },
    Materiales: { mes: 1180000, promedio: 1320000 },
    Alquiler: { mes: 640000, promedio: 640000 },
    Envíos: { mes: 214000, promedio: 180000 },
    Servicios: { mes: 166000, promedio: 171000 },
  },
  trabajos: [
    trabajo(0, "Panadería Sur", "Mostrador", 560000, POR_COBRAR),
    trabajo(1, "Hostel Brisa", "Doce camas", 2900000, 1),
    trabajo(2, "Julia R.", "Mesa de roble", 780000, POR_COBRAR),
    trabajo(3, "Librería Faro", "Biblioteca", 1450000, 0),
    trabajo(4, "Café Almendra", "Barra y banquetas", 2400000, COBRADO),
    trabajo(5, "Estudio Prisma", "Escritorios", 3800000, COBRADO),
  ],
  habitos: [
    habito("Cerrar la caja", "11011111111110"),
    habito("Responder consultas", "11110111011110"),
    habito("Revisar materiales", "10110100100100"),
  ],
};

/** Meses anteriores, en millones. El último mes sale del estado. */
export const MESES = [
  { mes: "Jul", entra: 4.9, sale: 4.1 },
  { mes: "Ago", entra: 5.4, sale: 4.4 },
  { mes: "Sep", entra: 5.1, sale: 4.2 },
  { mes: "Oct", entra: 5.8, sale: 4.5 },
  { mes: "Nov", entra: 5.6, sale: 4.4 },
];

const suma = (n: number[]) => n.reduce((a, b) => a + b, 0);
const total = (e: Estado, etapa: number) =>
  suma(e.trabajos.filter((t) => t.etapa === etapa).map((t) => t.monto));

export interface ResultadoMes {
  entra: number;
  sale: number;
  queda: number;
  cobrar: number;
  hoy: number;
}

export function calcular(e: Estado): ResultadoMes {
  const entra = total(e, COBRADO);
  const sale = suma(Object.values(e.gastos).map((g) => g.mes));
  return {
    entra,
    sale,
    queda: entra - sale,
    cobrar: total(e, POR_COBRAR),
    hoy: e.habitos.filter(hechoHoy).length,
  };
}

export const hechoHoy = (h: Habito) => h.dias[HOY];

export const conEtapa = (e: Estado, id: number, etapa: number): Estado => ({
  ...e,
  trabajos: e.trabajos.map((t) => (t.id === id ? { ...t, etapa } : t)),
});

export const conGasto = (e: Estado, categoria: string, monto: number): Estado => ({
  ...e,
  gastos: {
    ...e.gastos,
    [categoria]: { ...e.gastos[categoria], mes: e.gastos[categoria].mes + monto },
  },
});

export const conHabitoHoy = (e: Estado, indice: number, hecho: boolean): Estado => ({
  ...e,
  habitos: e.habitos.map((h, i) =>
    i === indice ? { ...h, dias: h.dias.map((d, dia) => (dia === HOY ? hecho : d)) } : h,
  ),
});

/** Días seguidos cumplidos. Si hoy todavía falta, cuenta hasta ayer. */
export function racha(dias: boolean[]) {
  let n = 0;
  for (let i = dias[HOY] ? HOY : HOY - 1; i >= 0 && dias[i]; i--) n++;
  return n;
}

export const pesos = (n: number) =>
  `${n < 0 ? "−" : ""}$\u00a0${Math.abs(Math.round(n)).toLocaleString("es-AR")}`;

export interface Modulo {
  id: ModuloId;
  nombre: string;
  /** La necesidad, en palabras de quien tiene el negocio */
  necesidad: string;
  /** Sinónimos para el buscador */
  busqueda: string;
}

const modulo = (id: ModuloId, nombre: string, necesidad: string, busqueda: string): Modulo => ({
  id,
  nombre,
  necesidad,
  busqueda,
});

export const MODULOS: Modulo[] = [
  modulo("fin", "Finanzas", "No sé cuánto me queda a fin de mes", "plata caja gastos ingresos excel"),
  modulo("cli", "Clientes", "Me olvido de quién me debe", "cobrar ventas crm contactos seguimiento"),
  modulo("hab", "Hábitos", "Las rutinas dependen de que yo me acuerde", "rutina tareas diarias constancia"),
  modulo("tar", "Tareas y agenda", "Nadie sabe qué le toca hacer", "equipo proyectos roles calendario"),
  modulo("sto", "Stock y proveedores", "Me entero tarde de que falta material", "inventario deposito compras"),
  modulo("doc", "Carga de facturas", "Paso facturas a mano", "comprobantes documentos contratos"),
  modulo("pre", "Presupuestos", "Tardo días en mandar un presupuesto", "cotizacion propuestas"),
  modulo("rep", "Reportes", "Armo reportes a mano todos los meses", "metricas informes tablero"),
];

export const moduloDe = (id: ModuloId) => MODULOS.find((m) => m.id === id)!;
