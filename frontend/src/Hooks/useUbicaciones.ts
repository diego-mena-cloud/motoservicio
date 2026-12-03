import { useContext } from "react";
import { UbicacionesContext } from "../Contexts/UbicacionesContext";

export function useUbicaciones(){
    const context = useContext(UbicacionesContext)
    if(!context){
        throw new Error("useUbicaciones debe usarse dentro de UbicacionesProvider")
    }
    return context;
}