import { Moon, Sun } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Tema = "claro" | "oscuro";
const clave = "marley-conecta-tema";
const esquema = window.matchMedia("(prefers-color-scheme: dark)");
const temaSistema = (): Tema => (esquema.matches ? "oscuro" : "claro");

function leerPreferencia(): Tema | null {
  try {
    const valor = localStorage.getItem(clave);
    return valor === "claro" || valor === "oscuro" ? valor : null;
  } catch {
    return null;
  }
}

function aplicarTema(tema: Tema) {
  document.documentElement.dataset.tema = tema;
  const fondo = getComputedStyle(document.documentElement).getPropertyValue("--canvas").trim();
  if (fondo) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", fondo);
}

const TemaContexto = createContext<{ tema: Tema; alternar: () => void } | null>(null);
const preferenciaInicial = leerPreferencia();
aplicarTema(preferenciaInicial ?? temaSistema());

export function TemaProvider({ children }: { children: ReactNode }) {
  const [preferencia, setPreferencia] = useState(preferenciaInicial);
  const [sistema, setSistema] = useState(temaSistema);
  const tema = preferencia ?? sistema;

  useEffect(() => {
    const actualizar = () => setSistema(temaSistema());
    esquema.addEventListener("change", actualizar);
    return () => esquema.removeEventListener("change", actualizar);
  }, []);

  useEffect(() => aplicarTema(tema), [tema]);

  function alternar() {
    const siguiente = tema === "claro" ? "oscuro" : "claro";
    setPreferencia(siguiente);
    try {
      localStorage.setItem(clave, siguiente);
    } catch {
      // El tema se conserva en esta sesión aunque el navegador bloquee el almacenamiento.
    }
  }

  return <TemaContexto.Provider value={{ tema, alternar }}>{children}</TemaContexto.Provider>;
}

export function BotonTema({ className = "" }: { className?: string }) {
  const contexto = useContext(TemaContexto);
  if (!contexto) throw new Error("TemaProvider no está montado");
  const oscuro = contexto.tema === "oscuro";
  const etiqueta = oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  const Icono = oscuro ? Sun : Moon;
  return (
    <button type="button" className={`icon-button boton-tema ${className}`} aria-label={etiqueta} title={etiqueta} onClick={contexto.alternar}>
      <Icono size={20} aria-hidden="true" />
    </button>
  );
}
