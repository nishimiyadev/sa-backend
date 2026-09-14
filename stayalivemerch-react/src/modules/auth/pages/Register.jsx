// src/pages/Register.jsx
import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../../firebaseConfig";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";
import {
  GoogleIcon,
  TwitterIcon,
} from "@/modules/auth/componentes/SocialIcons";
import styles from "@/modules/auth/pages/Register.module.css";
export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "usuarios", res.user.uid), {
        nombre: name,
        correo: email,
        rol: "cliente",
      });
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("Error al registrarse. Inténtalo de nuevo.");
    }
  };

  return (
    <div className={styles.authBody}>
      <div className={styles.authCard}>
        {/* Formulario a la Izquierda */}
        <div className={styles.formContainer}>
          <div className={styles.brand}>
            <svg
              className={styles.brandIcon}
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="currentColor"
            >
              <path d="M12 2L2 22h20L12 2zm0 4.83L18.17 19H5.83L12 6.83z" />
            </svg>
            <span>Stayalive UI</span>
          </div>

          <h2 className={styles.title}>Crear una cuenta</h2>
          <p className={styles.subtitle}>
            Comencemos con tu cuenta en Stayalive.
          </p>

          <form onSubmit={handleRegister} className={styles.form}>
            <div className={styles.inputGroup}>
              <label>Nombre</label>
              <input
                type="text"
                placeholder="Ingresa tu nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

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
                placeholder="Crea una contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className={styles.btnPrimary}>
              Crear cuenta
            </button>

            <button type="button" className={styles.btnSocial}>
              <GoogleIcon /> Registrarse con Google
            </button>

            <button type="button" className={styles.btnSocial}>
              <TwitterIcon /> Registrarse con Twitter
            </button>
          </form>

          {error && <p className={styles.errorMsg}>{error}</p>}

          <p className={styles.footerText}>
            ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </div>

        {/* Panel de Imagen Completo a la Derecha */}
        <div className={styles.imageContainer}>
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1000&auto=format&fit=crop"
            alt="Stayalive Modelo"
            className={styles.sideImg}
          />
          <div className={styles.imageOverlay}>
            <p className={styles.quote}>
              "Stayalive se convirtió en un pilar esencial para nuestra
              identidad; la calidad y el diseño superaron completamente nuestras
              expectativas."
            </p>
            <span className={styles.author}>Amélie Laurent</span>
            <span className={styles.role}>Fundadora, Sisyphus</span>

            <div className={styles.sliderArrows}>
              <button className={styles.arrowBtn}>←</button>
              <button className={styles.arrowBtn}>→</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
