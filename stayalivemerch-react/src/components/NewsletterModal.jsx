import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import "./NewsletterModal.css";

export default function NewsletterModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    // Verificar si el usuario ya cerró o completó el modal antes
    const hasSeenModal = localStorage.getItem("hasSeenNewsletterModal");

    if (!hasSeenModal) {
      // Aparece automáticamente después de 3 segundos
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    // Guardar para no volver a mostrarlo en la sesión actual
    localStorage.setItem("hasSeenNewsletterModal", "true");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;

    // Aquí conectarías con Firebase o tu servicio de correo
    console.log("Email suscrito:", email);
    setSubmitted(true);

    setTimeout(() => {
      handleClose();
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="pink-modal-overlay">
      <div className="pink-modal-card">
        {/* Botón para cerrar */}
        <button onClick={handleClose} className="pink-modal-close">
          <X size={20} />
        </button>

        {/* Lado Izquierdo: Imagen promocional */}
        <div className="pink-modal-image-container">
          <img
            src="https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=800&auto=format&fit=crop"
            alt="Descuento especial"
            className="pink-modal-image"
          />
          <div className="pink-modal-badge">15% OFF</div>
        </div>

        {/* Lado Derecho: Formulario e Información */}
        <div className="pink-modal-content">
          <span className="pink-modal-subtitle">¡OFERTA EXCLUSIVA!</span>
          <h2 className="pink-modal-title">Consigue 15% de descuento</h2>
          <p className="pink-modal-description">
            Suscríbete a nuestro boletín y recibe tu código promocional directo
            en tu correo para tu primera compra.
          </p>

          {submitted ? (
            <div className="pink-modal-success">
              🎉 ¡Gracias! Revisa tu correo para usar tu 15% OFF.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="pink-modal-form">
              <input
                type="email"
                placeholder="Ingresa tu e-mail aquí..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pink-modal-input"
              />
              <button type="submit" className="pink-modal-btn">
                OBTENER MI 15% OFF
              </button>
            </form>
          )}

          <p className="pink-modal-footer-text">
            * No enviamos spam. Puedes desuscribirte cuando quieras.
          </p>
        </div>
      </div>
    </div>
  );
}
