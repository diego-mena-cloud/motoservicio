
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

  // Eliminar la ubicacion cuando se borre o cambie su direccion
  const limpiarUbicacion = (esOrigen: boolean) => {
    if (esOrigen) {
      setOrigen(null);
    } else {
      setDestino(null);
    }
  };

  return (
    <UbicacionesContext.Provider
      value={{ origen, destino, guardarUbicacion, limpiarUbicacion }}
    >
      {children}
    </UbicacionesContext.Provider>
  );
}
