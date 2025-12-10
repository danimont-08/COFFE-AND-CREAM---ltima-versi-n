import { useEffect, useState } from "react";
import styles from "./Carrito.module.css";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

interface ItemCarrito {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  leche?: string;
  azucar?: string;
  tamano?: string;
  rutaImagen: string;
}

export default function Carrito() {
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [mensaje, setMensaje] = useState("");
  const [tipo, setTipo] = useState<"ok" | "error" | "">("");

  const navigate = useNavigate();

  useEffect(() => {
    const datos = JSON.parse(localStorage.getItem("carrito") || "[]");
    setCarrito(datos);
  }, []);

  const eliminarItem = (index: number) => {
    const copia = [...carrito];
    copia.splice(index, 1);
    localStorage.setItem("carrito", JSON.stringify(copia));
    setCarrito(copia);

    setTipo("ok");
    setMensaje("Producto eliminado del carrito.");
  };

  const total = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  const continuarPago = () => {
    if (carrito.length === 0) {
      setTipo("error");
      setMensaje("Tu carrito está vacío.");
      return;
    }
    navigate("/pago");
  };

  return (
    <>
      <Header />

      <div className={styles.container}>
        <h2 className={styles.titulo}>Tu Carrito</h2>

        {mensaje && (
          <div
            className={`${styles.mensaje} ${
              tipo === "ok" ? styles.ok : styles.error
            }`}
          >
            {mensaje}
          </div>
        )}

        {carrito.length === 0 ? (
          <p className={styles.vacio}>Aún no tienes productos añadidos.</p>
        ) : (
          <div className={styles.lista}>
            {carrito.map((item, i) => (
              <div className={styles.card} key={i}>
                <img src={item.rutaImagen} className={styles.img} />

                <div className={styles.info}>
                  <h3>{item.nombre}</h3>

                  {item.leche && <p>Leche: {item.leche}</p>}
                  {item.azucar && <p>Azúcar: {item.azucar}</p>}
                  {item.tamano && <p>Tamaño: {item.tamano}</p>}

                  <p>Cantidad: {item.cantidad}</p>

                  <span className={styles.precio}>
                    ${item.precio * item.cantidad}
                  </span>

                  <button
                    className={styles.eliminar}
                    onClick={() => eliminarItem(i)}
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className={styles.total}>
          <span>Total:</span>
          <strong>${total.toFixed(2)}</strong>
        </div>

        <button className={styles.pagar} onClick={continuarPago}>
          Pagar
        </button>

        <button
          className={styles.volver}
          onClick={() => navigate("/catalogo")}
        >
          Seguir comprando
        </button>
      </div>

      <Footer />
    </>
  );
}
