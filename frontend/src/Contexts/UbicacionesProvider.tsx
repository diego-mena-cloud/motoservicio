import { useState, type ReactNode } from "react";
import { UbicacionesContext, type Ubicacion } from "./UbicacionesContext";

export function UbicacionesProvider({ children }: { children: ReactNode }) {
  const [origen, setOrigen] = useState<Ubicacion | null>(null);
  const [destino, setDestino] = useState<Ubicacion | null>(null);

  const guardarUbicacion = (ubicacion: Ubicacion) => {
    if (ubicacion.esOrigen) {
      setOrigen(ubicacion);
    } else {
      setDestino(ubicacion);
    }
  };

  return (
    <UbicacionesContext.Provider value={{ origen, destino, guardarUbicacion }}>
      {children}
    </UbicacionesContext.Provider>
  );
}
