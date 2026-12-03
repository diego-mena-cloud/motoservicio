
import { request } from "./client";

// Referencias del pedido
export type OrderReferences = {
  cliente_id: number;
  categoria_id: number;
  repartidor_id: number;
  estado_id: number;
};

// Datos que el frontend envia al backend
// para registrar un nuevo pedido
export type NewOrder = {
  cliente_id: number;
  categoria_id: number;

  direccion_origen: string;
  direccion_destino: string;

  precio: number;

  descripcion?: string;

  origen_lat?: number;
  origen_lng?: number;

  destino_lat?: number;
  destino_lng?: number;

  repartidor_id?: number;
  estado_id?: number;

  distancia_km?: number;
  duracion_min?: number;
};

// Datos que el backend devuelve al frontend
export type Order = OrderReferences & {
  id: number;

  cliente: string;
  categoria: string;
  repartidor: string;
  estado: string;
  estado_color: string;

  descripcion: string | null;

  direccion_origen: string | null;
  origen_lat: string | null;
  origen_lng: string | null;

  direccion_destino: string;
  destino_lat: string | null;
  destino_lng: string | null;

  distancia_km: string | null;
  duracion_min: string | null;

  precio: string;
  creado_en: string;
};

// GET - Obtener todos los pedidos registrados
export const getOrders = () =>
  request<Order[]>("/api/pedidos");

// POST - Guardar un nuevo pedido en PostgreSQL
export const createOrder = (pedido: NewOrder) =>
  request<{ id: number }>("/api/pedidos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(pedido),
  });
