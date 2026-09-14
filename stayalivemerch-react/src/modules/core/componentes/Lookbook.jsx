// src/components/Lookbook.jsx
import "./Lookbook.css";

export default function Lookbook({ imagenes, frase }) {
  if (!imagenes || imagenes.length === 0) return null;

  // Componente interno para el SVG de Instagram y el fondo borroso
  const InstagramOverlay = () => (
    <div className="instagram-overlay">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="instagram-icon"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
      </svg>
    </div>
  );
  return (
    <section className="lookbook-section">
      <div className="lookbook-grid">
        {/* Imagen 1: Grande (Ocupa media pantalla) */}
        <div className="item item-1">
          <img src={imagenes[0]} alt="Style 1" />
          <InstagramOverlay />
        </div>

        {/* Imagen 2: Cuadrada arriba derecha */}
        <div className="item item-2">
          <img src={imagenes[1]} alt="Style 2" />
          <InstagramOverlay />
        </div>

        {/* Imagen 3: Estrecha abajo */}
        <div className="item item-3">
          <img src={imagenes[2]} alt="Style 3" />
          <InstagramOverlay />
        </div>

        {/* Imagen 4: El bloque central */}
        <div className="item item-4">
          <img src={imagenes[3]} alt="Style 4" />
          <InstagramOverlay />
        </div>

        {/* Bloque de Texto Rosa (Usa la frase de Firebase) */}
        <div className="item item-text">
          <h2>{frase || "FEELING GOOD IS ALWAYS A GOOD LOOK"}</h2>
        </div>

        {/* Imagen 5: Final izquierda */}
        <div className="item item-5">
          <img src={imagenes[4]} alt="Style 5" />
          <InstagramOverlay />
        </div>

        {/* Imagen 6: Final derecha */}
        <div className="item item-6">
          <img src={imagenes[5]} alt="Style 6" />
          <InstagramOverlay />
        </div>
      </div>
    </section>
  );
}
