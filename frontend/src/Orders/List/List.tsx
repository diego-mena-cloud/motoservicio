
import { useState } from "react";
import { useApi } from "../../Hooks/useApi";
import { getOrders } from "../../api/orders";
import Loading from "../../components/Loading";

function List() {
  const { data: orders, loading, error } = useApi(getOrders, []);

  const listEstatus: string[] = [...new Set(orders.map((x) => x.estado))];

  const [estatus, setEstatus] = useState("");

  const filteredOrders = estatus
    ? orders.filter((order) => order.estado == estatus)
    : orders;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-bold text-on-surface">
          Pedidos Registrados
        </h2>

        <select
          value={estatus}
          onChange={(t) => setEstatus(t.target.value)}
          className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-surface text-sm text-on-surface focus:outline-none focus:border-primary focus:bg-white transition-all"
          id="productType"
        >
          <option value="">Todos</option>

          {listEstatus.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <p className="text-sm text-red-600 px-1">
          No se pudieron cargar los pedidos
        </p>
      ) : (
        <div className="flex flex-col gap-2.5" id="orderList">
          {filteredOrders.map((item) => (
            <article
              className="bg-surface-container-lowest rounded-xl p-4 border border-border-subtle shadow-sm flex flex-col gap-2"
              key={item.id}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-on-surface">
                  {item.cliente}
                </span>

                <span className="text-sm font-bold text-primary">
                  ${item.precio}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-secondary">
                <span className="px-2 py-0.5 rounded bg-surface-container-low text-on-surface font-medium">
                  {item.categoria}
                </span>

                <span className="truncate">
                  {item.direccion_destino} #420
                </span>
              </div>

              {item.descripcion}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default List;
