import { bd } from "../config/conexionBD.js";

export const obtenerPedidosBarista = async (req, res) => {
  try {
    const [rows] = await bd.query(`
      SELECT 
        p.id,
        p.estado,
        p.fechaPedido,
        d.cantidad,
        d.tamano,
        d.leche,
        d.azucar,
        pr.nombre AS producto
      FROM pedidos p
      INNER JOIN detalle_pedido d ON d.id_pedido = p.id
      INNER JOIN productos pr ON pr.id = d.id_producto
      ORDER BY 
        CASE 
          WHEN p.estado = 'pendiente' THEN 1
          WHEN p.estado = 'preparacion' THEN 2
          WHEN p.estado = 'completado' THEN 3
          ELSE 4
        END,
        p.fechaPedido ASC
    `);

    const pedidosAgrupados = {};

    rows.forEach((r) => {
      if (!pedidosAgrupados[r.id]) {
        pedidosAgrupados[r.id] = {
          id: r.id,
          estado: r.estado,
          fechaPedido: r.fechaPedido,
          productos: []
        };
      }

      pedidosAgrupados[r.id].productos.push({
        producto: r.producto,
        cantidad: r.cantidad,
        tamano: r.tamano,
        leche: r.leche,
        azucar: r.azucar
      });
    });

    let lista = Object.values(pedidosAgrupados);

    const { baristaId } = req.query;
    if (baristaId) {
      const [d] = await bd.query(
        "SELECT disponible FROM users WHERE id = ?",
        [baristaId]
      );

      if (d?.[0]?.disponible === 0) {
        lista = lista.filter((p) => p.estado !== "pendiente");
      }
    }

    const pendientes = lista.filter((p) => p.estado === "pendiente").slice(0, 5);
    const otros = lista.filter((p) => p.estado !== "pendiente");

    res.json([...pendientes, ...otros]);

  } catch (err) {
    console.error("Error obteniendo pedidos:", err);
    res.status(500).json({ message: "Error interno" });
  }
};

export const actualizarEstadoPedido = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  const estadosValidos = ["pendiente", "preparacion", "completado", "cancelado"];

  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ message: "Estado inválido" });
  }

  try {
    await bd.query(
      "UPDATE pedidos SET estado = ? WHERE id = ?",
      [estado, id]
    );

    res.json({ id, estado });

  } catch (err) {
    console.error("Error actualizando pedido:", err);
    res.status(500).json({ message: "Error interno" });
  }
};

export const actualizarDisponibilidad = async (req, res) => {
  const { baristaId } = req.params;
  const { disponible } = req.body;

  try {
    await bd.query(
      "UPDATE users SET disponible = ? WHERE id = ? AND role = 'barista'",
      [disponible, baristaId]
    );

    res.json({ ok: true, baristaId, disponible });

  } catch (err) {
    console.error("Error cambiando disponibilidad:", err);
    res.status(500).json({ message: "Error interno" });
  }
};

export const obtenerDisponibilidad = async (req, res) => {
  const { baristaId } = req.params;

  try {
    const [rows] = await bd.query(
      "SELECT disponible FROM users WHERE id = ? AND role = 'barista'",
      [baristaId]
    );

    if (rows.length === 0) {
      return res.json({ disponible: 1 });
    }

    res.json(rows[0]);

  } catch (err) {
    console.error("Error consultando disponibilidad:", err);
    res.status(500).json({ message: "Error interno" });
  }
};
