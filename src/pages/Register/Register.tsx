import { useState } from "react";
import styles from "./Register.module.css";
import { Link } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validarEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validarPassword = (pass: string) => {
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    return regex.test(pass);
  };

  const formatearTelefono = (valor: string) => {
    let numbers = valor.replace(/\D/g, "");
    if (numbers.length > 10) numbers = numbers.slice(0, 10);

    if (numbers.length >= 7) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3, 6)}-${numbers.slice(6)}`;
    }
    if (numbers.length >= 4) {
      return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    }
    return numbers;
  };

  const validarTelefono = (valor: string) => {
    const regex = /^\d{3}-\d{3}-\d{4}$/;
    return regex.test(valor);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;
    if (name === "phone") value = formatearTelefono(value);

    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    if (!validarEmail(form.email)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    if (!validarPassword(form.password)) {
      setError(
        "La contraseña debe tener mínimo 8 caracteres, incluir mayúscula, minúscula, número y símbolo."
      );
      return;
    }

    if (!validarTelefono(form.phone)) {
      setError("Ingresa un número de teléfono válido (Ej: 300-123-4567).");
      return;
    }

    setCargando(true);

    try {
      const res = await fetch("/auth/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.msg || "Ocurrió un error. Intenta de nuevo.");
      } else {
        setMensaje("🎉 ¡Registro exitoso! Ya puedes iniciar sesión.");
      }
    } catch (_) {
      setError("No se pudo conectar con el servidor.");
    }

    setCargando(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>Crear cuenta</h2>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label>Nombre completo</label>
          <input
            name="fullName"
            onChange={handleChange}
            value={form.fullName}
            required
          />

          <label>Correo electrónico</label>
          <input
            name="email"
            type="email"
            onChange={handleChange}
            value={form.email}
            required
          />

          <label>Contraseña</label>
          <div className={styles.passBox}>
            <input
              type={showPass ? "text" : "password"}
              name="password"
              onChange={handleChange}
              value={form.password}
              placeholder="Mínimo 8 caracteres"
              required
            />
            <button
              type="button"
              className={styles.verBtn}
              onClick={() => setShowPass(!showPass)}
            >
              {showPass ? "🙈" : "🐵"}
            </button>
          </div>

          <label>Teléfono</label>
          <input
            name="phone"
            onChange={handleChange}
            value={form.phone}
            maxLength={12}
            placeholder="300-123-4567"
            required
          />

          <button className={styles.button} disabled={cargando}>
            {cargando ? "Registrando..." : "Registrarme"}
          </button>
        </form>

        {error && <p className={styles.error}>{error}</p>}
        {mensaje && <p className={styles.success}>{mensaje}</p>}

        <p className={styles.bottomText}>
          ¿Ya tienes cuenta? <Link to="/">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
