import { bd as db } from "../config/conexionBD.js";

export const obtenerPuntos = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(
      "SELECT puntos FROM puntos_juego WHERE id_usuario = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.json({ puntos: 0 });
    }

    res.json(rows[0]); 
  } catch (err) {
    console.error("Error obteniendo puntos:", err);
    res.status(500).json({ msg: "Error obteniendo puntos" });
  }
};


export const sumarPuntos = async (req, res) => {
  const { id } = req.params;
  const { puntos } = req.body;

  try {
    
    const [existe] = await db.query(
      "SELECT * FROM puntos_juego WHERE id_usuario = ?",
      [id]
    );

    if (existe.length === 0) {
      
      await db.query(
        "INSERT INTO puntos_juego (id_usuario, puntos, fechaJuego) VALUES (?, ?, NOW())",
        [id, puntos]
      );

      return res.json({ msg: "Puntos creados para nuevo usuario", puntos });
    }

    await db.query(
      "UPDATE puntos_juego SET puntos = puntos + ?, fechaJuego = NOW() WHERE id_usuario = ?",
      [puntos, id]
    );

    res.json({ msg: "Puntos sumados correctamente" });

  } catch (err) {
    console.error("Error sumando puntos:", err);
    res.status(500).json({ msg: "No se pudieron sumar puntos" });
  }
};


export const restarPuntos = async (req, res) => {
  const { id } = req.params;
  const { puntos } = req.body;

  try {
    const [existe] = await db.query(
      "SELECT * FROM puntos_juego WHERE id_usuario = ?",
      [id]
    );

    if (existe.length === 0) {
      return res.json({ msg: "El usuario no tiene puntos aún" });
    }

    await db.query(
      "UPDATE puntos_juego SET puntos = GREATEST(puntos - ?, 0) WHERE id_usuario = ?",
      [puntos, id]
    );

    res.json({ msg: "Puntos restados correctamente" });

  } catch (err) {
    console.error("Error restando puntos:", err);
    res.status(500).json({ msg: "No se pudieron restar puntos" });
  }
};
