import express from "express";
import cors from "cors";
import dotenv from "dotenv";


const result = dotenv.config();
if (result.error) {
  console.log("No se cargó el archivo .env");
} else {
  console.log(".env cargado correctamente");
}

const app = express();

app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

app.use(express.json());

import authRutas from "./rutas/authRutas.js";
import productosRutas from "./rutas/productosRutas.js";
import puntosRutas from "./rutas/puntosRutas.js";
import pedidosRutas from "./rutas/pedidos.js";
import baristaRutas from "./rutas/baristaRutas.js";
import comentariosRutas from "./rutas/comentariosRutas.js";

app.use("/auth", authRutas);
app.use("/productos", productosRutas);
app.use("/puntos", puntosRutas);
app.use("/pedidos", pedidosRutas);
app.use("/barista", baristaRutas);
app.use("/comentarios", comentariosRutas);

const PUERTO = process.env.PUERTO || 5050;
console.log("PUERTO LEÍDO DESDE .env →", PUERTO);

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});

