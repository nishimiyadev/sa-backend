import React from "react";
import "./RhodeSetion.css";

export default function RhodeSection({
  rhodeDetails,
  categoria = "",
  brand = "iPhone",
  tallas = [],
  colores = [],
  image,
  reverse = false,
}) {
  if (!rhodeDetails) {
    return null;
  }

  const {
    titulo = "Premium Collection",
    material = "High-quality materials",
    perks = "Everyday use",
    fyi = "Designed for excellence",
    imagenDetalle,
  } = rhodeDetails;

  const displayImage = imagenDetalle || image;
  const catNorm = categoria.toString().trim().toLowerCase();

  // Etiqueta y valor dinámico según la categoría del producto
  const getPrimarySpec = () => {
    if (catNorm.includes("case")) {
      return {
        label: "WORKS WITH:",
        value: `Select ${brand} models`,
      };
    }
    if (["polo", "polos", "hoodie", "hoodies", "baby tee"].includes(catNorm)) {
      return {
        label: "AVAILABLE SIZES:",
        value: tallas.length > 0 ? tallas.join(" · ") : "S · M · L · XL",
      };
    }
    if (catNorm.includes("taza") || catNorm.includes("tote")) {
      return {
        label: colores.length > 0 ? "COLORS:" : "EDITION:",
        value: colores.length > 0 ? colores.join(" · ") : "StayAlive Original",
      };
    }
    if (catNorm.includes("pack")) {
      return {
        label: "SET TYPE:",
        value: "Curated Bundle · Limited Drop",
      };
    }
    return {
      label: "COLLECTION:",
      value: categoria || "StayAlive Merch",
    };
  };

  const primarySpec = getPrimarySpec();

  return (
    <section className="rhode-full-width-section">
      <div className={`rhode-grid-container ${reverse ? "row-reverse" : ""}`}>
        {/* Lado Texto */}
        <div className="rhode-text-content">
          <h2 className="rhode-title-large">{titulo}</h2>
          <div className="rhode-specs-list">
            <div className="rhode-spec-row">
              <span className="spec-label">{primarySpec.label}</span>
              <span className="spec-value">{primarySpec.value}</span>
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
          {displayImage && <img src={displayImage} alt={titulo} />}
        </div>
      </div>
    </section>
  );
}
