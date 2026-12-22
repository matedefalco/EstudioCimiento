"use client";

import { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { MotionConfig, useReducedMotion } from "motion/react";
import { Toaster } from "sonner";
import { AnimatedBeam } from "./animated-beam";
import { Armar } from "./Armar";
import { Clientes } from "./Clientes";
import { Contar } from "./Contar";
import { NegocioContext, type Destino } from "./contexto";
import { INICIAL, calcular, pesos, type Estado, type ModuloId } from "./estado";
import { Finanzas } from "./Finanzas";
import { Habitos } from "./Habitos";
import { Boton, SeccionModulo } from "./piezas";
import { Portada } from "./Portada";

const DURACION_LINEA = 1;
const TINTA = "#17181c";

const FASES = [
  {
    nombre: "Relevamiento",
    hacemos: "Entendemos cómo trabajás hoy.",
    recibis: "Un mapa de tu operación y qué conviene ordenar primero",
  },
  {
    nombre: "Desarrollo",
    hacemos: "Construimos los módulos que elegiste.",
    recibis: "Tu plataforma andando, con tus datos",
  },
  {
    nombre: "Validación",
    hacemos: "La usás en días reales y ajustamos.",
    recibis: "Los cambios que salieron de usarla",
  },
  {
    nombre: "Traspaso",
    hacemos: "Te enseñamos a sostenerla.",
    recibis: "Un manual y la capacitación de tu equipo",
  },
];

const Plata = ({ valor }: { valor: number }) => (
  <NumberFlow
    value={valor}
    locales="es-AR"
    format={{ style: "currency", currency: "ARS", maximumFractionDigits: 0 }}
    className="num"
  />
);

export function Web() {
  const [estado, setEstado] = useState<Estado>(INICIAL);
  const [tocado, setTocado] = useState(false);
  const [elegidos, setElegidos] = useState<ModuloId[]>(["fin", "cli", "hab"]);
  const [linea, setLinea] = useState<{ id: number; haciaIzquierda: boolean } | null>(null);
  const quieto = useReducedMotion();
  const resultado = calcular(estado);
  const faltan = estado.habitos.length - resultado.hoy;

  const capa = useRef<HTMLDivElement>(null);
  const origenLinea = useRef<HTMLElement | null>(null);
  const destinoLinea = useRef<HTMLElement | null>(null);
  const numeros = useRef<Partial<Record<Destino, HTMLElement | null>>>({});

  const cambiar = (
    cambio: (e: Estado) => Estado,
    origen?: Element | null,
    destino?: Destino | null,
  ) => {
    setEstado(cambio);
    setTocado(true);
    const numero = destino && numeros.current[destino];
    if (!origen || !numero || quieto) return;
    // Se guarda la posición: el botón puede desaparecer con el cambio.
    const lugar = origen.getBoundingClientRect();
    origenLinea.current = { getBoundingClientRect: () => lugar } as HTMLElement;
    destinoLinea.current = numero;
    setLinea((l) => ({
      id: (l?.id ?? 0) + 1,
      haciaIzquierda: lugar.left > numero.getBoundingClientRect().left,
    }));
  };

  useEffect(() => {
    if (!linea) return;
    const espera = setTimeout(() => setLinea(null), DURACION_LINEA * 1000 + 150);
    return () => clearTimeout(espera);
  }, [linea]);

  const irA = (ancla: string) =>
    document.getElementById(ancla)?.scrollIntoView({ behavior: quieto ? "auto" : "smooth" });

  const alternar = (id: ModuloId) =>
    setElegidos((lista) => (lista.includes(id) ? lista.filter((m) => m !== id) : [...lista, id]));

  const reiniciar = () => {
    setEstado(INICIAL);
    setTocado(false);
  };

  return (
    <NegocioContext.Provider value={{ estado, resultado, cambiar }}>
      <MotionConfig reducedMotion="user">
        <nav className="barra">
          <a className="marca" href="#inicio">
            <svg
              width="32"
              height="24"
              viewBox="0 0 62 46"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 42H59" strokeWidth="2.5" />
              <path d="M7 40V27H25V14H43V3H59" strokeWidth="4" />
            </svg>
            estudio cimiento
          </a>
          <div>
            <a href="#clientes">Clientes</a>
            <a href="#finanzas">Finanzas</a>
            <a href="#habitos">Hábitos</a>
            <a href="#armar">Armar la tuya</a>
          </div>
          <Boton onClick={() => irA("contar")}>Contar mi caso</Boton>
        </nav>

        <main>
          <Portada irA={irA} />

          <SeccionModulo
            id="cli"
            ancla="clientes"
            nombre="Clientes"
            titulo="¿Quién me tiene que pagar?"
            texto="Cada trabajo avanza desde el presupuesto hasta el cobro. Marcá uno como cobrado y mirá cómo sube lo que te queda."
            dato={
              resultado.cobrar ? (
                <>
                  <b>{pesos(resultado.cobrar)}</b> esperan que los cobres
                </>
              ) : (
                <b>Ya cobraste todo lo terminado</b>
              )
            }
          >
            <Clientes />
          </SeccionModulo>

          <SeccionModulo
            id="fin"
            ancla="finanzas"
            nombre="Finanzas"
            titulo="¿En qué se me va la plata?"
            texto="Cada gasto se compara con lo que gastás siempre. Cargá uno y el resultado baja en el momento."
            dato={
              <>
                <b>{pesos(resultado.sale)}</b> salieron de los {pesos(resultado.entra)} que entraron
              </>
            }
          >
            <Finanzas />
          </SeccionModulo>

          <SeccionModulo
            id="hab"
            ancla="habitos"
            nombre="Hábitos"
            titulo="¿Se hizo lo de todos los días?"
            texto="Las rutinas que sostienen el negocio, con su constancia a la vista. Tildá las de hoy."
            dato={
              faltan === 0 ? (
                <b>Día completo</b>
              ) : (
                <>
                  <b>{faltan === 1 ? "Falta 1" : `Faltan ${faltan}`}</b> para cerrar el día
                </>
              )
            }
          >
            <Habitos />
          </SeccionModulo>

          <Armar elegidos={elegidos} alternar={alternar} />

          <section className="fases" id="como">
            <div className="w">
              <h2>Qué recibís en cada etapa</h2>
              <ol>
                {FASES.map((f) => (
                  <li key={f.nombre}>
                    <h3>{f.nombre}</h3>
                    <p>{f.hacemos}</p>
                    <p className="q">{f.recibis}</p>
                  </li>
                ))}
              </ol>
              <p className="origen">
                Finanzas, Clientes y Hábitos salen de plataformas que ya construimos. Lo que probaste acá
                usa un negocio y montos inventados.
              </p>
            </div>
          </section>

          <Contar elegidos={elegidos} irA={irA} />
        </main>

        <div className="capa" ref={capa} aria-hidden="true">
          {linea && (
            <AnimatedBeam
              key={linea.id}
              containerRef={capa}
              fromRef={origenLinea}
              toRef={destinoLinea}
              repeat={0}
              duration={DURACION_LINEA}
              reverse={linea.haciaIzquierda}
              pathWidth={5}
              pathColor={TINTA}
              pathOpacity={0.1}
              gradientStartColor={TINTA}
              gradientStopColor={TINTA}
            />
          )}
        </div>

        <aside className="res" aria-label="Resultado del negocio de ejemplo">
          <div className="w">
            <dl>
              <div ref={(el) => void (numeros.current.queda = el)}>
                <dt>Queda este mes</dt>
                <dd>
                  <Plata valor={resultado.queda} />
                </dd>
              </div>
              <div ref={(el) => void (numeros.current.cobrar = el)}>
                <dt>Por cobrar</dt>
                <dd>
                  <Plata valor={resultado.cobrar} />
                </dd>
              </div>
              <div ref={(el) => void (numeros.current.hoy = el)}>
                <dt>Hábitos de hoy</dt>
                <dd className="num">
                  <NumberFlow value={resultado.hoy} /> de {estado.habitos.length}
                </dd>
              </div>
            </dl>
            {tocado && (
              <Boton variante="texto" onClick={reiniciar}>
                Reiniciar
              </Boton>
            )}
          </div>
        </aside>

        <Toaster
          position="bottom-center"
          offset={104}
          mobileOffset={{ bottom: 92 }}
          toastOptions={{ className: "toa" }}
        />
      </MotionConfig>
    </NegocioContext.Provider>
  );
}
