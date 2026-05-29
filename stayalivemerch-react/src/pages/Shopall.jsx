import { useEffect, useState } from "react";
import {
  collection,
  query,
  getDocs,
  limit,
  startAfter,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import "./ShopAll.css";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";

const gridIcons = {
  single: "⬜",
  grid2: "⬛⬛",
  grid3: "⬛⬛⬛",
};

export default function ShopAll({ addToCart }) {
  const [products, setProducts] = useState([]);
  const [lastVisible, setLastVisible] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeGrid, setActiveGrid] = useState("grid3"); // Estado para los filtros de vista

  const fetchProducts = async (isLoadMore = false) => {
    setLoading(true);
    try {
      let q;
      const baseQuery = query(
        collection(db, "productos"),
        orderBy("createdAt", "desc"),
        limit(12),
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
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="shop-all-page">
      <header className="sale-header">
        <h1 className="sale-title">EXPLORE ALL</h1>
        <div className="sale-controls-bar">
          <button className="filter-btn">
            <span>☰</span> FILTERS
          </button>

          <div className="grid-options">
            {Object.entries(gridIcons).map(([key, icon]) => (
              <span
                key={key}
                onClick={() => setActiveGrid(key)}
                className={`grid-icon ${activeGrid === key ? "active" : ""}`}
              >
                {icon}
              </span>
            ))}
          </div>
        </div>
      </header>

      <main className="pinterest-container">
        {/* La clase cambia dinámicamente según el filtro seleccionado */}
        <div className={`pinterest-grid ${activeGrid}`}>
          {products.map((producto) => (
            <div key={producto.id} className="pinterest-item">
              <ProductCard product={producto} addToCart={addToCart} />
            </div>
          ))}
        </div>

        {lastVisible && (
          <div className="view-more-wrap">
            <button
              className="view-more-btn"
              onClick={() => fetchProducts(true)}
              disabled={loading}
            >
              {loading ? "CARGANDO..." : "SHOW MORE"}
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
