// App.jsx
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

//hook
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "./firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";

// 📄 Páginas
import Home from "./pages/Home";
import Login from "./modules/auth/pages/Login";
import Register from "./modules/auth/pages/Register";
import Dashboard from "./modules/admin/pages/Dashboard";
import ProductDetail from "./modules/products/pages/ProductDetail";
import MyOrders from "./modules/orders/pages/MisOrdenes";
import ClearanceSale from "./modules/products/pages/ClearanceSale"; // El componente que creamos arriba

import Shopall from "./modules/products/pages/Shopall";
import Pack from "./modules/products/pages/pack";
import InfoPage from "@/modules/core/componentes/InfoPage";
import Account from "./modules/auth/pages/Account";
import ComingSoon from "./pages/ComingSoon"; //thisss
// 🧩 Componentes
import Navbar from "./modules/core/componentes/Navbar";
import Sidebar from "./modules/core/componentes/Sidebar";
import Cart from "./modules/cart/components/Cart";
import NewsletterModal from "./components/NewsletterModal";
import "./App.css";
// 🔹 Componente de carga mientras Firebase responde
function Loading() {
  return <p style={{ textAlign: "center", padding: "40px" }}>Cargando...</p>;
}

function App() {
  // 🚀 AVISO TEMPORAL DE "PRÓXIMAMENTE"
  const MOSTRAR_PRONTAMENTE = false;

  // ==============================
  //  E<STADOS GLOBALES
  // ==============================

  //los estados principales de la app aquí
  const [user, setUser] = useState(null); // usuario autenticado
  const [role, setRole] = useState(null); // rol del usuario
  const [loading, setLoading] = useState(true); // estado de carga, evita que la app se rompa mientras carga
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Estado para abrir/cerrar sidebar
  // 🛒 Estado del carrito (persistido en localStorage)
  const [cart, setCart] = useState(() => {
    //Busca si existe "cart" en localStorage -Si existe → lo convierte a objeto -Si no → empieza vacío
    const savedCart = localStorage.getItem("cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // 🔹 Lógica de autenticación
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      //Detecta si el usuario entra o sale
      setUser(currentUser); // Guarda el usuario en el estado
      if (currentUser) {
        //Si hay usuario logueado…
        //Verificar si es admin en Firestore
        //Busca en Firestore:
        //Colección: usuarios
        //Documento: ID del usuario
        const ref = doc(db, "usuarios", currentUser.uid);
        const snap = await getDoc(ref);
        //Si existe:
        //Lee el rol
        //👉 Si no existe:
        //Asume que es cliente
        setRole(snap.exists() ? snap.data().rol : "cliente");
      } else {
        setRole(null);
      }
      setLoading(false); // termina la carga
    });
    return () => unsubscribe(); // Limpia el listener al desmontar
  }, []);

  //  Cerrar sesión
  const handleLogout = async () => {
    await signOut(auth);
  };
  // ==============================
  // 🛒 LÓGICA DEL CARRITO
  // ==============================
  //  Funciones del carrito(agregar, eliminar,vaiar,)
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((p) => p.id === product.id);

      // 🚨 Si no hay stock, no hacer nada
      if (product.stock === 0) {
        return prevCart;
      }

      if (existing) {
        // 🚨 No permitir superar stock
        if (existing.cantidad >= product.stock) {
          return prevCart;
        }

        return prevCart.map((p) =>
          p.id === product.id ? { ...p, cantidad: p.cantidad + 1 } : p,
        );
      }

      return [...prevCart, { ...product, cantidad: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const increaseQuantity = (id) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          if (item.cantidad >= item.stock) return item;
          return { ...item, cantidad: item.cantidad + 1 };
        }
        return item;
      }),
    );
  };

  const decreaseQuantity = (id) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, cantidad: item.cantidad - 1 } : item,
        )
        .filter((item) => item.cantidad > 0),
    );
  };
  const totalItems = cart.reduce((sum, item) => sum + item.cantidad, 0);
  // ==============================
  // 2. RETORNOS CONDICIONALES (DESPUÉS DE DECLARAR LOS HOOKS)
  // ==============================

  // A) Si la bandera de Próximamente está activada, muestra la pantalla especial
  if (MOSTRAR_PRONTAMENTE) {
    return <ComingSoon />;
  }

  // B) Pantalla de carga mientras valida sesión con Firebase
  if (loading) return <Loading />;

  return (
    <Router>
      <div className="app-layout">
        {/*  Modal flotante de suscripción/oferta */}
        <NewsletterModal />
        {/* 1. SIDEBAR: Se queda fijo a la izquierda */}
        <Sidebar
          user={user}
          handleLogout={handleLogout}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />

        {/* 2. CONTENEDOR DERECHO: Todo lo que no es Sidebar va aquí */}
        <div className="content-wrapper">
          {/* El Navbar vive AQUÍ, para que respete el espacio del Sidebar */}
          <Navbar
            cartCount={totalItems}
            user={user}
            role={role} /* newww */
            handleLogout={handleLogout}
            setIsSidebarOpen={setIsSidebarOpen}
          />

          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home addToCart={addToCart} />} />
              <Route
                path="/producto/:id"
                element={<ProductDetail addToCart={addToCart} />}
              />
              {/* El 'path' es lo que el usuario escribe en el navegador (ej: www.tuweb.com/sale)
               el clearancesale es el nombre de la page */}
              <Route path="/sale" element={<ClearanceSale />} />
              <Route path="/shop-all" element={<Shopall />} />
              <Route path="/packs" element={<Pack addToCart={addToCart} />} />
              <Route
                path="/categoria/:slug"
                element={<Pack addToCart={addToCart} />}
              />
              <Route
                path="/packs/:categoria"
                element={<Pack addToCart={addToCart} />}
              />
              <Route
                path="/cart"
                element={
                  <Cart
                    cart={cart}
                    removeFromCart={removeFromCart}
                    clearCart={clearCart}
                    increaseQuantity={increaseQuantity}
                    decreaseQuantity={decreaseQuantity}
                  />
                }
              />
              <Route
                path="/register"
                element={!user ? <Register /> : <Navigate to="/" />}
              />
              <Route
                path="/login"
                element={!user ? <Login /> : <Navigate to="/" />}
              />
              <Route
                path="/mis-ordenes"
                element={user ? <MyOrders /> : <Navigate to="/login" />}
              />
              <Route
                path="/cuenta"
                element={
                  user && role !== "admin" ? (
                    <Account />
                  ) : (
                    <Navigate to="/login" />
                  )
                }
              />
              <Route
                path="/dashboard"
                element={
                  user && role === "admin" ? (
                    <Dashboard />
                  ) : (
                    <Navigate to="/login" />
                  )
                }
              />
              <Route path="*" element={<Navigate to="/" />} />
              <Route path="/info/:slug" element={<InfoPage />} />

              <Route
                path="/checkout"
                element={
                  <Checkout
                    cartItems={cart}
                    onAddUpsell={addToCart}
                    onClearCart={clearCart}
                  />
                }
              />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
