import express from "express";
import {
  obtenerPuntos,
  sumarPuntos,
  restarPuntos
} from "../controladores/puntosControlador.js";

const router = express.Router();

router.get("/:id", obtenerPuntos);
router.post("/sumar/:id", sumarPuntos);
router.post("/restar/:id", restarPuntos);

export default router;
