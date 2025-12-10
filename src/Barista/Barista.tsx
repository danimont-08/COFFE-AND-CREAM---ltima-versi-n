// Barista.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./Barista.module.css";

interface ProductoPedido {
  producto: string;
  cantidad: number;
  tamano: string;
  leche: string;
  azucar: string;
}

interface Pedido {
  id: number;
  estado: "pendiente" | "preparacion" | "completado" | "cancelado";
  productos: ProductoPedido[];
}

interface DisponibilidadResponse {
  disponible: 0 | 1;
}

export default function Barista() {
  const navigate = useNavigate();

  const usuarioGuardado = localStorage.getItem("usuario");
  const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [disponible, setDisponible] = useState<boolean>(true);

  const pendientes = pedidos.filter((p) => p.estado === "pendiente").length;
  const enProceso = pedidos.filter((p) => p.estado === "preparacion").length;
  const completados = pedidos.filter((p) => p.estado === "completado").length;

  const cargarPedidos = async () => {
    try {
      const res = await fetch(
        `http://localhost:5050/barista/pedidos?baristaId=${usuario.id}`
      );
      const data: Pedido[] = await res.json();
      setPedidos(data);
    } catch {
      console.log("Error cargando pedidos");
    }
  };

  const cargarDisponibilidad = async () => {
    try {
      const res = await fetch(
        `http://localhost:5050/barista/disponibilidad/${usuario.id}`
      );
      const data: DisponibilidadResponse = await res.json();
      setDisponible(data.disponible === 1);
    } catch {
      console.log("Error consultando disponibilidad");
    }
  };

  const cambiarDisponibilidad = async () => {
    const nuevo = !disponible;

    await fetch(
      `http://localhost:5050/barista/disponibilidad/${usuario.id}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disponible: nuevo ? 1 : 0 }),
      }
    );

    setDisponible(nuevo);
  };

  const cambiarEstadoPedido = async (
    id: number,
    estado: "pendiente" | "preparacion" | "completado" | "cancelado"
  ) => {
    await fetch(`http://localhost:5050/barista/pedido/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });

    cargarPedidos();
  };

  useEffect(() => {
    if (!usuario || usuario.rol !== "barista") {
      navigate("/");
      return;
    }

    cargarPedidos();
    cargarDisponibilidad();

    const interval = setInterval(cargarPedidos, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.container}>

      <header className={styles.headerTop}>

        <div className={styles.headerLeft}>
          <h2 className={styles.logo}>Coffee & Cream</h2>
        </div>

        <h1 className={styles.panelTitle}>Panel Barista</h1>

        <div className={styles.headerRight}>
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

      {/* CONTENEDOR DE ESTADO Y SWITCH */}
      <section className={styles.controlsSection}>
        <div className={styles.switchInfo}>
          <p className={styles.switchText}>
            Activa este interruptor cuando estés disponible para recibir y preparar pedidos.
          </p>

          <div className={styles.switchRow}>
            <div className={styles.switchContainer}>
              <span className={styles.statusBadge}>{disponible ? "Disponible" : "Ocupado"}</span>
              <label className={styles.switch}>
                <input
                  type="checkbox"
                  checked={disponible}
                  onChange={cambiarDisponibilidad}
                />
                <span className={styles.slider}></span>
              </label>
            </div>
          </div>
        </div>

        {/* TARJETAS DE CONTADOR */}
        <div className={styles.counterGrid}>
          <div className={styles.counterCard}>
            <h4>Pendientes</h4>
            <p className={styles.counterNumber}>{pendientes}</p>
          </div>

          <div className={styles.counterCard}>
            <h4>En proceso</h4>
            <p className={styles.counterNumber}>{enProceso}</p>
          </div>

          <div className={styles.counterCard}>
            <h4>Completados</h4>
            <p className={styles.counterNumber}>{completados}</p>
          </div>
        </div>
      </section>

      {/* LISTA DE PEDIDOS */}
      <div className={styles.list}>
        {pedidos.length === 0 && (
          <p className={styles.empty}>No hay pedidos para mostrar</p>
        )}

        {pedidos.map((p) => (
          <div key={p.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <h3>Pedido #{p.id}</h3>
              <span className={styles.estado}>Estado: {p.estado}</span>
            </div>

            <div className={styles.detalles}>
              {p.productos.map((prod, index) => (
                <div key={index} className={styles.productoItem}>
                  <p><strong>Producto:</strong> {prod.producto}</p>
                  <p><strong>Cantidad:</strong> {prod.cantidad}</p>
                  <p><strong>Tamaño:</strong> {prod.tamano}</p>
                  <p><strong>Leche:</strong> {prod.leche}</p>
                  <p><strong>Azúcar:</strong> {prod.azucar}</p>
                  {index !== p.productos.length - 1 && <hr />}
                </div>
              ))}
            </div>

            <div className={styles.botones}>
              {p.estado === "pendiente" && (
                <>
                  <button
                    className={styles.btnStart}
                    onClick={() => cambiarEstadoPedido(p.id, "preparacion")}
                  >
                    Iniciar preparación
                  </button>

                  <button
                    className={styles.btnDelay}
                    onClick={() => cambiarEstadoPedido(p.id, "cancelado")}
                  >
                    Cancelar pedido
                  </button>
                </>
              )}

              {p.estado === "preparacion" && (
                <button
                  className={styles.btnReady}
                  onClick={() => cambiarEstadoPedido(p.id, "completado")}
                >
                  Marcar como completado
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <footer className={styles.footer}>
        Coffee &amp; Cream © 2025
      </footer>
    </div>
  );
}
