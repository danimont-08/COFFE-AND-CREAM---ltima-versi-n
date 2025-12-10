import { bd } from "../config/conexionBD.js";

export const crearPedido = async (req, res) => {
  const { cart, montoTotal, usuarioId } = req.body;

  if (!cart || !Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ message: "Carrito vacío" });
  }

  try {
    await bd.beginTransaction();

    const [pedidoRes] = await bd.query(
      `INSERT INTO pedidos 
        (id_usuario, fechaPedido, montoTotal, estado, tiempo_cancelacion, tiempo_preparacion)
       VALUES (?, NOW(), ?, 'pendiente', 3, 5)`,
      [usuarioId, montoTotal]
    );

    const pedidoId = pedidoRes.insertId;

    for (const item of cart) {
      await bd.query(
        `INSERT INTO detalle_pedido
        (id_pedido, id_producto, cantidad, subtotal, leche, azucar, tamano, precio_unitario, estado)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'en_proceso')`,
        [
          pedidoId,
          item.producto.id,
          item.cantidad,
          +(item.precioUnit * item.cantidad).toFixed(2),
          item.leche,
          item.azucar,
          item.tamano,
          item.precioUnit
        ]
      );
    }

    await bd.commit();

    res.status(201).json({
      id: pedidoId,
      tiempo_cancelacion: 3,
      tiempo_preparacion: 5,
      message: "Pedido creado"
    });

  } catch (err) {
    console.error("Error creando pedido:", err);
    await bd.rollback();
    res.status(500).json({ message: "Error interno al crear el pedido" });
  }
};

export const obtenerPedido = async (req, res) => {
  const { id } = req.params;

  try {
    const [pedidoRows] = await bd.query(
      "SELECT * FROM pedidos WHERE id = ?",
      [id]
    );

    if (pedidoRows.length === 0)
      return res.status(404).json({ message: "Pedido no encontrado" });

    const pedido = pedidoRows[0];

    const creado = new Date(pedido.fechaPedido);
    const ahora = new Date();
    const minutosTranscurridos = Math.floor((ahora - creado) / 60000);

    let tiempoRestante = 0;

    if (pedido.estado === "pendiente") {
      tiempoRestante = Math.max(
        0,
        pedido.tiempo_cancelacion - minutosTranscurridos
      );
    }

    if (pedido.estado === "preparacion") {
      tiempoRestante = pedido.tiempo_preparacion;
    }

    if (pedido.estado === "completado" || pedido.estado === "cancelado") {
      tiempoRestante = 0;
    }

    res.json({
      id: pedido.id,
      estado: pedido.estado,
      tiempoRestante,
      tiempo_cancelacion: pedido.tiempo_cancelacion,
      tiempo_preparacion: pedido.tiempo_preparacion
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error obteniendo pedido" });
  }
};


export const cancelarPedido = async (req, res) => {
  const { id } = req.params;

  try {
    await bd.query(
      "UPDATE pedidos SET estado = 'cancelado' WHERE id = ?",
      [id]
    );

    await bd.query(
      "UPDATE detalle_pedido SET estado = 'cancelado' WHERE id_pedido = ?",
      [id]
    );

    res.json({ id, estado: "cancelado", tiempoRestante: 0 });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error al cancelar" });
  }
};


export const startPreparation = async (req, res) => {
  const { id } = req.params;

  try {
    await bd.query(
      "UPDATE pedidos SET estado = 'preparacion' WHERE id = ? AND estado = 'pendiente'",
      [id]
    );

    const [rows] = await bd.query(
      "SELECT tiempo_preparacion FROM pedidos WHERE id = ?",
      [id]
    );

    res.json({
      id,
      estado: "preparacion",
      tiempoRestante: rows[0].tiempo_preparacion
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "No se pudo iniciar la preparación" });
  }
};


export const confirmarEntrega = async (req, res) => {
  const { id } = req.params;

  try {
    await bd.query(
      "UPDATE pedidos SET estado = 'completado' WHERE id = ?",
      [id]
    );

    await bd.query(
      "UPDATE detalle_pedido SET estado = 'terminado' WHERE id_pedido = ?",
      [id]
    );

    res.json({ id, estado: "completado" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "No se pudo confirmar la entrega" });
  }
};


export const totalComprasUsuario = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await bd.query(
      `SELECT COUNT(*) AS total
       FROM pedidos
       WHERE id_usuario = ? AND estado = 'completado'`,
      [id]
    );

    res.json({ total: rows[0].total });

  } catch (err) {
    console.error("Error obteniendo total de compras:", err);
    res.status(500).json({ message: "No se pudo obtener el total" });
  }
};
