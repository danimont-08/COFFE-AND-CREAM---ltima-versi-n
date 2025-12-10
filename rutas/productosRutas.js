import { Router } from "express";
import { 
  obtenerProductos,
  obtenerProductoPorId
} from "../controladores/productosControlador.js";
import { obtenerRecomendados } from "../controladores/productosControlador.js";

const router = Router();

router.get("/", obtenerProductos);
router.get("/:id", obtenerProductoPorId);
router.get("/recomendados/:id", obtenerRecomendados);

export default router;
