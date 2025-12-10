import styles from "./Header.module.css";
import { useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <h1 className={styles.logo}>Coffee & Cream</h1>

        <nav className={styles.nav}>
          <a onClick={() => navigate("/inicio")}>Inicio</a>
          <a onClick={() => navigate("/catalogo")}>Catálogo</a>
          <a onClick={() => navigate("/juegos")}>Juegos</a>
          <a onClick={() => navigate("/carrito")}>Carrito</a>
          <a onClick={() => navigate("/comentarios")}>Comentarios</a>
          
        </nav>

        <button
          className={styles.logout}
          onClick={() => {
            localStorage.removeItem("usuario");
            navigate("/");
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}
