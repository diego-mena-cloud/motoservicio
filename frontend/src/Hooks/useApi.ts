
import { useState, useEffect } from "react";

export function useApi<T>(fn: () => Promise<T>, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    setLoading(true);
    setError("");

    fn()
      .then((resultado) => {
        if (activo) {
          setData(resultado);
        }
      })
      .catch((error: unknown) => {
        if (activo) {
          setError(
            error instanceof Error
              ? error.message
              : "Ocurrio un error al consultar los datos"
          );
        }
      })
      .finally(() => {
        if (activo) {
          setLoading(false);
        }
      });

    return () => {
      activo = false;
    };
  }, [fn]);

  return { data, loading, error };
}
