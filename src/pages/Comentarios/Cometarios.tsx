import { useState, useEffect } from "react";
import styles from "./Comentarios.module.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function Comentarios() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  usuario.id = Number(usuario.id);

  const [comentarios, setComentarios] = useState<any[]>([]);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [calificacion, setCalificacion] = useState(0);
  const [likesDados, setLikesDados] = useState<number[]>(() =>
    JSON.parse(localStorage.getItem("likesDados") || "[]")
  );

  const [modalVisible, setModalVisible] = useState(false);
  const [comentarioAEliminar, setComentarioAEliminar] = useState<number | null>(null);

  useEffect(() => {
    fetchComentarios();
  }, []);

  const fetchComentarios = async () => {
    try {
      const res = await fetch("http://localhost:5050/comentarios");
      const data = await res.json();
      setComentarios(data);
    } catch (err) {
      console.error(err);
    }
  };

  const enviarComentario = async () => {
    if (!nuevoComentario.trim() || calificacion === 0) {
      return;
    }

    try {
      await fetch("http://localhost:5050/comentarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_usuario: usuario.id,
          comentario: nuevoComentario,
          calificacion
        })
      });

      setNuevoComentario("");
      setCalificacion(0);
      fetchComentarios();
    } catch (err) {
      console.error(err);
    }
  };

  const darLike = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:5050/comentarios/like/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_usuario: usuario.id })
      });

      const data = await res.json();

      let nuevos = [...likesDados];

      if (data.like === true) {
        nuevos.push(id);
      } else {
        nuevos = nuevos.filter((l) => l !== id);
      }

      setLikesDados(nuevos);
      localStorage.setItem("likesDados", JSON.stringify(nuevos));
      fetchComentarios();
    } catch (err) {
      console.error(err);
    }
  };

  const confirmarEliminar = (id: number) => {
    setComentarioAEliminar(id);
    setModalVisible(true);
  };

  const eliminarComentario = async () => {
    if (!comentarioAEliminar) return;

    try {
      await fetch(`http://localhost:5050/comentarios/${comentarioAEliminar}`, {
        method: "DELETE"
      });

      setModalVisible(false);
      setComentarioAEliminar(null);
      fetchComentarios();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <Header />

      <div className={styles.container}>
        <h2 className={styles.titulo}>Comentarios de la comunidad</h2>

        <div className={styles.box}>
          <h3>Dejános tu comentario</h3>

          <div className={styles.estrellas}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className={calificacion >= n ? styles.estrellaActiva : styles.estrella}
                onClick={() => setCalificacion(n)}
              >
                ★
              </span>
            ))}
          </div>

          <textarea
            className={styles.textarea}
            value={nuevoComentario}
            placeholder="¿Qué piensas de Coffee & Cream?"
            onChange={(e) => setNuevoComentario(e.target.value)}
          />

          <button className={styles.btnComentario} onClick={enviarComentario}>
            Publicar comentario
          </button>
        </div>

        <h3 className={styles.subtitulo}>Comentarios</h3>

        {comentarios.map((c) => (
          <div key={c.id} className={styles.comentarioItem}>
            <div className={styles.comentarioHeader}>
              <strong>{c.usuario}</strong>
              <span className={styles.calificacion}>
                {"★".repeat(c.calificacion)}{" "}
                {"☆".repeat(5 - c.calificacion)}
              </span>
            </div>

            <p>{c.comentario}</p>
            <small>{new Date(c.fecha).toLocaleString()}</small>

            <div className={styles.actionRow}>
              <button
                className={`${styles.likeBtn} ${
                  likesDados.includes(c.id) ? styles.liked : ""
                }`}
                onClick={() => darLike(c.id)}
              >
                <span className={styles.likeIcon}></span>
                Útil ({c.likes})
              </button>

              {c.id_usuario === usuario.id && (
                <button
                  className={styles.deleteBtn}
                  onClick={() => confirmarEliminar(c.id)}
                >
                  Eliminar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {modalVisible && (
        <div className={styles.modalFondo}>
          <div className={styles.modal}>
            <h3>Eliminar comentario</h3>
            <p>¿Seguro que quieres eliminarlo?</p>

            <div className={styles.modalAcciones}>
              <button className={styles.btnCancelar} onClick={() => setModalVisible(false)}>
                Cancelar
              </button>

              <button className={styles.btnEliminar} onClick={eliminarComentario}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
