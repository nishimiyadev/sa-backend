import { useState, useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebaseConfig";
import { collection, query, where, getDocs, limit } from "firebase/firestore";
import "./SearchBar.css";

export default function SearchBar() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("recent_searches") || "[]");
    setRecentSearches(saved);
  }, []);

  // EFECTO PARA CERRAR AL HACER CLIC FUERA
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Si el clic NO fue dentro del contenedor del buscador, cerramos
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsExpanded(false);
        setSearchTerm(""); // Opcional: limpiar la búsqueda al cerrar
      }
    };

    if (isExpanded) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isExpanded]);

  useEffect(() => {
    if (searchTerm.trim().length < 1) {
      setResults([]);
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      try {
        const productsRef = collection(db, "productos");
        const q = query(
          productsRef,
          where("nombre", ">=", searchTerm),
          where("nombre", "<=", searchTerm + "\uf8ff"),
          limit(6),
        );
        const querySnapshot = await getDocs(q);
        const items = [];
        querySnapshot.forEach((doc) =>
          items.push({ id: doc.id, ...doc.data() }),
        );
        setResults(items);
      } catch (error) {
        console.error("Error buscando:", error);
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleProductClick = (product) => {
    // Guardamos objeto completo (texto e imagen) para que sea escalable
    const newRecentItem = {
      text: product.nombre,
      img: product.imagen,
      id: product.id,
    };
    const newRecent = [
      newRecentItem,
      ...recentSearches.filter((i) => i.text !== product.nombre),
    ].slice(0, 6);

    setRecentSearches(newRecent);
    localStorage.setItem("recent_searches", JSON.stringify(newRecent));
    navigate(`/producto/${product.id}`);
    setIsExpanded(false);
    setSearchTerm("");
  };

  return (
    <div
      className={`search-logic-wrapper ${isExpanded ? "is-active" : ""}`}
      ref={containerRef}
    >
      <div className="search-bar-container" onClick={() => setIsExpanded(true)}>
        <Search className="search-icon-main" size={20} />
        <input
          type="text"
          placeholder="Buscar"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input-field"
        />
        {isExpanded && (
          <X
            className="close-search"
            size={20}
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(false);
              setSearchTerm("");
            }}
          />
        )}
      </div>

      {isExpanded && (
        <div className="search-dropdown-pinterest">
          <div className="search-inner-content">
            {searchTerm.length === 0 ? (
              <div className="recent-section">
                <h4 className="section-title">Búsquedas recientes</h4>
                <div className="recent-pinterest-grid">
                  {recentSearches.map((item, index) => (
                    <div
                      key={index}
                      className="recent-card-item"
                      onClick={() => navigate(`/producto/${item.id}`)}
                    >
                      <div className="recent-img-box">
                        <img src={item.img} alt={item.text} />
                      </div>
                      <span className="recent-text">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="results-section">
                {results.map((product) => (
                  <div
                    key={product.id}
                    className="result-item-line"
                    onClick={() => handleProductClick(product)}
                  >
                    <Search size={16} className="suggest-icon" />
                    <span className="product-name-suggest">
                      {product.nombre}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
