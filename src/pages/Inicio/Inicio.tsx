import { useEffect, useState, useRef } from "react";
import styles from "./Inicio.module.css";
import { useNavigate } from "react-router-dom";
import { usePedido } from "../../context/PedidoContext";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  rutaImagen: string;
}

export default function Inicio() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [recomendados, setRecomendados] = useState<Producto[]>([]);
  const [descuentoActivo, setDescuentoActivo] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState("");

  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  const { pedido, setPedido, limpiarPedido } = usePedido();
  const [pedidoActivo, setPedidoActivo] = useState<any | null>(pedido ?? null);

  const intervalRef = useRef<any>(null);

  /* DONACIONES */
  const [totalCompras, setTotalCompras] = useState(0);
  const [donaciones, setDonaciones] = useState(0);

  const META = 20;
  const progreso = ((totalCompras % META) / META) * 100;
  const faltan = META - (totalCompras % META);

  const obtenerComprasUsuario = async () => {
    try {
      const res = await fetch(
        `http://localhost:5050/pedidos/usuario/${usuario.id}/total`
      );
      const data = await res.json();

      const total = data.total || 0;
      setTotalCompras(total);
      setDonaciones(Math.floor(total / META));
    } catch (e) {
      console.error("Error cargando compras:", e);
    }
  };

  /* PEDIDO ACTIVO */
  useEffect(() => {
    try {
      const guardado = JSON.parse(localStorage.getItem("pedido_activo") || "null");
      if (guardado) {
        setPedidoActivo(guardado);
        setPedido(guardado);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!pedidoActivo) return;

    const syncBackend = async () => {
      try {
        const res = await fetch(`http://localhost:5050/pedidos/${pedidoActivo.id}`);
        if (!res.ok) return;

        const data = await res.json();

        const actualizado = {
          id: data.id,
          estado: data.estado,
          tiempoRestante: data.tiempoRestante,
        };

        setPedido(actualizado);
        setPedidoActivo(actualizado);
        localStorage.setItem("pedido_activo", JSON.stringify(actualizado));
      } catch (e) {
        console.error("Error sincronizando:", e);
      }
    };

    syncBackend();
  }, [pedidoActivo, setPedido]);

  useEffect(() => {
    if (!pedidoActivo) return;
    if (pedidoActivo.tiempoRestante <= 0) return;

    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setPedidoActivo((prev: any) => {
        if (!prev) return prev;

        const nuevoTiempo = Math.max(0, prev.tiempoRestante - 1);
        const actualizado = { ...prev, tiempoRestante: nuevoTiempo };

        setPedido(actualizado);
        localStorage.setItem("pedido_activo", JSON.stringify(actualizado));

        return actualizado;
      });
    }, 60000);

    return () => clearInterval(intervalRef.current);
  }, [pedidoActivo, setPedido]);

  useEffect(() => {
    if (pedido) {
      setPedidoActivo(pedido);
      localStorage.setItem("pedido_activo", JSON.stringify(pedido));
    } else {
      setPedidoActivo(null);
      localStorage.removeItem("pedido_activo");
    }
  }, [pedido]);

  
  useEffect(() => {
    if (!usuario?.id) {
      navigate("/");
      return;
    }
    cargarInicio();
  }, [navigate, usuario?.id]);

  const cargarInicio = async () => {
    try {
      await Promise.all([
        obtenerProductos(),
        obtenerRecomendados(),
        verificarDescuentos(),
        obtenerComprasUsuario(),
      ]);
    } catch {
      setMensaje("No pudimos cargar el contenido.");
    } finally {
      setCargando(false);
    }
  };

  const obtenerProductos = async () => {
    const res = await fetch("http://localhost:5050/productos");
    setProductos(await res.json());
  };

  const obtenerRecomendados = async () => {
    try {
      const res = await fetch(
        `http://localhost:5050/productos/recomendados/${usuario.id}`
      );
      const data = await res.json();
      if (Array.isArray(data)) setRecomendados(data);
    } catch {
      setRecomendados([]);
    }
  };

  const DISCOUNT_THRESHOLD = 100;

  const verificarDescuentos = async () => {
    try {
      const res = await fetch(`http://localhost:5050/puntos/${usuario.id}`);
      const data = await res.json();
      if (data.puntos >= DISCOUNT_THRESHOLD) setDescuentoActivo(true);
      else setDescuentoActivo(false);
    } catch {
      setDescuentoActivo(false);
    }
  };

  /* ACCIONES DE PEDIDO */
  const handleCancelar = async () => {
    if (!pedidoActivo) return;
    try {
      await fetch(`http://localhost:5050/pedidos/${pedidoActivo.id}/cancel`, {
        method: "POST",
      });
      limpiarPedido();
    } catch (e) {
      console.error(e);
    }
  };

  const handleIrTracking = () =>
    pedidoActivo && navigate(`/tracking/${pedidoActivo.id}`);

  const handleAceptar = async () => {
    if (!pedidoActivo) return;

    try {
      await fetch(`http://localhost:5050/pedidos/${pedidoActivo.id}/confirm`, {
        method: "POST",
      });
      limpiarPedido();
    } catch (e) {
      console.error(e);
    }
  };

  const lista =
    recomendados.length > 0 ? recomendados : productos.slice(0, 5);

  
  return (
    <>
      <Header />

      <div className={styles.container}>
        {/* BANNER DE PEDIDO */}
        {pedidoActivo && (
          <div className={styles.bannerPedido}>
            <div onClick={handleIrTracking} style={{ cursor: "pointer" }}>
              <p>
                ☕ Pedido #{pedidoActivo.id} —{" "}
                <strong>{pedidoActivo.estado}</strong>
              </p>
              <p>
                ⏱ Tiempo restante:{" "}
                <strong>{pedidoActivo.tiempoRestante} min</strong>
              </p>
            </div>

            <div className={styles.bannerActions}>
              {pedidoActivo.estado === "pendiente" &&
                pedidoActivo.tiempoRestante > 0 && (
                  <button
                    className={styles.cancelBtn}
                    onClick={handleCancelar}
                  >
                    Cancelar
                  </button>
                )}

              {pedidoActivo.estado === "completado" && (
                <button
                  className={styles.acceptBtn}
                  onClick={handleAceptar}
                >
                  Aceptar pedido
                </button>
              )}
            </div>
          </div>
        )}

        {/* HERO */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>

            <button
              className={styles.cta}
              onClick={() => navigate("/catalogo")}
            >
              Descubrir productos
            </button>
          </div>
        </section>

        {/* DESCUENTO */}
        {descuentoActivo && (
          <div className={styles.descuento}>
            ¡Tienes un descuento especial del 20%!
          </div>
        )}

        {/* MENSAJES */}
        {mensaje && <div className={styles.error}>{mensaje}</div>}

        {/* DONACIONES */}
        <section className={styles.donaciones}>
          <h3 className={styles.donaTitulo}>Programa de Donaciones ❤️</h3>

          <p className={styles.donaTexto}>
            Cada <strong>20 compras</strong> donas un café a una fundación.
          </p>

          <div className={styles.donaProgressBox}>
            <div className={styles.donaProgressContainer}>
              <div
                className={styles.donaProgress}
                style={{ width: `${progreso}%` }}
              ></div>
            </div>

            <p className={styles.donaMeta}>
              {faltan === 20
                ? "Realiza tu primera compra para comenzar a donar"
                : `Faltan ${faltan} compras para tu siguiente donación`}
            </p>

            <p className={styles.donaHechas}>
              Donaciones realizadas: <strong>{donaciones}</strong>
            </p>
          </div>
        </section>

        {/* PRODUCTOS */}
        <section className={styles.seccion}>
          <h3 className={styles.tituloSeccion}>
            {recomendados.length > 0 ? "Tus favoritos" : "Recomendados del día"}
          </h3>

          {cargando ? (
            <p className={styles.cargando}>Cargando productos...</p>
          ) : (
            <div className={styles.gridProductos}>
              {lista.map((p) => (
                <div className={styles.card} key={p.id}>
                  <img
                    src={p.rutaImagen}
                    alt={p.nombre}
                    className={styles.imagen}
                  />
                  <h4>{p.nombre}</h4>
                  <p>{p.descripcion}</p>
                  <span className={styles.precio}>${p.precio}</span>

                  <button
                    className={styles.botonComprar}
                    onClick={() => navigate(`/producto/${p.id}`)}
                  >
                    Ver más
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <Footer />
    </>
  );
}
