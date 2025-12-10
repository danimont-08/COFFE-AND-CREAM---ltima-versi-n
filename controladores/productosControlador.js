import { bd } from "../config/conexionBD.js";

export const obtenerProductos = async (req, res) => {
  try {
    const [rows] = await bd.query(`
      SELECT 
        id,
        nombre,
        descripcion,
        precio,
        rutaImagen AS rutaImagen,
        personalizable,
        ingredientes,
        id_categoria
      FROM productos
    `);

    res.json(Array.isArray(rows) ? rows : []);
  } catch (err) {
    console.error("Error SQL productos:", err);
    res.status(500).json([]);
  }
};


export const obtenerProductoPorId = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await bd.query(
      `
      SELECT 
        id,
        nombre,
        descripcion,
        precio,
        rutaImagen AS rutaImagen,
        personalizable,
        ingredientes,
        id_categoria
      FROM productos
      WHERE id = ?
      `,
      [id]
    );

    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("❌ Error SQL obtenerProductoPorId:", err);
    res.status(500).json({ message: "Error al obtener el producto" });
  }
};


export const obtenerRecomendados = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await bd.query(
      `
      SELECT 
        pr.id, 
        pr.nombre, 
        pr.descripcion, 
        pr.precio, 
        pr.rutaImagen AS rutaImagen,
        pr.personalizable,
        pr.ingredientes,
        COUNT(dp.id_producto) AS veces
      FROM detalle_pedido dp
      JOIN productos pr ON pr.id = dp.id_producto
      JOIN pedidos pe ON pe.id = dp.id_pedido
      WHERE pe.id_usuario = ?
      GROUP BY pr.id
      ORDER BY veces DESC
      LIMIT 5
      `,
      [id]
    );

    res.json(rows);
  } catch (err) {
    console.error("❌ Error SQL recomendados:", err);
    res.status(500).json([]);
  }
};
