
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { useEffect, useRef, useState } from "react";
import { useUbicaciones } from "../../Hooks/useUbicaciones";

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

if (apiKey) {
  setOptions({
    key: apiKey,
  });
}

function Map() {
  const mapElement = useRef<HTMLDivElement>(null);

  const [displayNameOrigen, setDisplayNameOrigen] = useState<string>("");
  const [displayNameDestino, setDisplayNameDestino] = useState<string>("");

  const [mapa, setMapa] = useState<google.maps.Map | null>(null);

  const marcadorConstructor = useRef<
    typeof google.maps.marker.AdvancedMarkerElement | null
  >(null);

  const marcadorOrigen =
    useRef<google.maps.marker.AdvancedMarkerElement | null>(null);

  const marcadorDestino =
    useRef<google.maps.marker.AdvancedMarkerElement | null>(null);

  const { origen, destino } = useUbicaciones();

  const [isLoading, setISLoading] = useState<boolean>(Boolean(apiKey));
  const [loadError, setLoadError] = useState<string>("");

  // Actualizar los nombres de origen y destino.
  useEffect(() => {
    setDisplayNameOrigen(
      origen?.nombre?.trim() || origen?.direccion?.trim() || ""
    );

    setDisplayNameDestino(
      destino?.nombre?.trim() || destino?.direccion?.trim() || ""
    );
  }, [origen, destino]);

  // Actualizar los marcadores del mapa.
  useEffect(() => {
    const Marcador = marcadorConstructor.current;

    if (!mapa || !Marcador) return;

    const actualizarMarcador = (
      marcadorRef:
        React.MutableRefObject<
          google.maps.marker.AdvancedMarkerElement | null
        >,
      ubicacion:
        | {
            latitude: number;
            longitude: number;
          }
        | null
        | undefined,
      direccion: string,
    ): google.maps.LatLngLiteral | null => {
      if (!ubicacion) {
        if (marcadorRef.current) {
          marcadorRef.current.map = null;
          marcadorRef.current = null;
        }

        return null;
      }

      const position: google.maps.LatLngLiteral = {
        lat: ubicacion.latitude,
        lng: ubicacion.longitude,
      };

      if (marcadorRef.current) {
        marcadorRef.current.position = position;
        marcadorRef.current.title = direccion;
      } else {
        marcadorRef.current = new Marcador({
          map: mapa,
          position,
          title: direccion,
        });
      }

      return position;
    };

    const positionOrigen = actualizarMarcador(
      marcadorOrigen,
      origen?.ubicacion,
      origen?.direccion ?? "",
    );

    const positionDestino = actualizarMarcador(
      marcadorDestino,
      destino?.ubicacion,
      destino?.direccion ?? "",
    );

    if (positionOrigen && positionDestino) {
      const bounds = new google.maps.LatLngBounds();

      bounds.extend(positionOrigen);
      bounds.extend(positionDestino);

      mapa.fitBounds(bounds);
    } else if (positionOrigen) {
      mapa.panTo(positionOrigen);
    } else if (positionDestino) {
      mapa.panTo(positionDestino);
    }
  }, [mapa, origen, destino]);

  // Inicializar Google Maps.
  useEffect(() => {
    if (!apiKey || !mapElement.current) {
      return;
    }

    async function inicializarMapa() {
      try {
        setISLoading(true);

        const currentPosition =
          await new Promise<GeolocationPosition | null>(
            (resolve) => {
              if (!navigator.geolocation) {
                resolve(null);
                return;
              }

              navigator.geolocation.getCurrentPosition(
                resolve,
                () => resolve(null),
                {
                  enableHighAccuracy: true,
                  timeout: 10000,
                },
              );
            },
          );

        const { Map } = await importLibrary("maps");

        const { AdvancedMarkerElement } =
          await importLibrary("marker");

        if (!mapElement.current) {
          return;
        }

        const position = currentPosition
          ? {
              lat: currentPosition.coords.latitude,
              lng: currentPosition.coords.longitude,
            }
          : {
              lat: 18.5141463,
              lng: -88.3059787,
            };

        const map = new Map(mapElement.current, {
          center: position,
          zoom: 14,
          mapId: import.meta.env.VITE_GOOGLE_MAPS_MAP_ID,
          mapTypeControl: true,
          streetViewControl: true,
          fullscreenControl: true,
        });

        marcadorConstructor.current = AdvancedMarkerElement;
        setMapa(map);

        if (currentPosition) {
          const locationDot = document.createElement("div");

          locationDot.className =
            "h-4 w-4 rounded-full border-2 border-white bg-blue-500 shadow-[0_0_0_8px_rgba(59,130,246,0.25)] animate-pulse";

          new AdvancedMarkerElement({
            map,
            position,
            content: locationDot,
            zIndex: 1000,
          });
        }
      } catch (error) {
        console.log("No se pudo cargar Google Maps", error);
        setLoadError("No se pudo cargar el mapa");
      } finally {
        setISLoading(false);
      }
    }

    void inicializarMapa();
  }, []);

  const mapMessage =
    loadError ||
    (!apiKey ? "Configura tu apikey correctamente" : "");

  return (
    <section className="bg-surface-container-lowest rounded-2xl border border-border-subtle overflow-hidden shadow-sm flex flex-col">

      {/* ENCABEZADO */}
      <div className="px-5 py-3 border-b border-border-subtle/80 flex items-center justify-between">

        <h2 className="text-xs font-bold text-on-surface uppercase tracking-wider">
          Ruta Proyectada
        </h2>

        <span className="text-xs font-bold text-secondary bg-surface-container-low px-2.5 py-1 rounded-md">
          3.8 km • 12 min
        </span>

      </div>

      {/* MAPA */}
      <div className="relative w-full h-64 bg-slate-100 overflow-hidden">

        <div
          id="mapa"
          className="absolute inset-0"
          ref={mapElement}
        />

        {(isLoading || mapMessage) && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100">
            {isLoading ? "Cargando Mapa ..." : mapMessage}
          </div>
        )}

      </div>

      {/* ORIGEN Y DESTINO */}
      {/* Ocultar la seccion cuando ambos nombres esten vacios */}

      {(displayNameOrigen || displayNameDestino) && (

        <div className="px-5 py-3 bg-surface-container-low/50 flex flex-wrap items-center justify-between gap-2 text-xs text-secondary border-t border-border-subtle/60">

          {/* MOSTRAR ORIGEN SOLO SI EXISTE */}
          {displayNameOrigen && (

            <div className="flex items-center gap-1.5 min-w-0">

              <span className="w-2 h-2 shrink-0 rounded-full bg-blue-600" />

              <span className="text-on-surface font-medium break-words">
                Origen: {displayNameOrigen}
              </span>

            </div>

          )}

          {/* SEPARADOR SOLO SI EXISTEN AMBOS */}
          {displayNameOrigen && displayNameDestino && (

            <span className="text-slate-300">
              •
            </span>

          )}

          {/* MOSTRAR DESTINO SOLO SI EXISTE */}
          {displayNameDestino && (

            <div className="flex items-center gap-1.5 min-w-0">

              <span className="w-2 h-2 shrink-0 rounded-full bg-primary" />

              <span
                className="text-on-surface font-medium break-words"
                id="mapDestPreview"
              >
                Destino: {displayNameDestino}
              </span>

            </div>

          )}

        </div>

      )}

    </section>
  );
}

export default Map;
