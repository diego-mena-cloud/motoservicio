
import { createContext } from "react";

export type Ubicacion = {
  nombre: string | null | undefined;
  direccion: string;
  ubicacion: {
    latitude: number;
    longitude: number;
  } | null;
  esOrigen: boolean;
};

type Ubicaciones = {
  origen: Ubicacion | null;
  destino: Ubicacion | null;
  guardarUbicacion: (ubicacion: Ubicacion) => void;
  limpiarUbicacion: (esOrigen: boolean) => void;
};

export const UbicacionesContext =
  createContext<Ubicaciones | null>(null);
