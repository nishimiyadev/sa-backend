import React from "react";
import { Link } from "react-router-dom";
import "./ProductCard.css";

export default function ProductCard({ product, addToCart }) {
  const isOutOfStock = product.stock === 0;

  return (
    <div className="product-card-aesthetic">
      {/* Imagen de fondo principal */}
      <img
        src={product.imagen || "/placeholder.jpg"}
        alt={product.nombre}
        className="card-bg-image"
      />

      {/* Gradiente oscuro para legibilidad del texto */}
      <div className="card-overlay" />

      {/* Badges superiores (Agotado / Descuento / Stock) */}
      <div className="card-top-badges">
        {isOutOfStock ? (
          <span className="badge badge-soldout">Agotado</span>
        ) : (
          product.stock <= 5 && (
            <span className="badge badge-stock">{product.stock} left</span>
          )
        )}
      </div>

      {/* Enlace invisible para hacer toda la tarjeta clickeable */}
      <Link to={`/producto/${product.id}`} className="card-clickable-area" />

      {/* Contenido inferior superpuesto */}
      <div className="card-bottom-content">
        <div className="card-header-info">
          <h3 className="product-title">{product.nombre}</h3>
          <span className="product-price">S/ {product.precio}</span>
        </div>

        {product.descripcion && (
          <p className="product-description-short">{product.descripcion}</p>
        )}

        <button
          onClick={(e) => {
            e.preventDefault();
            addToCart(product);
          }}
          disabled={isOutOfStock}
          className="btn-add-aesthetic"
        >
          {isOutOfStock ? "Agotado" : "Agregar"}
        </button>
      </div>
    </div>
  );
}
