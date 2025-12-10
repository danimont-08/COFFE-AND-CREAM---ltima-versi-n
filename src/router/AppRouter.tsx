import { Routes, Route } from "react-router-dom";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import Inicio from "../pages/Inicio/Inicio";
import Catalogo from "../pages/Catalogo/Catalogo";
import ProductoDetalle from "../pages/ProductoDetalle/ProductoDetalle";
import Carrito from "../pages/Carrito/Carrito";
import Pago from "../pages/Pago/Pago";
import Tracking from "../pages/Tracking/Tracking";
import Juegos from "../pages/Juegos/Juegos";
import Barista from "../Barista/Barista";
import Comentarios from "../pages/Comentarios/Cometarios";

<Route path="/barista" element={<Barista />} />


export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/inicio" element={<Inicio />} />
      <Route path="/catalogo" element={<Catalogo />} />
      <Route path="/producto/:id" element={<ProductoDetalle />} />
      <Route path="/carrito" element={<Carrito />} />
      <Route path="/pago" element={<Pago />} />
      <Route path="/tracking/:id" element={<Tracking />} />
      <Route path="/juegos" element={<Juegos />} />
      <Route path="/barista" element={<Barista />} />
      <Route path="/comentarios" element={<Comentarios />} />

    </Routes>
  );
}

