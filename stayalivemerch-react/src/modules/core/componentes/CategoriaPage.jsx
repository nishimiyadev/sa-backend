import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { db } from "@/firebaseConfig";
import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import ProductCard from "@/modules/products/components/ProductCard";
import "./CategoriaPage.css";

export default function CategoriaPage({ addToCart }) {
  const { slug } = useParams();
  const [productos, setProductos] = useState([]);
  const [categoria, setCategoria] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        // Primero obtener la información de la categoría
        const categoriasSnapshot = await getDocs(
          query(collection(db, "categorias"), where("slug", "==", slug)),
        );

        if (categoriasSnapshot.empty) {
          setLoading(false);
          return;
        }

        const categoriaData = {
          id: categoriasSnapshot.docs[0].id,
          ...categoriasSnapshot.docs[0].data(),
        };
        setCategoria(categoriaData);

        // Luego obtener los productos de esa categoría
        const productosQuery = query(
          collection(db, "productos"),
          where("categoria", "==", categoriaData.nombre),
          where("activo", "==", true),
          orderBy("createdAt", "desc"),
        );

        const productosSnapshot = await getDocs(productosQuery);
        const productosData = productosSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setProductos(productosData);
      } catch (error) {
        console.error("Error cargando categoría:", error);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, [slug]);

  if (loading) {
    return (
      <div className="categoria-page">
        <div className="categoria-loading">
          <p>Cargando productos...</p>
        </div>
      </div>
    );
  }

  if (!categoria) {
    return (
      <div className="categoria-page">
        <div className="categoria-not-found">
          <h2>Categoría no encontrada</h2>
          <p>La categoría que buscas no existe.</p>
          <Link to="/" className="back-link">
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="categoria-page">
      {/* Header de la categoría */}
      <div className="categoria-header">
        <div className="categoria-hero">
          <img src={categoria.imagen} alt={categoria.nombre} />
          <div className="categoria-hero-overlay">
            <div className="categoria-hero-content">
              <h1>{categoria.nombre}</h1>
              <p>{productos.length} productos encontrados</p>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="categoria-content">
        <div className="categoria-container">
          <div className="categoria-breadcrumb">
            <Link to="/">Inicio</Link>
            <span className="separator">/</span>
            <span className="current">{categoria.nombre}</span>
          </div>

          {productos.length === 0 ? (
            <div className="categoria-empty">
              <h3>No hay productos en esta categoría</h3>
              <p>Pronto tendremos nuevos productos disponibles.</p>
              <Link to="/" className="back-link">
                Ver otros productos
              </Link>
            </div>
          ) : (
            <>
              <div className="categoria-info">
                <h2>Productos en {categoria.nombre}</h2>
                <p className="productos-count">
                  Mostrando {productos.length} productos
                </p>
              </div>

              <div className="productos-grid">
                {productos.map((producto) => (
                  <ProductCard
                    key={producto.id}
                    product={producto}
                    addToCart={addToCart}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
