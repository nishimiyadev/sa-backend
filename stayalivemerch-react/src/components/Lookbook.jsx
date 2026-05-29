// src/components/Lookbook.jsx
import "./Lookbook.css";

export default function Lookbook({ imagenes, frase }) {
  if (!imagenes || imagenes.length === 0) return null;

  return (
    <section className="lookbook-section">
      <div className="lookbook-grid">
        {/* Imagen 1: Grande (Ocupa media pantalla) */}
        <div className="item item-1">
          <img src={imagenes[0]} alt="Style 1" />
        </div>

        {/* Imagen 2: Cuadrada arriba derecha */}
        <div className="item item-2">
          <img src={imagenes[1]} alt="Style 2" />
        </div>

        {/* Imagen 3: Estrecha abajo */}
        <div className="item item-3">
          <img src={imagenes[2]} alt="Style 3" />
        </div>

        {/* Imagen 4: El bloque central */}
        <div className="item item-4">
          <img src={imagenes[3]} alt="Style 4" />
        </div>

        {/* Bloque de Texto Rosa (Usa la frase de Firebase) */}
        <div className="item item-text">
          <h2>{frase || "FEELING GOOD IS ALWAYS A GOOD LOOK"}</h2>
        </div>

        {/* Imagen 5: Final izquierda */}
        <div className="item item-5">
          <img src={imagenes[4]} alt="Style 5" />
        </div>

        {/* Imagen 6: Final derecha */}
        <div className="item item-6">
          <img src={imagenes[5]} alt="Style 6" />
        </div>
      </div>
    </section>
  );
}
