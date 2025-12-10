import { useEffect, useState } from "react";
import styles from "./Cart.module.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { useNavigate } from "react-router-dom";

interface ItemCarrito {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
  rutaImagen: string;
  personalizable: "si" | "no";
}

export default function CartPage() {
  const [cart, setCart] = useState<ItemCarrito[]>([]);
  const [tiempo, setTiempo] = useState<number>(0);
  const [contador, setContador] = useState<number>(0);
  const [pausado, setPausado] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("carrito") || "[]");
    setCart(stored);
    calcularTiempo(stored);
  }, []);

  const calcularTiempo = (items: ItemCarrito[]) => {
    let total = 0;

    items.forEach((p) => {
      if (p.personalizable === "si") {
        total += 8 * p.cantidad; 
      } else {
        total += 4 * p.cantidad; 
      }
    });

    setTiempo(total);
    setContador(total);
  };

  useEffect(() => {
    if (contador <= 0 || pausado) return;

    const interval = setInterval(() => {
      setContador((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [contador, pausado]);

  useEffect(() => {
    const check = setInterval(async () => {
      try {
        const orden = JSON.parse(localStorage.getItem("tracking") || "{}");
        if (!orden.id) return;

        const res = await fetch(
          `http://localhost:5050/pedidos/detalle/${orden.detalleId}`
        );
        const data = await res.json();

        if (data.estado === "retrasado") {
          setPausado(true);
          setMensaje(
            "⏸ Tu pedido está retrasado, un barista está verificando la preparación."
          );
        }
      } catch {}
    }, 10000);

    return () => clearInterval(check);
  }, []);

  const eliminar = (index: number) => {
    const copia = [...cart];
    copia.splice(index, 1);
    localStorage.setItem("carrito", JSON.stringify(copia));
    setCart(copia);
    calcularTiempo(copia);
  };

  const total = cart.reduce((acc, p) => acc + p.precio * p.cantidad, 0);

  const irAPagar = () => {
    if (cart.length === 0) {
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

        {mensaje && <p className={styles.alerta}>{mensaje}</p>}

        {/* ⏱ CONTADOR */}
        {cart.length > 0 && (
          <div className={styles.tiempoBox}>
            ⏱ Tiempo estimado:{" "}
            <strong>
              {pausado ? "Pausado por retraso" : `${contador} min`}
            </strong>
          </div>
        )}

        {cart.length === 0 ? (
          <p className={styles.vacio}>No tienes productos aún.</p>
        ) : (
          <div className={styles.lista}>
            {cart.map((p, i) => (
              <div key={i} className={styles.card}>
                <img src={p.rutaImagen} className={styles.img} />

                <div className={styles.info}>
                  <h3>{p.nombre}</h3>
                  <p>Cantidad: {p.cantidad}</p>
                  <p>
                    Preparación:{" "}
                    {p.personalizable === "si"
                      ? "Bebida personalizada"
                      : "Postre listo"}
                  </p>

                  <span className={styles.precio}>${p.precio}</span>

                  <button
                    className={styles.eliminar}
                    onClick={() => eliminar(i)}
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

        <button className={styles.pagar} onClick={irAPagar}>
          Ir a pagar 💳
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
