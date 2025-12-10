import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import Inicio from "./pages/Inicio/Inicio";
import Juegos from "./pages/Juegos/Juegos";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/inicio" element={<Inicio />} />
        <Route path="/juegos" element={<Juegos />} />

      </Routes>
    </BrowserRouter>
  );
}
