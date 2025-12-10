import { useState } from "react";
import styles from "./Login.module.css";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [verPassword, setVerPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!data.ok) {
      setIsError(true);
      setMsg(data.msg);
      return;
    }

    setIsError(false);
    setMsg("Inicio de sesión exitoso");

    localStorage.setItem("usuario", JSON.stringify(data.usuario));

    setTimeout(() => {
      if (data.usuario.rol === "barista") {
        navigate("/barista");
      } else {
        navigate("/inicio");
      }
    }, 800);
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>Iniciar sesión</h2>

        {msg && (
          <p className={isError ? styles.error : styles.success}>{msg}</p>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <label>Correo electrónico</label>
          <input
            type="email"
            placeholder="tucorreo@ejemplo.com"
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Contraseña</label>
          <div className={styles.passwordContainer}>
            <input
              type={verPassword ? "text" : "password"}
              placeholder="Ingresa tu contraseña"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span
              className={styles.toggle}
              onClick={() => setVerPassword(!verPassword)}
            >
              {verPassword ? "🙈" : "🐵"}
            </span>
          </div>

          <button className={styles.button}>Iniciar sesión</button>
        </form>

        <p className={styles.bottomText}>
          ¿Aún no tienes cuenta?{" "}
          <Link to="/register" className={styles.link}>
            Crea una aquí
          </Link>
        </p>
      </div>
    </div>
  );
}
