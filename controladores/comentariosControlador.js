import { bd as db } from "../config/conexionBD.js";

export const crearComentario = async (req, res) => {
  try {
    const { id_usuario, comentario, calificacion } = req.body;

    const sql = `
      INSERT INTO comentarios (id_usuario, comentario, calificacion)
      VALUES (?, ?, ?)
    `;

    await db.query(sql, [id_usuario, comentario, calificacion]);

    res.json({ mensaje: "Comentario guardado correctamente" });
  } catch (error) {
    console.error("Error creando comentario:", error);
    res.status(500).json({ error: "Error guardando comentario", detalle: error });
  }
};

export const obtenerComentariosGenerales = async (req, res) => {
  try {
    const sql = `
      SELECT c.*, u.fullName AS usuario
      FROM comentarios c
      JOIN users u ON c.id_usuario = u.id
      ORDER BY fecha DESC
    `;

    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error("Error obteniendo comentarios:", error);
    res.status(500).json({ error: "Error obteniendo comentarios" });
  }
};

export const eliminarComentario = async (req, res) => {
  try {
    const { id } = req.params;

    const sql = "DELETE FROM comentarios WHERE id = ?";
    await db.query(sql, [id]);

    res.json({ mensaje: "Comentario eliminado" });
  } catch (error) {
    console.error("Error eliminando comentario:", error);
    res.status(500).json({ error: "Error eliminando comentario" });
  }
};

export const darLike = async (req, res) => {
  try {
    const { id } = req.params; // id del comentario
    const { id_usuario } = req.body; // usuario que da like

    console.log("→ POST /comentarios/like/:id recibida", { idParam: id, body: req.body });

    if (!id_usuario) {
      console.log("Falta id_usuario en body");
      return res.status(400).json({ error: "Falta id_usuario" });
    }

    const [checkComment] = await db.query("SELECT id, likes FROM comentarios WHERE id = ?", [id]);
    console.log("checkComment:", checkComment);
    if (!checkComment || checkComment.length === 0) {
      return res.status(404).json({ error: "Comentario no encontrado" });
    }

    const [likeExistente] = await db.query(
      "SELECT * FROM comentarios_likes WHERE id_usuario = ? AND id_comentario = ?",
      [id_usuario, id]
    );
    console.log("likeExistente rows:", likeExistente.length);

    if (likeExistente.length > 0) {

      const [del] = await db.query(
        "DELETE FROM comentarios_likes WHERE id_usuario = ? AND id_comentario = ?",
        [id_usuario, id]
      );
      console.log("DELETE result:", del);

      const [upd] = await db.query(
        "UPDATE comentarios SET likes = GREATEST(likes - 1, 0) WHERE id = ?",
        [id]
      );
      console.log("UPDATE remove like result:", upd);

      const [after] = await db.query("SELECT likes FROM comentarios WHERE id = ?", [id]);

      return res.json({
        mensaje: "Like removido",
        like: false,
        likes: after[0].likes
      });
    }

    const [ins] = await db.query(
      "INSERT INTO comentarios_likes (id_usuario, id_comentario) VALUES (?, ?)",
      [id_usuario, id]
    );
    console.log("INSERT like result:", ins);

    const [upd2] = await db.query(
      "UPDATE comentarios SET likes = likes + 1 WHERE id = ?",
      [id]
    );
    console.log("UPDATE add like result:", upd2);

    const [after2] = await db.query("SELECT likes FROM comentarios WHERE id = ?", [id]);

    res.json({
      mensaje: "Like agregado",
      like: true,
      likes: after2[0].likes
    });

  } catch (error) {
    console.error("Error en like/dislike:", error);
    res.status(500).json({ error: "Error al procesar like/dislike", detalle: error.message });
  }
};
