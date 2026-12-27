import { Link } from "react-router-dom";
import "./BundleSets.css";

export default function BundleSets() {
  return (
    <section className="bundle-container">
      <div className="bundle-content">
        <div className="bundle-text-side">
          <div className="bundle-header">
            <h2 className="bundle-title">Bundle Case Sets</h2>
            <span className="badge-new">NEW</span>
          </div>
          <p className="bundle-description">
            30% de descuento en nuestros conjuntos de fundas para teléfono a
            juego.
          </p>
          <Link to="/packs" className="btn-shop-now">
            SHOP NOW
          </Link>
        </div>

        <div className="bundle-image-side">
          <img
            src="https://i.pinimg.com/736x/10/84/52/108452c2052ff47abf1d09821a2c77ed.jpg"
            alt="Bundle Case Sets"
            className="main-bundle-img"
          />
        </div>
      </div>
    </section>
  );
}
