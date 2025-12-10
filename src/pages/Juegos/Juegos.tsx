import { useEffect, useRef, useState } from "react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import styles from "./Juegos.module.css";
import anuncio from "../../imagenes/Anuncio.png";

export default function Juegos() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const userId = usuario.id;

  const [puntos, setPuntos] = useState(0);
  const [view, setView] = useState<"menu"|"trivia"|"memory"|"tap">("menu");

  const META_PUNTOS = 100;
  const progreso = Math.min((puntos / META_PUNTOS) * 100, 100);

  // ===== Obtener puntos desde BD =====
  useEffect(() => {
    fetch(`http://localhost:5050/puntos/${userId}`)
      .then(r => r.json())
      .then(d => setPuntos(d.puntos || 0));
  }, []);

  // ===== Sumar puntos =====
  const sumarPuntos = async (p: number) => {
    await fetch(`http://localhost:5050/puntos/sumar/${userId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ puntos: p })
    });
    setPuntos(prev => prev + p);
  };

  /* ============================================================
     🎯 TRIVIA
     ============================================================ */
  const preguntas = [
    { q: "¿El café proviene originalmente de…?", o: ["Italia", "Etiopía", "Colombia"], c: 1 },
    { q: "¿Qué tipo de café es más concentrado?", o: ["Latte", "Espresso", "Capuccino"], c: 1 },
    { q: "¿Cuál es el proceso de tueste que produce un sabor más fuerte?", o: ["Claro", "Medio", "Oscuro"], c: 2 },
    { q: "¿Cuál es el país con mayor producción de café?", o: ["Brasil", "Vietnam", "Perú"], c: 0 },
    { q: "¿Cuál bebida usa más leche?", o: ["Espresso", "Macchiato", "Latte"], c: 2 },
    { q: "¿Qué método usa filtro de papel?", o: ["Prensa francesa", "V60", "Moka"], c: 1 }
  ];

  const [tIndex, setTIndex] = useState(0);
  const [aciertos, setAciertos] = useState(0);

  const responder = (i: number) => {
    if (i === preguntas[tIndex].c) setAciertos(a => a + 1);

    if (tIndex === preguntas.length - 1) {
      const gano = aciertos + (i === preguntas[tIndex].c ? 1 : 0) === preguntas.length;
      alert(gano ? "¡Ganaste 10 puntos!" : "Fallaste 😢");
      if (gano) sumarPuntos(10);
      setView("menu");
    } else {
      setTIndex(i => i + 1);
    }
  };

  /* ============================================================
     🧠 MEMORIA (con límite de 40 segundos)
     ============================================================ */
  const [cards, setCards] = useState<number[]>([]);
  const [flip, setFlip] = useState<number[]>([]);
  const [match, setMatch] = useState<number[]>([]);
  const [memTime, setMemTime] = useState(40);
  const [memActivo, setMemActivo] = useState(false);

  const iniciarMemoria = () => {
    const base = [1,2,3,4,5,6]; // 6 pares = 12 cartas
    setCards([...base, ...base].sort(() => Math.random() - 0.5));
    setFlip([]);
    setMatch([]);
    setMemTime(40);
    setMemActivo(true);

    const timer = setInterval(() => {
      setMemTime(t => {
        if (t === 1) {
          clearInterval(timer);
          setMemActivo(false);

          alert("⏳ ¡Se acabó el tiempo! No ganaste.");
          setView("menu");
        }
        return t - 1;
      });
    }, 1000);
  };

  const voltear = (i:number) => {
    if (!memActivo || flip.length === 2 || flip.includes(i) || match.includes(i)) return;

    const nuevo = [...flip, i];
    setFlip(nuevo);

    if (nuevo.length === 2) {
      const [a,b] = nuevo;
      if (cards[a] === cards[b]) {
        setMatch(m => [...m, a, b]);
        setFlip([]);

        if (match.length + 2 === cards.length) {
          alert("¡Memoria completada! +10 puntos");
          sumarPuntos(10);
          setView("menu");
        }
      } else {
        setTimeout(() => setFlip([]), 600);
      }
    }
  };

  /* ============================================================
     ⚡ TOQUE RÁPIDO — meta ahora 50 toques
     ============================================================ */
  const META_TOQUES = 50;

  const [tap, setTap] = useState(0);
  const tapRef = useRef(0);

  const [time, setTime] = useState(10);
  const [activo, setActivo] = useState(false);

  const iniciarTap = () => {
    setTap(0);
    tapRef.current = 0;
    setTime(10);
    setActivo(true);

    const timer = setInterval(() => {
      setTime(t => {
        if (t === 1) {
          clearInterval(timer);
          setActivo(false);

          const gano = tapRef.current >= META_TOQUES;

          alert(gano ? "¡Ganaste 10 puntos!" : "Perdiste 😢");
          if (gano) sumarPuntos(10);

          setView("menu");
        }
        return t - 1;
      });
    }, 1000);
  };

  return (
    <>
      <Header />

      <div className={styles.container}>
        
        {/* === PUNTOS + BARRA DE PROGRESO === */}
        <div className={styles.scoreBox}>
          <h2>Tus puntos</h2>
          <p className={styles.puntos}>{puntos}</p>

          <div className={styles.progressContainer}>
            <div className={styles.progressBar} style={{ width: `${progreso}%` }}></div>
          </div>

          <p className={styles.metaText}>
            Te faltan <strong>{META_PUNTOS - puntos}</strong> puntos para tu descuento 🎁
          </p>
        </div>

        {/* === MENU PRINCIPAL === */}
        {view === "menu" && (
          <div className={styles.menuSection}>
            <h3 className={styles.title}>Elige tu minijuego</h3>

            <div className={styles.menu}>
              <button className={styles.btn}
                onClick={() => { setTIndex(0); setAciertos(0); setView("trivia"); }}>
                Trivia del Café ☕
              </button>

              <button className={styles.btn}
                onClick={() => { iniciarMemoria(); setView("memory"); }}>
                Juego de Memoria 🧠
              </button>

              <button className={styles.btn}
                onClick={() => { iniciarTap(); setView("tap"); }}>
                Toca Rápido ⚡
              </button>
            </div>

            <img 
              src={anuncio}
              className={styles.banner}
              alt="Promoción Coffee & Cream"
            />
          </div>
        )}

        {/* === TRIVIA === */}
        {view === "trivia" && (
          <div className={styles.card}>
            <button className={styles.backBtn} onClick={() => setView("menu")}>
              ⬅ Volver
            </button>

            <h3>{preguntas[tIndex].q}</h3>

            {preguntas[tIndex].o.map((opt, i) => (
              <button key={i} className={styles.opcion} onClick={() => responder(i)}>
                {opt}
              </button>
            ))}
          </div>
        )}

        {/* === MEMORIA === */}
        {view === "memory" && (
          <div className={styles.card}>
            <button className={styles.backBtn} onClick={() => setView("menu")}>
              ⬅ Volver
            </button>

            <h3>Tiempo restante: {memTime}s</h3>

            <div className={styles.memoryGrid}>
              {cards.map((n, i) => (
                <div key={i}
                  className={`${styles.memoryCard} 
                              ${flip.includes(i) || match.includes(i) ? styles.show : ""}`}
                  onClick={() => voltear(i)}
                >
                  {(flip.includes(i) || match.includes(i)) && n}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === TAP === */}
        {view === "tap" && (
          <div className={styles.card}>

            <button className={styles.backBtn} onClick={() => setView("menu")}>
              Volver
            </button>

            <h3>
              Tiempo: {time}s — Toques: {tap} / {META_TOQUES} necesarios
            </h3>

            {activo && (
              <div className={styles.tapBox}
                onClick={() => {
                  setTap(t => {
                    tapRef.current = t + 1;
                    return t + 1;
                  });
                }}>
                ¡TOCA!
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}
