import { useEffect, useState } from "react";
import { collection, query, getDocs, orderBy } from "firebase/firestore";
import { db } from "../../../firebaseConfig";
import "./ShopAll.css";
import Footer from "../../core/componentes/Footer";
import ProductCard from "../components/ProductCard";

export default function ShopAll({ addToCart }) {
  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // CORRECCIÓN: La columna lateral de filtros ahora inicia CERRADA por defecto
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // CORRECCIÓN: Todas las subsecciones de filtros inician COLAPSADAS (marcado en rojo en tu imagen)
  const [openFilterSection, setOpenFilterSection] = useState(null);

  const [selectedFilters, setSelectedFilters] = useState({
    productType: [],
    brand: [],
    color: [],
    size: [],
    availability: [],
  });
  const [sortBy, setSortBy] = useState("Destacados");

  // --- ESTADOS PARA PAGINACIÓN ---
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  const filterOptions = {
    "Tipo de Producto": [
      "Accesorios",
      "Bolsos",
      "Denim",
      "Vestidos",
      "Tarjetas de Regalo",
      "Chaquetas",
      "Joyería",
      "Tops tejidos",
      "Pantalones",
      "Zapatos",
    ],
    Marca: ["LISA SAYS GAH", "Lazy Oaf", "The Marías"],
    Color: ["Rojo", "Blanco", "Azul", "Verde", "Rosado", "Negro"],
    Talla: ["XS", "S", "M", "L", "XL"],
    Disponibilidad: ["En Stock", "Agotado"],
  };

  useEffect(() => {
    const fetchAllProducts = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, "productos"),
          orderBy("createdAt", "desc"),
        );
        const querySnapshot = await getDocs(q);
        const fetched = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setAllProducts(fetched);
        setFilteredProducts(fetched);
      } catch (error) {
        console.error("Error al traer productos:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllProducts();
  }, []);

  // Filtrado y Ordenamiento Numérico Funcional
  useEffect(() => {
    let result = [...allProducts];

    if (selectedFilters.productType.length > 0) {
      result = result.filter((p) =>
        selectedFilters.productType.includes(p.category || p.type),
      );
    }
    if (selectedFilters.brand.length > 0) {
      result = result.filter((p) => selectedFilters.brand.includes(p.brand));
    }
    if (selectedFilters.color.length > 0) {
      result = result.filter((p) => selectedFilters.color.includes(p.color));
    }
    if (selectedFilters.size.length > 0) {
      result = result.filter((p) =>
        p.sizes?.some((s) => selectedFilters.size.includes(s)),
      );
    }
    if (selectedFilters.availability.length > 0) {
      result = result.filter((p) => {
        const estado = p.stock > 0 ? "En Stock" : "Agotado";
        return selectedFilters.availability.includes(estado);
      });
    }

    const parsePrice = (priceVal) => {
      if (typeof priceVal === "number") return priceVal;
      if (!priceVal) return 0;
      const sanitized = String(priceVal).replace(/[S\/,\s]/g, "");
      return parseFloat(sanitized) || 0;
    };

    if (sortBy === "Precio, menor a mayor" || sortBy === "Price, low to high") {
      result.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
    } else if (
      sortBy === "Precio, mayor a menor" ||
      sortBy === "Price, high to low"
    ) {
      result.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
    } else if (
      sortBy === "Alfabéticamente, A-Z" ||
      sortBy === "Alphabetically, A-Z"
    ) {
      result.sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || "")),
      );
    } else if (
      sortBy === "Alfabéticamente, Z-A" ||
      sortBy === "Alphabetically, Z-A"
    ) {
      result.sort((a, b) =>
        String(b.name || "").localeCompare(String(a.name || "")),
      );
    } else if (
      sortBy === "Fecha, viejo a nuevo" ||
      sortBy === "Date, old to new"
    ) {
      result.sort(
        (a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0),
      );
    } else if (
      sortBy === "Fecha, nuevo a viejo" ||
      sortBy === "Date, new to old" ||
      sortBy === "Destacados" ||
      sortBy === "Featured"
    ) {
      result.sort(
        (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
      );
    }

    setFilteredProducts(result);
    setCurrentPage(1);
  }, [selectedFilters, sortBy, allProducts]);

  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct,
  );
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const handleCheckboxChange = (sectionKey, option) => {
    setSelectedFilters((prev) => {
      const currentSection = prev[sectionKey];
      const updatedSection = currentSection.includes(option)
        ? currentSection.filter((item) => item !== option)
        : [...currentSection, option];
      return { ...prev, [sectionKey]: updatedSection };
    });
  };

  const getSectionKey = (title) => {
    const keys = {
      "Tipo de Producto": "productType",
      Marca: "brand",
      Color: "color",
      Talla: "size",
      Disponibilidad: "availability",
    };
    return keys[title];
  };

  return (
    <div className="shop-all-page">
      {/* 1. HERO BANNER */}
      <section className="hero-banner">
        <img
          src="https://placehold.co/1800x600/d8d8d8/222222?text=STAYALIVE+PACKS+COLLECTION"
          alt="Packs Banner"
          className="banner-image"
        />
        <div className="banner-overlay">
          <h1>
            One of <span>EVERYTHING</span> really good.
          </h1>
        </div>
      </section>

      <div className="shop-center-container">
        <h1 className="shop-all-title">✨ Explora Todo ✨</h1>

        <div className="shop-controls-bar">
          <button
            className={`filter-trigger-btn ${isSidebarOpen ? "active" : ""}`}
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <svg
              className="filter-custom-icon"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4 6H20M4 12H14M4 18H9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <circle cx="14" cy="12" r="1.5" fill="currentColor" />
              <circle cx="9" cy="18" r="1.5" fill="currentColor" />
              <circle cx="18" cy="6" r="1.5" fill="currentColor" />
            </svg>
            <span>Filtros</span>
          </button>

          <div className="sort-container">
            <label>Ordenar por:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="Featured">Destacados</option>
              <option value="Alphabetically, A-Z">Alfabéticamente, A-Z</option>
              <option value="Alphabetically, Z-A">Alfabéticamente, Z-A</option>
              <option value="Price, low to high">Precio, menor a mayor</option>
              <option value="Price, high to low">Precio, mayor a menor</option>
              <option value="Date, old to new">Fecha, viejo a nuevo</option>
              <option value="Date, new to old">Fecha, nuevo a viejo</option>
            </select>
          </div>
        </div>

        {/* El diseño grid se adapta dinámicamente si la barra está abierta o cerrada */}
        <div
          className={`shop-main-layout ${!isSidebarOpen ? "sidebar-hidden" : ""}`}
        >
          <aside className="filters-sidebar">
            {Object.entries(filterOptions).map(([title, options]) => {
              const sectionKey = getSectionKey(title);
              const isOpen = openFilterSection === title;

              return (
                <div
                  key={title}
                  className={`filter-accordion-group ${isOpen ? "is-open" : ""}`}
                >
                  <div
                    className="filter-accordion-header"
                    onClick={() => setOpenFilterSection(isOpen ? null : title)}
                  >
                    <span>{title}</span>
                    <span className="accordion-arrow"></span>
                  </div>

                  <div className="filter-accordion-content">
                    <div className="filter-options-list">
                      {options.map((option) => (
                        <label key={option} className="custom-checkbox-label">
                          <input
                            type="checkbox"
                            checked={selectedFilters[sectionKey].includes(
                              option,
                            )}
                            onChange={() =>
                              handleCheckboxChange(sectionKey, option)
                            }
                          />
                          <span className="checkbox-box"></span>
                          <span className="checkbox-text">{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </aside>

          <main className="products-display-area">
            {loading ? (
              <div className="shop-loading">Cargando catálogo...</div>
            ) : currentProducts.length === 0 ? (
              <div className="shop-empty">No se encontraron productos.</div>
            ) : (
              <div className="shop-products-grid">
                {currentProducts.map((producto) => (
                  <div key={producto.id} className="product-grid-item">
                    <ProductCard product={producto} addToCart={addToCart} />
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>

        {/* CORRECCIÓN: Ubicación fija y estructurada de la paginación dentro del flujo normal */}
        {totalPages > 1 && !loading && (
          <div className="shop-pagination-container">
            <div className="shop-pagination">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="pagination-arrow-btn"
              >
                ← Anterior
              </button>

              <div className="pagination-numbers">
                {[...Array(totalPages)].map((_, i) => (
                  <span
                    key={i}
                    className={`page-num ${currentPage === i + 1 ? "active-page" : ""}`}
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </span>
                ))}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="pagination-arrow-btn"
              >
                Siguiente →
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="shop-fullwidth-footer-trigger">
        <Footer />
      </div>
    </div>
  );
}
