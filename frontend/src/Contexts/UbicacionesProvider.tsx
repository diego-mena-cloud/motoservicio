import { useRef, useState, type ReactNode } from "react";
import {
  UbicacionesContext,
  type SolicitudRuta,
  type Ubicacion,
} from "./UbicacionesContext";

export function UbicacionesProvider({ children }: { children: ReactNode }) {
  const [origen, setOrigen] = useState<Ubicacion | null>(null);
  const [destino, setDestino] = useState<Ubicacion | null>(null);

  const [solicitudRuta, setSolicitudRuta] = useState<SolicitudRuta | null>(
    null,
  );
  const solicitudId = useRef(0);

  const guardarUbicacion = (ubicacion: Ubicacion) => {
    if (ubicacion.esOrigen) {
      setOrigen(ubicacion);
    } else {
      setDestino(ubicacion);
    }
  };

  const solicitarRuta = () => {
    if (!origen?.ubicacion || !destino?.ubicacion) {
      console.error("No se puede solicitar la ruta, faltan ubicaciones");
      return;
    }

    setSolicitudRuta({
      id: solicitudId.current++,
      origen,
      destino,
    });
  };

  return (
    <UbicacionesContext.Provider
      value={{
        origen,
        destino,
        solicitudRuta,
        guardarUbicacion,
        solicitarRuta,
      }}
    >
      {children}
    </UbicacionesContext.Provider>
  );
}