
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Configuracion de CORS
const allowedOrigins = [
  "http://localhost:5173",
  "https://mi-sitio.com",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Origen no permitido por CORS"));
      }
    },
  }),
);

// Permitir recibir datos JSON
app.use(express.json());

// Ruta principal
app.get("/", async (req, res) =>
  res.json({
    message:
      "Bienvenido al backend de mi motoservicio para conectarse al frontend de la app",
  }),
);

// GET - Consultar categorias
app.get("/api/categorias", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, nombre FROM categorias ORDER BY id",
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Error al consultar categorias",
    });
  }
});

// GET - Consultar clientes
app.get("/api/clientes", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nombre, apellido_paterno, apellido_materno,
        telefono, direccion, correo
        FROM clientes ORDER BY id`,
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Error al consultar clientes",
    });
  }
});

// GET - Consultar pedidos registrados
app.get("/api/pedidos", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          pedidos.id,
          pedidos.cliente_id,
          categorias.nombre AS categoria,
          CONCAT_WS(' ', clientes.nombre, clientes.apellido_paterno, clientes.apellido_materno) AS cliente,
          pedidos.estado_id,
          estados.nombre AS estado,
          estados.color AS estado_color,
          pedidos.repartidor_id,
          CONCAT_WS(' ', repartidores.nombre, repartidores.apellido_paterno, repartidores.apellido_materno) AS repartidos,
          pedidos.precio,
          pedidos.descripcion,
          pedidos.destino_lat,
          pedidos.destino_lng,
          pedidos.creado_en,
          pedidos.duracion_min,
          pedidos.distancia_km,
          pedidos.direccion_origen,
          pedidos.direccion_destino,
          pedidos.origen_lat,
          pedidos.origen_lng,
          pedidos.creado_en
        FROM pedidos
        JOIN clientes ON clientes.id = pedidos.cliente_id
        JOIN categorias ON categorias.id = pedidos.categoria_id
        JOIN estados ON estados.id = pedidos.estado_id
        JOIN repartidores ON repartidores.id = pedidos.repartidor_id
        ORDER BY pedidos.id DESC`,
    );

    setTimeout(() => {
      res.json(result.rows);
    }, 1000);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Error al consultar pedidos",
    });
  }
});

// POST - Guardar un pedido en PostgreSQL
app.post("/api/pedidos", async (req, res) => {
  const {
    cliente_id,
    categoria_id,
    repartidor_id,
    estado_id,
    descripcion,
    direccion_origen,
    origen_lat,
    origen_lng,
    direccion_destino,
    destino_lat,
    destino_lng,
    duracion_min,
    distancia_km,
    precio,
  } = req.body ?? {};

  const clienteId = Number(cliente_id);
  const categoriaId = Number(categoria_id);
  const precioNumero = Number(precio);

  const precioValido =
    precio !== undefined &&
    precio !== null &&
    precio !== "" &&
    Number.isFinite(precioNumero) &&
    precioNumero >= 0;

  // Validar campos obligatorios
  if (
    !Number.isInteger(clienteId) ||
    clienteId <= 0 ||
    !Number.isInteger(categoriaId) ||
    categoriaId <= 0 ||
    typeof direccion_origen !== "string" ||
    !direccion_origen.trim() ||
    typeof direccion_destino !== "string" ||
    !direccion_destino.trim() ||
    !precioValido
  ) {
    return res.status(400).json({
      error:
        "Cliente, categoria, origen, destino y precio valido son obligatorios",
    });
  }

  try {
    // Asignar el primer repartidor registrado
    // si el formulario no envia uno
    let repartidorId = repartidor_id
      ? Number(repartidor_id)
      : null;

    if (!repartidorId) {
      const resultado = await pool.query(
        "SELECT id FROM repartidores ORDER BY id LIMIT 1",
      );

      repartidorId = resultado.rows[0]?.id ?? null;
    }

    if (!repartidorId) {
      return res.status(400).json({
        error: "No hay repartidores registrados",
      });
    }

    // Asignar estado Pendiente
    let estadoPedidoId = estado_id
      ? Number(estado_id)
      : null;

    if (!estadoPedidoId) {
      const resultado = await pool.query(
        "SELECT id FROM estados WHERE nombre = 'Pendiente' LIMIT 1",
      );

      estadoPedidoId = resultado.rows[0]?.id ?? null;
    }

    if (!estadoPedidoId) {
      return res.status(400).json({
        error: "No existe el estado Pendiente",
      });
    }

    // Insertar el pedido en la base de datos
    const result = await pool.query(
      `INSERT INTO pedidos
        (
          cliente_id,
          categoria_id,
          repartidor_id,
          estado_id,
          descripcion,
          direccion_origen,
          origen_lat,
          origen_lng,
          direccion_destino,
          destino_lat,
          destino_lng,
          duracion_min,
          distancia_km,
          precio
        )
        VALUES
        (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12, $13, $14
        )
        RETURNING *`,
      [
        clienteId,
        categoriaId,
        repartidorId,
        estadoPedidoId,
        descripcion || null,
        direccion_origen.trim(),
        origen_lat ?? null,
        origen_lng ?? null,
        direccion_destino.trim(),
        destino_lat ?? null,
        destino_lng ?? null,
        duracion_min ?? null,
        distancia_km ?? null,
        precioNumero,
      ],
    );

    // Confirmar pedido guardado
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Error al crear el pedido",
    });
  }
});

// Iniciar servidor
app.listen(port, () => {
  console.log(
    `Backend disponible en http://localhost:${port}`
  );
});
