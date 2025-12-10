import { Router } from "express";
import {
  crearComentario,
  obtenerComentariosGenerales,
  eliminarComentario,
  darLike
} from "../controladores/comentariosControlador.js";

const router = Router();

router.post("/", crearComentario);
router.get("/", obtenerComentariosGenerales);
router.delete("/:id", eliminarComentario);
router.post("/like/:id", darLike);

router.post("/like/:id", darLike);

export default router;

