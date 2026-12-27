import React, { useState, useEffect, useMemo } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { useNavigate, useParams } from "react-router-dom";
import { db } from "@/firebaseConfig";
import ProductCard from "@/modules/products/components/ProdCard";
import "./Packs.css";

const CATEGORIES = [
  { id: "destacados", label: "DESTACADOS", slug: "destacados" },
  { id: "case", label: "CASE", slug: "case" },
  { id: "polo", label: "POLO", slug: "polo" },
  { id: "hoodie", label: "HOODIE", slug: "hoodie" },
  { id: "taza", label: "TAZA", slug: "taza" },
  { id: "tote-bag", label: "TOTEBAG", slug: "tote-bag" },
  { id: "pack", label: "PACK", slug: "pack" },
  { id: "accesorios", label: "ACCESORIOS", slug: "accesorios" },
];

const normalize = (val = "") =>
  val
    .toString()
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export default function PacksPage({ addToCart }) {
  const { categoria, slug } = useParams();
  const navigate = useNavigate();

  const [productos, setProductos] = useState([]);
  const [destacadosIds, setDestacadosIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  // Si entras por /packs sin parámetro, usa "pack"; si entras por /coleccion/case, usa "case"
  const activeCategory = useMemo(() => {
    const param = normalize(slug || categoria || "pack");
    if (param.includes("hoodie") || param.includes("polera")) return "hoodie";
    if (param.includes("case")) return "case";
    if (param.includes("polo")) return "polo";
    if (param.includes("taza")) return "taza";
    if (param.includes("totebag")) return "tote-bag";
    if (param.includes("accesori")) return "accesorios";
    if (param.includes("destacad")) return "destacados";
    if (param.includes("pack") || param.includes("set")) return "pack";
    const match = CATEGORIES.find((c) => c.id === param || c.slug === param);
    return match ? match.id : "pack";
  }, [categoria, slug]);

  useEffect(() => {
    let isMounted = true;

    const cargarDatos = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        const qProductos = query(
          collection(db, "productos"),
          where("activo", "==", true),
        );

        const [snapProductos, snapDestacados] = await Promise.all([
          getDocs(qProductos),
          getDoc(doc(db, "configuracion", "destacados")),
        ]);

        if (!isMounted) return;

        setProductos(
          snapProductos.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          })),
        );

        if (snapDestacados.exists()) {
          setDestacadosIds(snapDestacados.data().productIds || []);
        }
      } catch (error) {
        console.error("Error cargando productos:", error);
        if (isMounted) {
          setErrorMsg("No se pudieron cargar los productos. Intenta recargar.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    cargarDatos();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectCategory = (cat) => {
    if (cat.id === "pack") {
      navigate("/packs");
    } else {
      navigate(`/categoria/${cat.slug}`);
    }
  };

  const productosVisibles = useMemo(() => {
    let base = [];

    if (activeCategory === "destacados") {
      if (destacadosIds.length > 0) {
        base = destacadosIds
          .map((id) => productos.find((p) => p.id === id))
          .filter(Boolean);
      } else {
        base = productos.filter((p) => normalize(p.categoria) === "pack");
      }
    } else if (activeCategory === "case") {
      base = productos.filter((p) => {
        const cat = normalize(p.categoria);
        return cat === "case" || cat === "cases";
      });
    } else if (activeCategory === "polo") {
      base = productos.filter((p) => {
        const cat = normalize(p.categoria);
        return cat === "polo" || cat === "polos";
      });
    } else if (activeCategory === "taza") {
      base = productos.filter((p) => {
        const cat = normalize(p.categoria);
        return cat === "taza" || cat === "tazas";
      });
    } else if (activeCategory === "tote-bag") {
      base = productos.filter((p) => {
        const cat = normalize(p.categoria);
        return (
          cat === "tote bag" ||
          cat === "tote-bag" ||
          cat === "totebag" ||
          cat === "tote bags"
        );
      });
    } else if (activeCategory === "pack") {
      base = productos.filter((p) => {
        const cat = normalize(p.categoria);
        return cat === "pack" || cat === "packs";
      });
    } else if (activeCategory === "accesorios") {
      base = productos.filter((p) => {
        const cat = normalize(p.categoria);
        return [
          "accesorio",
          "accesorios",
          "sticker",
          "stickers",
          "llavero",
          "llaveros",
        ].includes(cat);
      });
    } else if (activeCategory === "hoodie") {
      base = productos.filter((p) => {
        const cat = normalize(p.categoria);
        return (
          cat === "hoodie" ||
          cat === "hoodies" ||
          cat === "polera" ||
          cat === "poleras"
        );
      });
    }

    const ordenados = [...base];
    if (sortBy === "price-low") {
      ordenados.sort((a, b) => Number(a.precio || 0) - Number(b.precio || 0));
    } else if (sortBy === "price-high") {
      ordenados.sort((a, b) => Number(b.precio || 0) - Number(a.precio || 0));
    } else if (sortBy === "newest") {
      ordenados.sort(
        (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
      );
    }

    return ordenados;
  }, [productos, destacadosIds, activeCategory, sortBy]);

  if (loading) {
    return (
      <div className="packs-container">
        <div className="packs-status">Cargando colección...</div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="packs-container">
        <div className="packs-status error">{errorMsg}</div>
      </div>
    );
  }

  return (
    <div className="packs-container">
      <section className="hero-banner">
        <img
          src="https://placehold.co/1800x600/18181b/18181b"
          alt="StayAlive Banner"
          className="banner-image"
        />
        <div className="banner-overlay">
          <h1>
            One of <span>EVERYTHING</span> really good.
          </h1>
        </div>
      </section>

      <main className="packs-content">
        <nav className="category-nav" aria-label="Filtros de categorías">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              className={`pill-btn ${activeCategory === cat.id ? "active" : ""}`}
            >
              {cat.label}
            </button>
          ))}
        </nav>

        <div className="packs-toolbar">
          <div className="sort-wrapper">
            <label htmlFor="sort-select">Sort:</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Destacados</option>
              <option value="price-low">Precio: menor a mayor</option>
              <option value="price-high">Precio: mayor a menor</option>
              <option value="newest">Más recientes</option>
            </select>
          </div>
          <span className="products-count">
            {productosVisibles.length}{" "}
            {productosVisibles.length === 1 ? "product" : "products"}
          </span>
        </div>

        {productosVisibles.length === 0 ? (
          <div className="packs-empty">
            <p>Aún no hay productos publicados en esta categoría.</p>
            {activeCategory !== "pack" && (
              <button
                type="button"
                className="pill-btn active"
                onClick={() => navigate("/packs")}
              >
                Ver Packs
              </button>
            )}
          </div>
        ) : (
          <section className="packs-grid">
            {productosVisibles.map((item) => (
              <ProductCard key={item.id} product={item} addToCart={addToCart} />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
