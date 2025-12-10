import { createContext, useContext, useState, useEffect } from "react";

interface PedidoContextType {
  pedido: any | null;
  setPedido: (p: any | null) => void;
  limpiarPedido: () => void;
}

const PedidoContext = createContext<PedidoContextType>({
  pedido: null,
  setPedido: () => {},
  limpiarPedido: () => {}
});

export const PedidoProvider = ({ children }: any) => {
  const [pedido, setPedidoState] = useState<any | null>(null);

  useEffect(() => {
    try {
      const guardado = JSON.parse(localStorage.getItem("pedido_activo") || "null");
      if (guardado) setPedidoState(guardado);
    } catch {}
  }, []);

  useEffect(() => {
    if (pedido === null) {
      localStorage.removeItem("pedido_activo");
      return;
    }
    try {
      localStorage.setItem("pedido_activo", JSON.stringify(pedido));
    } catch {}
  }, [pedido]);

  const setPedido = (p: any | null) => setPedidoState(p);
  const limpiarPedido = () => setPedidoState(null);

  return (
    <PedidoContext.Provider value={{ pedido, setPedido, limpiarPedido }}>
      {children}
    </PedidoContext.Provider>
  );
};

export const usePedido = () => useContext(PedidoContext);
export default PedidoContext;
