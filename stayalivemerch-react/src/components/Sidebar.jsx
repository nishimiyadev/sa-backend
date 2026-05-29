import {
  X,
  ChevronRight,
  Home,
  ShoppingBag,
  Percent,
  Info,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar({ isOpen, setIsOpen, user, handleLogout }) {
  // Función para cerrar el sidebar al hacer click en un link o en el overlay
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* OVERLAY: Capa oscura que bloquea el fondo */}
      <div
        className={`sidebar-overlay ${isOpen ? "active" : ""}`}
        onClick={closeSidebar}
      />

      {/* SIDEBAR CONTAINER */}
      <aside className={`sidebar-container ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <span className="sidebar-title">Menú</span>
          <button className="close-btn" onClick={closeSidebar}>
            <X size={28} />
          </button>
        </div>

        <nav className="sidebar-content">
          <ul className="sidebar-links">
            <li>
              <Link to="/" onClick={closeSidebar}>
                <Home size={20} /> <span>Inicio</span>{" "}
                <ChevronRight size={16} className="arrow" />
              </Link>
            </li>
            <li>
              <Link to="/new" onClick={closeSidebar}>
                <ShoppingBag size={20} /> <span>New Arrivals</span>{" "}
                <ChevronRight size={16} className="arrow" />
              </Link>
            </li>
            <li>
              <Link to="/shop-all" onClick={closeSidebar}>
                <ShoppingBag size={20} /> Shop All <ChevronRight size={16} />
              </Link>
            </li>
            <li>
              <Link
                to="/sale"
                onClick={closeSidebar}
                className="sale-highlight"
              >
                <Percent size={20} /> Sale <ChevronRight size={16} />
              </Link>
            </li>
            <hr className="sidebar-divider" />
            <li>
              <Link to="/help" onClick={closeSidebar}>
                <Info size={20} /> Ayuda & Soporte
              </Link>
            </li>
          </ul>
        </nav>

        <div className="sidebar-footer">
          <p>© 2024 stayalive</p>
        </div>
      </aside>
    </>
  );
}
