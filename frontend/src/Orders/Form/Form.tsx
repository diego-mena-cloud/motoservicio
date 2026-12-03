
import { useState, type FormEvent } from "react";
import { getCustomers } from "../../api/customers";
import { useApi } from "../../Hooks/useApi";
import { getCategories } from "../../api/categories";
import { AddressInput } from "../../components/AddressInput";
import { useUbicaciones } from "../../Hooks/useUbicaciones";
import { createOrder } from "../../api/orders";

function Form() {
  const clientes = useApi(getCustomers, []);
  const categorias = useApi(getCategories, []);

  const [referencia, setReferencia] = useState("");
  const [precio, setPrecio] = useState("");

  const [clienteId, setClienteId] = useState("");
  const [categoriaId, setCategoriaId] = useState("");

  const { origen, destino, solicitarRuta } = useUbicaciones();
  const puedeTrazarRuta = Boolean(origen && destino);

  // Estados para guardar el pedido
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [errorGuardar, setErrorGuardar] = useState("");

  // Guardar pedido en la base de datos
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setMensaje("");
    setErrorGuardar("");

    // Validar cliente y categoria
    if (!clienteId || !categoriaId) {
      setErrorGuardar(
        "Selecciona un cliente y una categoria."
      );
      return;
    }

    // Validar origen y destino
    if (!origen?.ubicacion || !destino?.ubicacion) {
      setErrorGuardar(
        "Selecciona origen y destino desde las sugerencias."
      );
      return;
    }

    // Validar el precio
    const costo = Number(precio);

    if (
      precio.trim() === "" ||
      !Number.isFinite(costo) ||
      costo < 0
    ) {
      setErrorGuardar(
        "Introduce un costo de servicio valido."
      );
      return;
    }

    setGuardando(true);

    try {
      // Datos que se guardaran en PostgreSQL
      const nuevoPedido = {
        cliente_id: Number(clienteId),
        categoria_id: Number(categoriaId),

        descripcion: referencia.trim(),
        precio: costo,

        direccion_origen: origen.direccion,
        origen_lat: origen.ubicacion.latitude,
        origen_lng: origen.ubicacion.longitude,

        direccion_destino: destino.direccion,
        destino_lat: destino.ubicacion.latitude,
        destino_lng: destino.ubicacion.longitude,
      };

      // Enviar el pedido al backend
      const resultado = await createOrder(nuevoPedido);

      console.log("Pedido guardado:", resultado);

      setMensaje(
        `Pedido #${resultado.id} guardado correctamente.`
      );

    } catch (error) {
      console.error("Error al guardar pedido:", error);

      setErrorGuardar(
        error instanceof Error
          ? `No se pudo guardar el pedido: ${error.message}`
          : "Error al guardar el pedido."
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="bg-surface-container-lowest rounded-2xl p-5 border border-border-subtle shadow-sm flex flex-col gap-4">

      <div>
        <h1 className="text-base font-bold text-on-surface">
          Registrar Pedido
        </h1>

        <p className="text-xs text-secondary mt-0.5">
          Ingresa los datos esenciales de la carrera
        </p>
      </div>

      {clientes.error && (
        <div className="text-sm text-red-600 px-1">
          No se pudieron cargar los clientes
        </div>
      )}

      {categorias.error && (
        <div className="text-sm text-red-600 px-1">
          No se pudieron cargar las categorias
        </div>
      )}

      {/* Mensaje cuando el pedido se guarda */}
      {mensaje && (
        <div
          className="text-sm text-green-700 px-1"
          role="status"
        >
          {mensaje}
        </div>
      )}

      {/* Mensaje cuando ocurre un error */}
      {errorGuardar && (
        <div
          className="text-sm text-red-600 px-1"
          role="alert"
        >
          {errorGuardar}
        </div>
      )}

      <form
        className="flex flex-col gap-3.5"
        id="orderForm"
        onSubmit={handleSubmit}
      >

        {/* Nombre del Cliente */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-secondary">
            Nombre del Cliente
          </label>

          <div className="flex gap-2">
            <select
              value={clienteId}
              onChange={(t) => setClienteId(t.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface text-sm text-on-surface focus:outline-none focus:border-primary focus:bg-white trasition-all"
              id="clientName"
              required
            >
              <option value="" disabled>
                Seleccione un cliente
              </option>

              {clientes.data.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} {c.apellido_paterno} {c.apellido_materno}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="shrink-0 h-11 px-3 rounded-xl border border-primary text-primary text-sm font-semibold flex items-center gap-1 hover:bg-primary hover:text-white transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">
                person_add
              </span>
              Nuevo
            </button>
          </div>
        </div>

        {/* Tipo de Producto */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-secondary">
            Tipo de Producto
          </label>

          <select
            value={categoriaId}
            onChange={(t) => setCategoriaId(t.target.value)}
            className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface text-sm text-on-surface focus:outline-none focus:border-primary focus:bg-white trasition-all"
            id="productType"
            required
          >
            <option value="" disabled>
              Seleccione una categoria
            </option>

            {categorias.data.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>

        {/* Direccion Origen */}
        <AddressInput
          label="Dirección de origen"
          id="dirOrigen"
          placeholder="Ej. Calle Reforma #123"
          isOrigin={true}
        />

        {/* Direccion Destino */}
        <AddressInput
          label="Dirección de destino"
          id="dirDestino"
          placeholder="Ej. Av. Calle Maxuxac #123"
          isOrigin={false}
        />

        {/* Referencia */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-secondary">
            Referencia
          </label>

          <input
            className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface text-sm text-on-surface placeholder:text-secondary/50 focus:outline-none focus:border-primary focus:bg-white transition-all"
            id="referencia"
            placeholder="Ej. casa amarilla junto al oxxo"
            required
            type="text"
            value={referencia}
            onChange={(r) => setReferencia(r.target.value)}
          />
        </div>

        {/* Costo del Servicio */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-secondary">
            Costo del Servicio ($)
          </label>

          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-sm font-bold text-secondary">
              $
            </span>

            <input
              className="w-full h-11 pl-8 pr-3.5 rounded-xl border border-border-subtle bg-surface text-sm font-semibold text-on-surface placeholder:text-secondary/50 focus:outline-none focus:border-primary focus:bg-white transition-all"
              id="serviceCost"
              min="0"
              placeholder="0.00"
              required
              step="0.25"
              type="number"
              value={precio}
              onChange={(p) => setPrecio(p.target.value)}
            />
          </div>
        </div>

        {/* Boton Guardar Pedido */}
        <button
          className="mt-1.5 w-full h-12 bg-primary hover:bg-primary-dark text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition-all shadow-sm disabled:opacity-60"
          type="submit"
          disabled={guardando}
        >
          <span className="material-symbols-outlined text-[18px]">
            save
          </span>

          <span>
            {guardando ? "Guardando..." : "Guardar Pedido"}
          </span>
        </button>

        {/* Boton Trazar Ruta */}
        <button
          className="mt-1.5 w-full h-12 bg-primary hover:bg-primary-dark disabled:bg-gray-400 disabled:text-gray-100 disabled:hover:bg-gray-400 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] disabled:active:scale-100 transition-all shadow-sm disabled:shadow-none"
          type="button"
          disabled={!puedeTrazarRuta}
          onClick={solicitarRuta}
        >
          <span className="material-symbols-outlined text-[18px]">
            navigation
          </span>

          <span>Trazar Ruta</span>
        </button>

      </form>
    </section>
  );
}

export default Form;
