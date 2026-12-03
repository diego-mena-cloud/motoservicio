import { createContext } from "react";

export type Ubicacion = {
    nombre:string | null | undefined;
    direccion:string;
    ubicacion: {
        latitude:number;
        longitude:number;
    } | null;
    esOrigen:boolean;
}

export type SolicitudRuta = {
    id: number;
    origen: Ubicacion;
    destino: Ubicacion;
}

type Ubicaciones = {
    origen :Ubicacion | null;
    destino: Ubicacion | null;
    solicitudRuta:SolicitudRuta | null;
    guardarUbicacion: (ubicacion: Ubicacion)=> void
    solicitarRuta: ()=> void

}

export const UbicacionesContext = createContext<Ubicaciones | null>(null);