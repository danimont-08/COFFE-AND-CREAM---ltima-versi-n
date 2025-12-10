import express from "express";
import {
  obtenerPedidosBarista,
  actualizarEstadoPedido,
  actualizarDisponibilidad,
  obtenerDisponibilidad
} from "../controladores/baristaControlador.js";

const router = express.Router();

// Obtener pedidos en tiempo real
router.get("/pedidos", obtenerPedidosBarista);

// Cambiar estado de un pedido
router.put("/pedido/:id", actualizarEstadoPedido);

// Barista disponible/ocupado
router.put("/disponibilidad/:baristaId", actualizarDisponibilidad);
router.get("/disponibilidad/:baristaId", obtenerDisponibilidad);

export default router;
