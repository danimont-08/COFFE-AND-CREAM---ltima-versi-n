import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import styles from "./Tracking.module.css";
import { usePedido } from "../../context/PedidoContext";

export default function Tracking() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { pedido: pedidoGlobal, setPedido } = usePedido();

  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef<any>(null);

  const calcularPrepTime = (detalles: any[]) => {
    let total = 0;
    detalles.forEach((d: any) => {
      const cantidad = d.cantidad ?? 1;
      const esPersonalizable =
        (d.personalizable === "si") ||
        (d.leche !== null && d.leche !== undefined) ||
        (d.tamano !== null && d.tamano !== undefined);
      total += (esPersonalizable ? 10 : 5) * cantidad;
    });
    return total || 5;
  };

  useEffect(() => {
    let mounted = true;
    const cargar = async () => {
      try {
        
        const local = JSON.parse(localStorage.getItem("pedido_activo") || "null");
        if (local && String(local.id) === String(id)) {
          if (!mounted) return;
          setData(local);
          setPedido && setPedido(local);
          setLoading(false);
          return;
        }

        const res = await fetch(`http://localhost:5050/pedidos/${id}`);
        if (!res.ok) {
          if (!mounted) return;
          setData(null);
          setLoading(false);
          return;
        }
        const payload = await res.json();
        const pedidoFromBack = payload.pedido ?? payload;
        const detalles = payload.detalles ?? payload.detalle ?? [];

        let tiempoRestante = 0;
        if (pedidoFromBack.estado === "pendiente") {
          tiempoRestante = payload.tiempoRestante ?? payload.tiempo_cancelacion ?? 3;
        } else if (pedidoFromBack.estado === "preparacion") {
          tiempoRestante = payload.tiempoRestante ?? payload.tiempo_preparacion ?? calcularPrepTime(detalles);
        } else {
          tiempoRestante = 0;
        }

        const obj = {
          id: pedidoFromBack.id,
          estado: pedidoFromBack.estado ?? "pendiente",
          tiempoRestante,
          detalles,
          tiempoPreparacion: payload.tiempo_preparacion ?? calcularPrepTime(detalles)
        };

        if (!mounted) return;
        setData(obj);
        setPedido && setPedido(obj);
        localStorage.setItem("pedido_activo", JSON.stringify(obj));
      } catch (err) {
        console.error("Error cargando pedido:", err);
        if (mounted) setData(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    cargar();

    return () => { mounted = false; };
  
  }, [id]);
 
  useEffect(() => {
    if (!data) return;

    if (intervalRef.current) clearInterval(intervalRef.current);

    if (data.estado === "cancelado" || data.estado === "completado") return;

    intervalRef.current = setInterval(() => {
      setData((prev: any) => {
        if (!prev) return prev;
        const nuevo = { ...prev, tiempoRestante: Math.max(0, (prev.tiempoRestante ?? 0) - 1) };
        localStorage.setItem("pedido_activo", JSON.stringify(nuevo));
        setPedido && setPedido(nuevo);
        return nuevo;
      });
    }, 60_000);

    return () => clearInterval(intervalRef.current);
  }, [data?.estado, setPedido]);

  useEffect(() => {
    if (!data) return;

    if (data.tiempoRestante === 0 && data.estado === "pendiente") {
      (async () => {
        try {
          const prepTime = data.tiempoPreparacion ?? calcularPrepTime(data.detalles || []);
          const res = await fetch(`http://localhost:5050/pedidos/${data.id}/start`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tiempoPreparacion: prepTime })
          });
          const d = await res.json();
          const nuevo = d.pedido ?? { id: data.id, estado: "preparacion", tiempoRestante: d.tiempoRestante ?? prepTime, detalles: data.detalles, tiempoPreparacion: prepTime };
          setData(nuevo);
          setPedido && setPedido(nuevo);
          localStorage.setItem("pedido_activo", JSON.stringify(nuevo));
        } catch (e) {
          console.error("Error al iniciar preparación:", e);
        }
      })();
    }
    
    if (data.tiempoRestante === 0 && data.estado === "preparacion") {
      (async () => {
        try {
          const res = await fetch(`http://localhost:5050/pedidos/${data.id}/confirm`, { method: "POST" });
          const d = await res.json();
          const nuevo = d.pedido ?? { ...data, estado: "completado", tiempoRestante: 0 };
          setData(nuevo);
          setPedido && setPedido(nuevo);
          localStorage.setItem("pedido_activo", JSON.stringify(nuevo));
        } catch (e) {
          console.error("Error al confirmar:", e);
        }
      })();
    }
    
  }, [data?.tiempoRestante]);

  const handleCancelar = async () => {
    if (!data) return;
    try {
      await fetch(`http://localhost:5050/pedidos/${data.id}/cancel`, { method: "POST" });
      const actualizado = { ...data, estado: "cancelado", tiempoRestante: 0 };
      setData(actualizado);
      setPedido && setPedido(null);
      localStorage.removeItem("pedido_activo");
    } catch (e) {
      console.error("No se pudo cancelar:", e);
    }
  };

  const handleAceptar = async () => {
    if (!data) return;
    try {
      await fetch(`http://localhost:5050/pedidos/${data.id}/confirm`, { method: "POST" });
      setData(null);
      setPedido && setPedido(null);
      localStorage.removeItem("pedido_activo");
      navigate("/inicio");
    } catch (e) {
      console.error("Error al aceptar:", e);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className={styles.container}>Cargando pedido…</div>
        <Footer />
      </>
    );
  }

  if (!data) {
    return (
      <>
        <Header />
        <div className={styles.container}>No se encontró el pedido o ya no está activo.</div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className={styles.container}>
        <h2>Seguimiento de Pedido #{data.id}</h2>

        <p><strong>Estado:</strong> { (data.estado ?? "pendiente").toUpperCase() }</p>

        <p>
          <strong>Tiempo restante:</strong>{" "}
          {data.tiempoRestante > 0 ? `${data.tiempoRestante} min` : (data.estado === "completado" ? "Tu pedido está listo 🎉" : "0 min")}
        </p>

        <div className={styles.actions}>
          {data.estado === "pendiente" && data.tiempoRestante > 0 && (
            <button className={styles.cancelBtn} onClick={handleCancelar}>Cancelar pedido</button>
          )}

          {data.estado === "completado" && (
            <button className={styles.acceptBtn} onClick={handleAceptar}>Aceptar pedido (Recojo)</button>
          )}

          <button className={styles.volverBtn} onClick={() => navigate("/inicio")}>Volver al inicio</button>
        </div>
      </div>
      <Footer />
    </>
  );
}
