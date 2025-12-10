import { useEffect, useState } from "react";
import styles from "./Catalogo.module.css";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  rutaImagen: string;
  personalizable: "si" | "no";
  id_categoria: number;
}

export default function Catalogo() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [filtrados, setFiltrados] = useState<Producto[]>([]);
  const [categoria, setCategoria] = useState<number | "todos">("todos");
  const [cargando, setCargando] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    obtenerProductos();
  }, []);

  useEffect(() => {
    if (categoria === "todos") {
      setFiltrados(productos);
    } else {
      setFiltrados(productos.filter((p) => p.id_categoria === categoria));
    }
  }, [categoria, productos]);

  const obtenerProductos = async () => {
    try {
      const res = await fetch("http://localhost:5050/productos");
      const data = await res.json();

      if (Array.isArray(data)) {
        setProductos(data);
        setFiltrados(data);
      }
    } catch (err) {
      console.log("Error obteniendo productos:", err);
    }
    setCargando(false);
  };

  return (
    <>
      <Header />

      <div className={styles.container}>
        <h2 className={styles.titulo}>Catálogo</h2>

        <div className={styles.filtros}>
          <button
            className={categoria === "todos" ? styles.activo : ""}
            onClick={() => setCategoria("todos")}
          >
            Todos
          </button>

          <button
            className={categoria === 2 ? styles.activo : ""}
            onClick={() => setCategoria(2)}
          >
            Bebidas
          </button>

          <button
            className={categoria === 1 ? styles.activo : ""}
            onClick={() => setCategoria(1)}
          >
            Postres
          </button>

          <button
            className={categoria === 3 ? styles.activo : ""}
            onClick={() => setCategoria(3)}
          >
            Helados
          </button>
        </div>

        {cargando ? (
          <p className={styles.cargando}>Cargando productos...</p>
        ) : filtrados.length === 0 ? (
          <p className={styles.vacio}>No hay productos en esta categoría</p>
        ) : (
          <div className={styles.grid}>
            {filtrados.map((p) => (
              <div className={styles.card} key={p.id}>
                <img src={p.rutaImagen} alt={p.nombre} className={styles.img} />

                <h3>{p.nombre}</h3>
                <p>{p.descripcion}</p>
                <span className={styles.precio}>${p.precio}</span>

                <button
                  className={styles.boton}
                  onClick={() => navigate(`/producto/${p.id}`)}
                >
                  {p.personalizable === "si"
                    ? "Personalizar bebida"
                    : "Ver detalles"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}
