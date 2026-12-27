import { useNavigate } from "react-router-dom";
import "./ProdCard.css";

export default function ProductCard({ product, addToCart }) {
  const navigate = useNavigate();

  // Calculamos porcentaje de descuento si tiene precioOriginal
  const tieneDescuento =
    product.precioOriginal &&
    Number(product.precioOriginal) > Number(product.precio);
  const porcentajeOff = tieneDescuento
    ? Math.round(
        ((Number(product.precioOriginal) - Number(product.precio)) /
          Number(product.precioOriginal)) *
          100,
      )
    : null;

  const handleCardClick = () => {
    navigate(`/producto/${product.id}`);
  };

  const handleActionClick = (e) => {
    e.stopPropagation(); // Evita abrir el detalle al tocar el botón
    // Si es Case, Polo, Hoodie o Taza requiere elegir variante -> va al detalle
    const requiereVariante = [
      "Case",
      "Polo",
      "Polos",
      "Hoodie",
      "Baby Tee",
      "Taza",
    ].includes(product.categoria);

    if (requiereVariante || !addToCart) {
      navigate(`/producto/${product.id}`);
    } else {
      addToCart({ ...product, cantidad: 1 });
    }
  };

  return (
    <article className="editorial-card" onClick={handleCardClick}>
      {/* IMAGEN DE FONDO CON ZOOM SUAVE */}
      <img
        src={product.imagen}
        alt={product.nombre}
        className="editorial-card-img"
      />

      {/* DEGRADADO OSCURO INFERIOR PARA QUE EL TEXTO SIEMPRE SE LEA */}
      <div className="editorial-card-gradient" />

      {/* BADGE SUPERIOR DERECHO (Descuento o Badge personalizado) */}
      {(porcentajeOff || product.badge) && (
        <span className="editorial-top-badge">
          {porcentajeOff ? `${porcentajeOff}% OFF` : product.badge}
        </span>
      )}

      {/* CONTENIDO INFERIOR */}
      <div className="editorial-card-content">
        {/* FILA TÍTULO + PÍLDORA DE PRECIO */}
        <div className="editorial-title-row">
          <h3 className="editorial-title">{product.nombre}</h3>
          <span className="editorial-price-pill">
            S/ {Number(product.precio).toFixed(0)}
          </span>
        </div>

        {/* DESCRIPCIÓN CORTA */}
        <p className="editorial-desc">
          {product.descripcion || "Diseño exclusivo StayAlive"}
        </p>

        {/* PÍLDORAS GLASSMORPHISM (Categoría / Stock) */}
        <div className="editorial-pills-row">
          {product.categoria && (
            <span className="editorial-glass-pill">{product.categoria}</span>
          )}
          {product.stock > 0 ? (
            <span className="editorial-glass-pill">{product.stock} left</span>
          ) : (
            <span className="editorial-glass-pill sold-out">Sold out</span>
          )}
        </div>

        {/* BOTÓN PILL BLANCO (Aparece/sube suave en hover en desktop, visible en móvil) */}
        <div className="editorial-btn-wrapper">
          <button
            type="button"
            className="editorial-cta-btn"
            onClick={handleActionClick}
            disabled={product.stock <= 0}
          >
            {product.stock <= 0
              ? "Agotado"
              : [
                    "Case",
                    "Polo",
                    "Polos",
                    "Hoodie",
                    "Baby Tee",
                    "Taza",
                  ].includes(product.categoria)
                ? "Elegir opción"
                : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
