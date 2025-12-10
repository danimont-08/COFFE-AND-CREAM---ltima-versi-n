import express from "express";
import { registrar, iniciarSesion } from "../controladores/authControlador.js";

const router = express.Router();

router.post("/registro", registrar);
router.post("/login", iniciarSesion);

export default router;
