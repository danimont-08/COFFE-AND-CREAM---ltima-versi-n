import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import AppRouter from "./router/AppRouter";

import { PedidoProvider } from "./context/PedidoContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <PedidoProvider>
    <BrowserRouter>
      <AppRouter />
    </BrowserRouter>
  </PedidoProvider>
);
