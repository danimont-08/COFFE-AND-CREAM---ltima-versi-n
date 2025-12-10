import React, { useState } from "react";
import styles from "./ProductModal.module.css";

export default function ProductModal({ producto, onClose, onAdd } :
  { producto: any; onClose: () => void; onAdd: (item:any) => void }) {

  const [cantidad, setCantidad] = useState(1);
  const [leche, setLeche] = useState("Entera");
  const [azucar, setAzucar] = useState("Normal");
  const [tamano, setTamano] = useState("M");

  const precioUnit = producto.precio;

  const handleAdd = () => {
    const item = {
      producto,
      cantidad,
      leche,
      azucar,
      tamano,
      precioUnit
    };
    onAdd(item);
  };

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal}>
        <button className={styles.close} onClick={onClose}>✕</button>
        <div className={styles.header}>
          <img src={producto.rutaimagen || "/placeholder.png"} alt={producto.nombre} />
          <div>
            <h2>{producto.nombre}</h2>
            <p className={styles.desc}>{producto.descripcion}</p>
            <strong className={styles.price}>${precioUnit.toFixed(2)}</strong>
          </div>
        </div>

        <div className={styles.options}>
          <label>Leche</label>
          <select value={leche} onChange={e => setLeche(e.target.value)}>
            <option>Entera</option>
            <option>Deslactosada</option>
            <option>Almendra</option>
            <option>Avena</option>
            <option>Soja</option>
          </select>

          <label>Azúcar</label>
          <select value={azucar} onChange={e => setAzucar(e.target.value)}>
            <option>Sin</option>
            <option>Menos</option>
            <option>Normal</option>
            <option>Extra</option>
          </select>

          <label>Tamaño</label>
          <select value={tamano} onChange={e => setTamano(e.target.value)}>
            <option value="S">S</option>
            <option value="M">M</option>
            <option value="L">L</option>
          </select>

          <label>Cantidad</label>
          <div className={styles.counter}>
            <button onClick={() => setCantidad(q => Math.max(1, q-1))}>-</button>
            <span>{cantidad}</span>
            <button onClick={() => setCantidad(q => q+1)}>+</button>
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancel} onClick={onClose}>Cancelar</button>
          <button className={styles.add} onClick={handleAdd}>
            Agregar (${(precioUnit * cantidad).toFixed(2)})
          </button>
        </div>
      </div>
    </div>
  );
}
