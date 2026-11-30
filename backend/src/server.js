import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";
dotenv.config();
const app = express();
const port = process.env.PORT || 3001;

const allowedOrigins = ["http://localhost:5173", "https://mi-sitio.com"];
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

app.use(express.json());
//get .- consultar y devolver datos
//post.- crear un nuevo registro
//patch.- actualizar un registro existente
//delete.- eliminar un registro existente
app.get("/", async (req, res) =>
  res.json({
    message:
      "Bienvenido al backend de mi motoservicio para conectarse al frontend de la app",
  }),
);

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
  } = req.body;

  // console.log("Datos recibidos:", req.body); // Agrega este log para depuración
  if (
    !cliente_id ||
    !categoria_id ||
    !repartidor_id ||
    !direccion_destino ||
    !precio === undefined
  ) {
    return res.status(400).json({
      error:
        "Los campos cliente, categoria, repartidor, direccion de destino y precio son obligatorios",
    });
  }

  try {
    let pedidioEstadoId = estado_id;
    if (!pedidioEstadoId) {
      const estado = await pool.query(
        "SELECT id FROM estados WHERE nombre = 'Pendiente' LIMIT 1",
      );
      pedidioEstadoId = estado.rows[0].id;
    }
    if (!pedidioEstadoId) {
      return res
        .status(400)
        .json({ error: "No se pudo determinar el estado del pedido" });
    }

    const result = await pool.query(
      `INSERT INTO pedidos 
        (cliente_id, categoria_id, repartidor_id, estado_id, descripcion, direccion_origen, origen_lat, origen_lng, direccion_destino, destino_lat, destino_lng, duracion_min, distancia_km, precio)
      VALUES 
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *`,
      [
        cliente_id,
        categoria_id,
        repartidor_id,
        pedidioEstadoId,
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
      ],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Error al crear el pedido",
    });
  }
});


const ID_MAXIMO = 2147483647;

const camposPedido = {
  cliente_id: { tipo: "entero", min: 1, max: ID_MAXIMO },
  categoria_id: { tipo: "entero", min: 1, max: ID_MAXIMO },
  repartidor_id: { tipo: "entero", min: 1, max: ID_MAXIMO },
  estado_id: { tipo: "entero", min: 1, max: ID_MAXIMO },
  precio: { tipo: "decimal", min: 0, max: 99999999.99, decimales: 2 },
  descripcion: { tipo: "texto", nullable: true, permitirVacio: true },
  destino_lat: { tipo: "decimal", nullable: true, min: -90, max: 90 },
  destino_lng: { tipo: "decimal", nullable: true, min: -180, max: 180 },
  duracion_min: { tipo: "entero", nullable: true, min: 0, max: ID_MAXIMO },
  distancia_km: { tipo: "decimal", nullable: true, min: 0, max: 99999999.99, decimales: 2 },
  direccion_origen: { tipo: "texto", nullable: true, permitirVacio: true },
  direccion_destino: { tipo: "texto", nullable: true, permitirVacio: true },
  origen_lat: { tipo: "decimal", nullable: true, min: -90, max: 90 },
  origen_lng: { tipo: "decimal", nullable: true, min: -180, max: 180 },
};

const camposCliente = {
  nombre: { tipo: "texto", obligatorio: true, maxLength: 100 },
  apellido_paterno: { tipo: "texto", obligatorio: true, maxLength: 100 },
  apellido_materno: { tipo: "texto", nullable: true, permitirVacio: true, maxLength: 100 },
  telefono: { tipo: "texto", nullable: true, permitirVacio: true, maxLength: 20 },
  direccion: { tipo: "texto", nullable: true, permitirVacio: true },
  correo: { tipo: "texto", nullable: true, maxLength: 254, correo: true },
};

const camposCategoria = {
  nombre: { tipo: "texto", obligatorio: true, maxLength: 100 },
};

function validarId(idRecibido) {
  if (!/^\d+$/.test(String(idRecibido))) {
    return null;
  }

  const id = Number(idRecibido);

  if (!Number.isSafeInteger(id) || id <= 0 || id > ID_MAXIMO) {
    return null;
  }

  return id;
}

function validarValor(campo, valor, regla) {
  if (valor === null) {
    if (regla.nullable) {
      return { valido: true, valor: null };
    }

    return {
      valido: false,
      error: `El campo ${campo} no puede ser null`
    };
  }

  if (regla.tipo === "texto") {
    if (typeof valor !== "string") {
      return {
        valido: false,
        error: `El campo ${campo} debe ser texto`
      };
    }

    const texto = valor.trim();

    if (texto.length === 0 && !regla.permitirVacio) {
      return {
        valido: false,
        error: `El campo ${campo} no puede estar vacio`
      };
    }

    if (regla.maxLength && texto.length > regla.maxLength) {
      return {
        valido: false,
        error: `El campo ${campo} supera el limite de caracteres`
      };
    }

    if (
      regla.correo &&
      texto.length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)
    ) {
      return {
        valido: false,
        error: "El correo no tiene un formato valido"
      };
    }

    return { valido: true, valor: texto };
  }

  let numero;

  if (typeof valor === "number") {
    numero = valor;
  } else if (
    typeof valor === "string" &&
    /^-?\d+(\.\d+)?$/.test(valor.trim())
  ) {
    numero = Number(valor);
  } else {
    return {
      valido: false,
      error: `El campo ${campo} debe ser numerico`
    };
  }

  if (!Number.isFinite(numero)) {
    return {
      valido: false,
      error: `El campo ${campo} debe ser un numero valido`
    };
  }

  if (regla.tipo === "entero" && !Number.isInteger(numero)) {
    return {
      valido: false,
      error: `El campo ${campo} debe ser entero`
    };
  }

  if (regla.decimales !== undefined) {
    const representacion = String(valor).trim();
    const decimales = representacion.includes(".")
      ? representacion.split(".")[1].length
      : 0;

    if (decimales > regla.decimales) {
      return {
        valido: false,
        error: `El campo ${campo} permite maximo ${regla.decimales} decimales`
      };
    }
  }

  if (regla.min !== undefined && numero < regla.min) {
    return {
      valido: false,
      error: `El campo ${campo} no puede ser menor que ${regla.min}`
    };
  }

  if (regla.max !== undefined && numero > regla.max) {
    return {
      valido: false,
      error: `El campo ${campo} no puede ser mayor que ${regla.max}`
    };
  }

  return { valido: true, valor: numero };
}

