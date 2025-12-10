import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styles from "./ProductoDetalle.module.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  rutaImagen: string;
  personalizable: "si" | "no";
  ingredientes?: string;
}

export default function ProductoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [producto, setProducto] = useState<Producto | null>(null);
  const [cantidad, setCantidad] = useState(1);

  const [leche, setLeche] = useState("Entera");
  const [azucar, setAzucar] = useState("Normal");
  const [tamano, setTamano] = useState("Mediano");

  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState<"ok" | "error" | "">("");

  useEffect(() => {
    fetchProducto();
  }, []);

  const fetchProducto = async () => {
    try {
      const res = await fetch(`http://localhost:5050/productos/${id}`);
      const data = await res.json();

      if (!data || !data.id) {
        setTipoMensaje("error");
        setMensaje("No se encontró el producto.");
        return;
      }

      setProducto(data);
    } catch {
      setTipoMensaje("error");
      setMensaje("Hubo un error cargando el producto.");
    }
  };

  const agregarAlCarrito = () => {
    if (!producto) return;

    const item = {
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad,
      rutaImagen: producto.rutaImagen,
      personalizable: producto.personalizable,

      ...(producto.personalizable === "si" && {
        leche,
        azucar,
        tamano,
      }),
    };

    const carrito = JSON.parse(localStorage.getItem("carrito") || "[]");
    carrito.push(item);
    localStorage.setItem("carrito", JSON.stringify(carrito));

    setTipoMensaje("ok");
    setMensaje("Producto agregado 💛");

    setTimeout(() => navigate("/carrito"), 900);
  };

  return (
    <>
      <Header />

      <div className={styles.container}>
        {mensaje && (
          <div
            className={`${styles.mensaje} ${
              tipoMensaje === "ok" ? styles.ok : styles.error
            }`}
          >
            {mensaje}
          </div>
        )}

        {producto ? (
          <div className={styles.card}>
            <img src={producto.rutaImagen} className={styles.img} />

            <div className={styles.info}>
              <h2>{producto.nombre}</h2>
              <p className={styles.desc}>{producto.descripcion}</p>

              <span className={styles.precio}>${producto.precio}</span>

              {/* PERSONALIZACIÓN */}
              {producto.personalizable === "si" ? (
                <>
                  <h3 className={styles.titulo}>Personaliza tu bebida</h3>

                  <label>Tamaño</label>
                  <select
                    className={styles.select}
                    value={tamano}
                    onChange={(e) => setTamano(e.target.value)}
                  >
                    <option>Pequeño</option>
                    <option>Mediano</option>
                    <option>Grande</option>
                  </select>

                  <label>Tipo de leche</label>
                  <select
                    className={styles.select}
                    value={leche}
                    onChange={(e) => setLeche(e.target.value)}
                  >
                    <option>Entera</option>
                    <option>Deslactosada</option>
                    <option>Almendras</option>
                    <option>Soja</option>
                  </select>

                  <label>Azúcar</label>
                  <select
                    className={styles.select}
                    value={azucar}
                    onChange={(e) => setAzucar(e.target.value)}
                  >
                    <option>Poca</option>
                    <option>Normal</option>
                    <option>Mucha</option>
                    <option>Sin azúcar</option>
                  </select>
                </>
              ) : (
                <>
                  <h3>Ingredientes</h3>
                  <p>{producto.ingredientes}</p>
                </>
              )}

              {/* CANTIDAD */}
              <label>Cantidad</label>
              <input
                type="number"
                className={styles.input}
                min="1"
                value={cantidad}
                onChange={(e) => setCantidad(Number(e.target.value))}
              />

              <button className={styles.boton} onClick={agregarAlCarrito}>
                Añadir al carrito
              </button>

              <button
                className={styles.volver}
                onClick={() => navigate("/catalogo")}
              >
                Volver al catálogo
              </button>
            </div>
          </div>
        ) : (
          <p className={styles.cargando}>Cargando...</p>
        )}
      </div>

      <Footer />
    </>
  );
}
