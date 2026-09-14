import React from "react";
import "./RhodeSetion.css";

export default function RhodeSection({
  rhodeDetails,
  brand = "iPhone",
  image,
  reverse,
}) {
  // Si no hay rhodeDetails, no renderizar nada
  if (!rhodeDetails) {
    return null;
  }

  const {
    titulo = "Premium Collection",
    material = "High-quality materials",
    perks = "Everyday use",
    fyi = "Designed for excellence",
    imagenDetalle
  } = rhodeDetails;

  // Usar imagenDetalle si está disponible, sino usar image prop
  const displayImage = imagenDetalle || image;

  return (
    <section className="rhode-full-width-section">
      <div className={`rhode-grid-container ${reverse ? "row-reverse" : ""}`}>
        {/* Lado Texto */}
        <div className="rhode-text-content">
          <h2 className="rhode-title-large">{titulo}</h2>
          <div className="rhode-specs-list">
            <div className="rhode-spec-row">
              <span className="spec-label">WORKS WITH:</span>
              <span className="spec-value">Select {brand} models</span>
            </div>
            <div className="rhode-spec-row">
              <span className="spec-label">MADE OF:</span>
              <span className="spec-value">{material}</span>
            </div>
            <div className="rhode-spec-row">
              <span className="spec-label">PERFECT FOR:</span>
              <span className="spec-value">{perks}</span>
            </div>
            <div className="rhode-spec-row">
              <span className="spec-label">FYI:</span>
              <span className="spec-value">{fyi}</span>
            </div>
          </div>
        </div>

        {/* Lado Imagen */}
        <div className="rhode-image-content">
          <img src={displayImage} alt="Product detail" />
        </div>
      </div>
    </section>
  );
}