function responderErrorBD(res, error, mensaje) {
  if (error.code === "23505") {
    return res.status(409).json({
      error: "Ya existe un registro con esos datos"
    });
  }

  if (
    ["23503", "23514", "23502", "22P02", "22001", "22003"].includes(error.code)
  ) {
    return res.status(400).json({
      error: "Los valores enviados no son validos para este registro"
    });
  }

  console.error(error);

  return res.status(500).json({
    error: mensaje
  });
}

async function actualizarRegistro(req, res, tabla, reglas, mensaje) {
  const id = validarId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: "El id debe ser un entero entre 1 y 2147483647"
    });
  }

  const datos = req.body;

  if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
    return res.status(400).json({
      error: "El body debe ser un objeto JSON"
    });
  }

  const camposPermitidos = Object.keys(reglas);
  const camposRecibidos = Object.keys(datos);

  const camposNoPermitidos = camposRecibidos.filter(
    (campo) => !camposPermitidos.includes(campo)
  );

  if (camposNoPermitidos.length > 0) {
    return res.status(400).json({
      error: `Campos no permitidos: ${camposNoPermitidos.join(", ")}`
    });
  }

  let camposActualizar = camposRecibidos;

  if (req.method === "PUT") {
    const camposFaltantes = camposPermitidos.filter(
      (campo) => !Object.prototype.hasOwnProperty.call(datos, campo)
    );

    if (camposFaltantes.length > 0) {
      return res.status(400).json({
        error: `Para PUT debes enviar todos los campos: ${camposFaltantes.join(", ")}`
      });
    }

    camposActualizar = camposPermitidos;
  }

  if (camposActualizar.length === 0) {
    return res.status(400).json({
      error: "Debes enviar por lo menos un campo para actualizar"
    });
  }

  const valores = [];

  for (const campo of camposActualizar) {
    const resultado = validarValor(campo, datos[campo], reglas[campo]);

    if (!resultado.valido) {
      return res.status(400).json({
        error: resultado.error
      });
    }

    valores.push(resultado.valor);
  }

  const instrucciones = camposActualizar
    .map((campo, indice) => `${campo} = $${indice + 1}`)
    .join(", ");

  try {
    const result = await pool.query(
      `UPDATE ${tabla} SET ${instrucciones} WHERE id = $${valores.length + 1} RETURNING *`,
      [...valores, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "No se encontro el registro"
      });
    }

    return res.json(result.rows[0]);

  } catch (error) {
    return responderErrorBD(res, error, mensaje);
  }
}

app.patch("/api/pedidos/:id/cancelar", async (req, res) => {
  const id = validarId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: "El id debe ser un entero entre 1 y 2147483647"
    });
  }

  try {
    const pedido = await pool.query(
      "SELECT id FROM pedidos WHERE id = $1",
      [id]
    );

    if (pedido.rows.length === 0) {
      return res.status(404).json({
        error: "No se encontro el pedido"
      });
    }

    const estado = await pool.query(
      `INSERT INTO estados (nombre, descripcion, color)
       VALUES ('Cancelado', 'Pedido cancelado', '#EF4444')
       ON CONFLICT (nombre) DO UPDATE
       SET descripcion = EXCLUDED.descripcion,
           color = EXCLUDED.color
       RETURNING id`
    );

    const result = await pool.query(
      "UPDATE pedidos SET estado_id = $1 WHERE id = $2 RETURNING *",
      [estado.rows[0].id, id]
    );

    return res.json(result.rows[0]);

  } catch (error) {
    return responderErrorBD(
      res,
      error,
      "Error al cancelar el pedido"
    );
  }
});

app.patch("/api/pedidos/:id", (req, res) =>
  actualizarRegistro(req, res, "pedidos", camposPedido, "Error al modificar el pedido")
);

app.put("/api/pedidos/:id", (req, res) =>
  actualizarRegistro(req, res, "pedidos", camposPedido, "Error al reemplazar el pedido")
);

app.patch("/api/clientes/:id", (req, res) =>
  actualizarRegistro(req, res, "clientes", camposCliente, "Error al modificar el cliente")
);

app.put("/api/clientes/:id", (req, res) =>
  actualizarRegistro(req, res, "clientes", camposCliente, "Error al reemplazar el cliente")
);

app.patch("/api/categorias/:id", (req, res) =>
  actualizarRegistro(req, res, "categorias", camposCategoria, "Error al modificar la categoria")
);

app.put("/api/categorias/:id", (req, res) =>
  actualizarRegistro(req, res, "categorias", camposCategoria, "Error al reemplazar la categoria")
);

app.listen(port, () => {
  console.log(`Backend disponible en http://localhost:${port}`);
});
