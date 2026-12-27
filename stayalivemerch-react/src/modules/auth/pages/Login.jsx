// src/pages/Login.jsx
import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../../firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";
import { GoogleIcon, AppleIcon, TwitterIcon } from "../componentes/SocialIcons";
import styles from "./Auth.module.css";

// COMPONENTE PRINCIPAL
export default function Login() {
  //sta2
  // crea una variable llamada email para guardar datos
  //crea una fncion llamada setemail para cambiar esos datos en el futuro
  //dale el valor inicial de un string vacio
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
      const ref = doc(db, "usuarios", res.user.uid);
      const snap = await getDoc(ref);
      const rol = snap.exists() ? snap.data().rol : "cliente";

      rol === "admin" ? navigate("/dashboard") : navigate("/");
    } catch (err) {
      console.error(err);
      setError("Credenciales incorrectas o el usuario no existe.");
    }
  };

  return (
    <div className={styles.authBody}>
      <div className={styles.authCard}>
        <div className={styles.imageContainer}>
          <img
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000&auto=format&fit=crop"
            alt="Arte Stayalive"
            className={styles.sideImg}
          />
        </div>

        <div className={styles.formContainer}>
          <div className={styles.header}>
            <div className={styles.brand}>
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="currentColor"
              >
                <path d="M12 2L2 22h20L12 2zm0 4.83L18.17 19H5.83L12 6.83z" />
              </svg>
              <span>Stayalive</span>
            </div>
            <h2 className={styles.title}>Inicia sesión en tu cuenta</h2>
            <p className={styles.subtitle}>
              ¡Bienvenido de nuevo! Ingresa tus datos para acceder.
            </p>
          </div>

          <form onSubmit={handleLogin} className={styles.form}>
            <div className={styles.inputGroup}>
              <label>Correo Electrónico</label>
              <input
                type="email"
                placeholder="Ingresa tu correo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label>Contraseña</label>
              <input
                type="password"
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className={styles.formActions}>
              <label className={styles.remember}>
                <input type="checkbox" />
                <span>Recordar sesión</span>
              </label>
              <a href="#" className={styles.forgotPass}>
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            <button type="submit" className={styles.btnPrimary}>
              Iniciar Sesión
            </button>
          </form>

          {error && <p className={styles.errorMsg}>{error}</p>}

          <div className={styles.divider}>
            <span>O continúa con</span>
          </div>

          <div className={styles.socialActions}>
            <button type="button" className={styles.btnSocial}>
              <AppleIcon /> Iniciar sesión con Apple
            </button>
            <button type="button" className={styles.btnSocial}>
              <GoogleIcon /> Iniciar sesión con Google
            </button>
          </div>

          <p className={styles.footerText}>
            ¿Eres nuevo aquí? <Link to="/register">Crear cuenta</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
