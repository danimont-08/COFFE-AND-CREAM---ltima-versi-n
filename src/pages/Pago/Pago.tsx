import { useEffect, useState } from "react";
import styles from "./Pago.module.css";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { usePedido } from "../../context/PedidoContext";

export default function Pago() {
  const [carrito, setCarrito] = useState<any[]>([]);
  const [mensaje, setMensaje] = useState("");
  const [tipo, setTipo] = useState<"ok" | "error" | "">("");
  const [puntos, setPuntos] = useState(0);
  const [tieneDescuento, setTieneDescuento] = useState(false);

  const navigate = useNavigate();
  const { setPedido } = usePedido();

  const META_PUNTOS = 100;   // ahora 100 puntos para activar el 20%
  const DESCUENTO = 0.20;   // 20%

  // Cargar carrito y puntos al montar
  useEffect(() => {
    const datos = JSON.parse(localStorage.getItem("carrito") || "[]");
    setCarrito(datos);

    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
    if (usuario?.id) {
      fetch(`http://localhost:5050/puntos/${usuario.id}`)
        .then(r => r.json())
        .then(data => {
          const pts = data.puntos || 0;
          setPuntos(pts);
          setTieneDescuento(pts >= META_PUNTOS);
        })
        .catch(err => {
          console.error("No se pudieron obtener puntos:", err);
        });
    }
  }, []);

  // ===== Cálculos que usa la UI (están fuera de pagar para poder mostrarlos) =====
  const totalSinDescuentoNum = carrito.reduce(
    (acc: number, item: any) => acc + (Number(item.precio) || 0) * (item.cantidad || 1),
    0
  );

  const totalFinalNum = tieneDescuento
    ? Number((totalSinDescuentoNum * (1 - DESCUENTO)).toFixed(2))
    : Number(totalSinDescuentoNum.toFixed(2));

  // cadenas formateadas para UI
  const totalSinDescuentoStr = totalSinDescuentoNum.toFixed(2);
  const totalFinalStr = totalFinalNum.toFixed(2);

  const pagar = async () => {
    if (carrito.length === 0) {
      setTipo("error");
      setMensaje("Tu carrito está vacío.");
      return;
    }

    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

    // recalculamos en runtime por seguridad
    const totalSinDescuento = carrito.reduce(
      (acc: number, item: any) => acc + (Number(item.precio) || 0) * (item.cantidad || 1),
      0
    );

    let totalFinal = totalSinDescuento;
    let aplicaDescuento = false;

    // verificamos puntos actuales en backend (evita usar estado stale)
    try {
      const puntosRes = await fetch(`http://localhost:5050/puntos/${usuario.id}`);
      const puntosData = await puntosRes.json();
      const puntosActuales = puntosData.puntos || 0;

      if (puntosActuales >= META_PUNTOS) {
        totalFinal = Number((totalSinDescuento * (1 - DESCUENTO)).toFixed(2));
        aplicaDescuento = true;
      }
    } catch (err) {
      console.warn("No se pudieron verificar puntos antes de pagar, se usará el estado local.", err);
      // fallback: usar el estado local
      if (tieneDescuento) {
        totalFinal = Number((totalSinDescuento * (1 - DESCUENTO)).toFixed(2));
        aplicaDescuento = true;
      }
    }

    try {
      // Si aplica descuento, intentamos restar puntos en backend ANTES de crear el pedido.
      // Esto evita condiciones de carrera (otro pago simultáneo).
      let restarOk = false;
      if (aplicaDescuento) {
        try {
          const resRestar = await fetch(`http://localhost:5050/puntos/restar/${usuario.id}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ puntos: META_PUNTOS })
          });

          if (!resRestar.ok) {
            // no abortamos el pago, pero notificamos y marcamos que no se restaron puntos
            console.warn("No se pudo restar puntos antes del pago:", await resRestar.text());
          } else {
            restarOk = true;
            // actualizar UI de puntos
            setPuntos(prev => Math.max(0, prev - META_PUNTOS));
            setTieneDescuento(false);
          }
        } catch (err) {
          console.error("Error en fetch restar puntos:", err);
        }
      }

      // Construimos body con el monto final (sea con o sin descuento)
      const body = {
        cart: carrito.map((c: any) => ({
          producto: { id: c.id },
          cantidad: c.cantidad,
          leche: c.leche,
          azucar: c.azucar,
          tamano: c.tamano,
          precioUnit: c.precio,
          personalizable: c.personalizable ?? (c.leche ? "si" : "no")
        })),
        montoTotal: totalFinal,            // monto final que se guarda en la BD
        usuarioId: usuario.id,
        descuentoAplicado: aplicaDescuento ? `${Math.round(DESCUENTO * 100)}%` : "0%"
      };

      const res = await fetch("http://localhost:5050/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        // si el pago no se concretó y habíamos restado puntos, intentamos devolverlos (compensación)
        if (aplicaDescuento && restarOk) {
          try {
            await fetch(`http://localhost:5050/puntos/sumar/${usuario.id}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ puntos: META_PUNTOS })
            });
            // revertimos UI si fue necesario
            setPuntos(prev => prev + META_PUNTOS);
            setTieneDescuento(prev => prev || (puntos + META_PUNTOS >= META_PUNTOS));
          } catch (e) {
            console.error("No se pudo revertir puntos tras fallo en pago:", e);
          }
        }

        setTipo("error");
        setMensaje(data.message || "No se pudo procesar el pago.");
        return;
      }

      // calcular tiempo de preparación
      const calcularPrep = (cartItems: any[]) => {
        let total = 0;
        cartItems.forEach((it: any) => {
          const esPers = it.personalizable === "si";
          total += (esPers ? 10 : 5) * (it.cantidad ?? 1);
        });
        return total || 5;
      };

      const prepTime = calcularPrep(body.cart);

      const pedidoActivo = {
        id: data.id,
        estado: "pendiente",
        tiempoRestante: 3,
        tiempoPreparacion: prepTime,
        detalles: body.cart
      };

      localStorage.setItem("pedido_activo", JSON.stringify(pedidoActivo));
      setPedido?.(pedidoActivo);

      setTipo("ok");
      setMensaje(
        aplicaDescuento
          ? "Pago con descuento aplicado 🎉 Tienes 3 minutos para cancelar."
          : "Pago registrado. Tienes 3 minutos para cancelar."
      );

      // limpiar carrito
      localStorage.removeItem("carrito");

      setTimeout(() => {
        navigate(`/tracking/${data.id}`);
      }, 600);

    } catch (err) {
      console.error("Error procesando pago:", err);
      setTipo("error");
      setMensaje("Hubo un problema procesando tu pago.");
    }
  };

  return (
    <>
      <Header />

      <div className={styles.container}>
        <h2 className={styles.titulo}>Confirmar Pago 💳</h2>

        {/* mensaje de notificación */}
        {mensaje && (
          <div className={`${styles.mensaje} ${tipo === "ok" ? styles.ok : styles.error}`}>
            {mensaje}
          </div>
        )}

        <div className={styles.resumen}>
          <p>
            Total sin descuento: <strong>${totalSinDescuentoStr}</strong>
          </p>

          <p>Puntos disponibles: <strong>{puntos}</strong></p>

          {tieneDescuento ? (
            <p className={styles.descuentoOk}>
              🎁 ¡Tienes un descuento del 20%! Se aplicará automáticamente.
            </p>
          ) : (
            <p className={styles.descuentoInfo}>
              Te faltan <strong>{Math.max(0, META_PUNTOS - puntos)}</strong> puntos para obtener un 20% de descuento.
            </p>
          )}

          {tieneDescuento && (
            <p className={styles.totalFinal}>
              Total con descuento: <strong>${totalFinalStr}</strong>
            </p>
          )}
        </div>

        <button className={styles.boton} onClick={pagar}>
          Confirmar Pago
        </button>

        <button className={styles.volver} onClick={() => navigate("/carrito")}>
          Volver al carrito
        </button>
      </div>

      <Footer />
    </>
  );
}
