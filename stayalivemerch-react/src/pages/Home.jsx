import { useEffect, useState } from "react";
import { db } from "../firebaseConfig";
import {
  collection,
  getDocs,
  query,
  orderBy,
  where,
  doc,
  limit,
  onSnapshot,
  getDoc,
} from "firebase/firestore";

import Carousel from "../modules/core/componentes/Carousel";
import ProductCard from "../modules/products/components/ProductCard";
import "./Home.css";
import CollectionList from "@/components/CollectionList";
import BundleSets from "@/modules/core/componentes/BundleSets";
import Footer from "@/modules/core/componentes/Footer";
import FAQ from "../modules/core/componentes/FAQ";
import Lookbook from "@/modules/core/componentes/Lookbook";
import Marquee from "../modules/core/componentes/Marquee";

export default function Home({ addToCart }) {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categorias, setCategorias] = useState([]);

  // 1. NUEVOS ESTADOS PARA EL LOOKBOOK
  const [datosLookbook, setDatosLookbook] = useState({
    imagenes: [],
    frase: "",
  });
  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        const q = query(
          collection(db, "productos"),
          where("activo", "==", true),
          orderBy("createdAt", "desc"),
        );

        const snapshot = await getDocs(q);
        setProductos(
          snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })),
        );
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    const obtenerCategorias = async () => {
      try {
        // 1. Creamos la consulta filtrando solo las que tienen destacada == true (máximo 5)
        const q = query(
          collection(db, "categorias"),
          where("destacada", "==", true),
          limit(5),
        );

        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setCategorias(data);
      } catch (error) {
        console.error("Error cargando categorías destacadas:", error);
      }
    };
    // 2. NUEVA FUNCIÓN PARA TRAER EL LOOKBOOK
    const obtenerLookbook = async () => {
      try {
        const docRef = doc(db, "configuracion", "lookbook");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setDatosLookbook(docSnap.data());
        }
      } catch (error) {
        console.error("Error cargando lookbook:", error);
      }
    };

    const qCategorias = query(
      collection(db, "categorias"),
      where("destacada", "==", true),
      limit(5),
    );

    const unsubscribeCategorias = onSnapshot(
      qCategorias,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCategorias(data);
      },
      (error) => {
        console.error("Error cargando categorías destacadas:", error);
      },
    );
    obtenerCategorias();
    obtenerLookbook();
    obtenerProductos();
    return () => {
      unsubscribeCategorias();
    };
  }, []);

  if (loading) {
    return <p className="empty-message">Cargando productos...</p>;
  }

  if (productos.length === 0) {
    return <p className="empty-message">No hay productos disponibles</p>;
  }

  const destacados = productos.slice(0, 6);

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero">
        <video className="hero-video" autoPlay loop muted playsInline>
          <source src="/lockscreen.mp4" type="video/mp4" />
        </video>

        <div className="hero-overlay"></div>

        <div className="hero-content">
          <h1>STAYALIVE</h1>
          <p>Streetwear minimalista para quienes viven intenso.</p>
          <button>Comprar ahora</button>
        </div>
      </section>

      {/* DESTACADOS */}
      <section className="section">
        <h2>Destacados</h2>
        <Carousel products={destacados} addToCart={addToCart} />
      </section>
      {/* BUNDLE CASE SETS */}
      <BundleSets />
      {/* 👉 COLLECTION LIST */}
      <CollectionList collections={categorias} />

      <FAQ />
      <Marquee />

      <Lookbook imagenes={datosLookbook.imagenes} frase={datosLookbook.frase} />
      {/* footer */}
      <Footer />
    </div>
  );
}
