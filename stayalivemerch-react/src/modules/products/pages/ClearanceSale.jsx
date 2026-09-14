import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  limit,
  startAfter,
} from "firebase/firestore";
import { db } from "../../../firebaseConfig";
import "./ClearanceSale.css";
import Footer from "../../core/componentes/Footer";
// Mapeo de iconos de cuadrícula (puedes usar imágenes o emojis)
const gridIcons = {
  single: "⬜",
  grid2: "⬛⬛\n⬛⬛",
  grid3: "⬛⬛⬛\n⬛⬛⬛\n⬛⬛⬛",
};

export default function ClearanceSale() {
  const [products, setProducts] = useState([]);
  const [lastVisible, setLastVisible] = useState(null); // Para paginación
  const [loading, setLoading] = useState(true);

  // 1. Cargar productos en oferta desde Firestore (Imagen 10)
  const fetchProducts = async (isLoadMore = false) => {
    setLoading(true);
    let q;
    const baseQuery = query(
      collection(db, "productos"),
      where("esOferta", "==", true),
      limit(6),
    );

    if (isLoadMore && lastVisible) {
      q = query(baseQuery, startAfter(lastVisible));
    } else {
      q = baseQuery;
    }

    const querySnapshot = await getDocs(q);
    const newProducts = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setLastVisible(querySnapshot.docs[querySnapshot.docs.length - 1]);
    setProducts((prev) =>
      isLoadMore ? [...prev, ...newProducts] : newProducts,
    );
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="clearance-sale-page">
      {/* SECCIÓN 1: ENCABEZADO Y FILTROS (Imagen 9) */}
      <header className="sale-header">
        <h1 className="sale-title">CLEARANCE SALE</h1>
        <div className="sale-controls-bar">
          <button className="filter-btn">
            <span>☰</span> All Products
          </button>
          <div className="grid-options">
            {Object.entries(gridIcons).map(([key, icon]) => (
              <span
                key={key}
                className={`grid-icon ${key === "grid2" ? "active" : ""}`}
              >
                {icon}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* SECCIÓN 2: CUADRÍCULA DE PRODUCTOS (Imagen 10) */}
      <main className="product-grid-container">
        <div className="product-grid">
          {products.map((product) => (
            <div key={product.id} className="product-sale-card">
              <img
                src={product.imagen}
                alt={product.nombre}
                className="sale-card-img"
              />
              {product.badgedesign && (
                <span className="design-badge">{product.badgedesign}</span>
              )}
              <div className="sale-card-info">
                <div className="rating-row">
                  {Number(product.rating).toFixed(1)} ★{" "}
                  <span>({product.reviews} Reviews)</span>
                </div>
                <h3 className="sale-product-name">{product.nombre}</h3>
                <p className="sale-product-price">
                  S/ {Number(product.precio).toFixed(2)}
                </p>
                {product.esBogo && (
                  <span className="bogo-tag">BUY 1 GET 1 FREE</span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* BOTÓN "VIEW MORE" (Imagen 10) */}
        {lastVisible && (
          <div className="view-more-wrap">
            <button
              className="view-more-btn"
              onClick={() => fetchProducts(true)}
              disabled={loading}
            >
              {loading ? "CARGANDO..." : "VIEW MORE"}
            </button>
          </div>
        )}

        {/* TEXTO SEO INFERIOR (Imagen 10) */}
        <p className="sale-footer-text">
          Are you looking for the highest quality but cheap phone cases for your
          Galaxy or iPhone? If so, you have come to the right place. This is
          your last chance to get these discounted iPhone and Galaxy phone
          cases, marked down to bring you the best value for your buck! Choose
          from some of the hottest styles but pay only a fraction of the price!
          Plus you get the same shock-proof technology and high level of
          protection that Velvet Caviar is famous for. At such a great deal, why
          not get 2! Cases available for the iPhone 6, 6s plus, 7, 8, X, Samsung
          Galaxy, and even Note devices.
        </p>
      </main>

      {/* SECCIÓN 3: WHAT MAKES US (Imagen 11) */}
      <section>
        <div className="makes-us-content">
          <h2 className="makes-us-title">What Makes Us</h2>
          <div className="makes-us-grid">
            {/* Tarjeta 1 */}
            <div className="makes-us-card">
              <img
                src="/makes-us-1.jpg"
                alt="Pretty yet Protective"
                className="makes-card-img"
              />
              <h3>Pretty Yet Protective</h3>
              <p>
                Our cases were invented at the intersection of fashion and
                function. With 200+ Styles featuring premium protective
                features. We're talking 10ft Drop Tested, MagSafe Compatible,
                and Anti-Microbial Coating just to name a few.
              </p>
              <div className="case-shown-row">
                <img
                  src="/thumb-card-1.png"
                  alt="Thumb"
                  className="thumb-case"
                />
                It Girl Leopard iPhone Case{" "}
                <a href="#" className="shop-link">
                  SHOP
                </a>
              </div>
            </div>
            {/* Tarjeta 2 */}
            <div className="makes-us-card">
              <img
                src="/makes-us-2.jpg"
                alt="Accessorize in Style"
                className="makes-card-img"
              />
              <h3>Accessorize In Style</h3>
              <p>
                What makes us different? Each of our cases is launched with a
                full suite of Matching MagSafe Accessories. Switch it up in a
                snap with our MagSafe Grip Rings, Wallets, Wireless Chargers,
                Suction Mounts + MORE!
              </p>
              <div className="case-shown-row">
                <img
                  src="/thumb-card-2.png"
                  alt="Thumb"
                  className="thumb-case"
                />
                Pink Sugar iPhone Case{" "}
                <a href="#" className="shop-link">
                  SHOP
                </a>
              </div>
            </div>
            {/* Tarjeta 3 */}
            <div className="makes-us-card">
              <img
                src="/makes-us-3.jpg"
                alt="Stand Out With A Statement"
                className="makes-card-img"
              />
              <h3>Stand Out With A Statement</h3>
              <p>
                Velvet Caviar is Female Founded and based in the fashion capital
                of the world, New York City. Each of our cases are designed to
                make you stand out from the crowd in every style, from dazzling
                crystals to neutral and chic.
              </p>
              <div className="case-shown-row">
                <img
                  src="/thumb-card-3.png"
                  alt="Thumb"
                  className="thumb-case"
                />
                Sweet Cherry iPhone Case{" "}
                <a href="#" className="shop-link">
                  SHOP
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
