import express from "express";
import {
  crearPedido,
  cancelarPedido,
  obtenerPedido,
  startPreparation,
  confirmarEntrega,
  totalComprasUsuario
} from "../controladores/pedidosControlador.js";

const router = express.Router();

// Crear pedido
router.post("/", crearPedido);

// Cancelar dentro de los 3 min
router.post("/:id/cancel", cancelarPedido);

// Iniciar preparación (si pasan los 3 min o el usuario acepta)
router.post("/:id/start", startPreparation);

// Confirmar entrega
router.post("/:id/confirm", confirmarEntrega);

// Obtener información del pedido
router.get("/:id", obtenerPedido);

router.get("/usuario/:id/total", totalComprasUsuario);

export default router;

