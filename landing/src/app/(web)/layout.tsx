import type { Metadata } from "next";
import { Archivo, Hanken_Grotesk } from "next/font/google";
import "./web.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

const descripcion =
  "Armamos plataformas a medida para negocios chicos y te dejamos al mando. Probá los módulos de clientes, finanzas y hábitos.";

export const metadata: Metadata = {
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icono.svg", type: "image/svg+xml" },
    ],
    apple: "/icono-180.png",
  },
  title: "Estudio Cimiento · Plataformas a medida para tu negocio",
  description: descripcion,
  openGraph: {
    title: "Estudio Cimiento",
    description: descripcion,
    siteName: "Estudio Cimiento",
    locale: "es_AR",
    type: "website",
  },
};

export default function WebLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${archivo.variable} ${hanken.variable}`}>
      <body>{children}</body>
    </html>
  );
}
