import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  X,
  ChevronRight,
  User,
  LogOut,
  Instagram,
  Youtube,
  Globe,
} from "lucide-react";
import "./Sidebar.css";

export default function Sidebar({ isOpen, setIsOpen, user, handleLogout }) {
  const navigate = useNavigate();
  const closeSidebar = () => setIsOpen(false);

  const onAccountClick = () => {
    closeSidebar();
    navigate(user ? "/cuenta" : "/login");
  };

  const onLogoutClick = async () => {
    closeSidebar();
    if (handleLogout) {
      await handleLogout();
    }
  };

  return (
    <>
      {/* OVERLAY */}
      <div
        className={`sidebar-overlay ${isOpen ? "active" : ""}`}
        onClick={closeSidebar}
      />

      {/* DRAWER LATERAL GRANDE */}
      <aside
        className={`sidebar-container ${isOpen ? "open" : ""}`}
        aria-label="Menú principal"
      >
        {/* CABECERA */}
        <div className="sidebar-header">
          <span className="sidebar-brand">STAY ALIVE</span>
          <button
            type="button"
            className="close-btn"
            onClick={closeSidebar}
            aria-label="Cerrar menú"
          >
            <X size={24} strokeWidth={1.6} />
          </button>
        </div>

        {/* NAVEGACIÓN PRINCIPAL: NEW, SHOP ALL, PACK, SALE E INICIAR SESIÓN */}
        <nav className="sidebar-content">
          <ul className="sidebar-links">
            <li>
              <Link to="/new" onClick={closeSidebar}>
                <span>New</span>
                <ChevronRight size={18} strokeWidth={1.5} className="arrow" />
              </Link>
            </li>

            <li>
              <Link to="/shop-all" onClick={closeSidebar}>
                <span>Shop All</span>
                <ChevronRight size={18} strokeWidth={1.5} className="arrow" />
              </Link>
            </li>

            <li>
              <Link to="/packs" onClick={closeSidebar}>
                <span>Pack</span>
                <ChevronRight size={18} strokeWidth={1.5} className="arrow" />
              </Link>
            </li>

            <li>
              <Link to="/sale" onClick={closeSidebar} className="sale-item">
                <span>Sale</span>
                <ChevronRight size={18} strokeWidth={1.5} className="arrow" />
              </Link>
            </li>

            <li className="account-row">
              <button
                type="button"
                className="sidebar-account-btn"
                onClick={onAccountClick}
              >
                <span className="account-label">
                  <User size={18} strokeWidth={1.6} />
                  <span>{user ? "Mi Cuenta" : "Iniciar sesión"}</span>
                </span>
                <ChevronRight size={18} strokeWidth={1.5} className="arrow" />
              </button>
            </li>

            {user && (
              <li className="logout-row">
                <button
                  type="button"
                  className="sidebar-account-btn is-logout"
                  onClick={onLogoutClick}
                >
                  <span className="account-label">
                    <LogOut size={18} strokeWidth={1.6} />
                    <span>Cerrar sesión</span>
                  </span>
                </button>
              </li>
            )}
          </ul>
        </nav>

        {/* PIE: REDES SOCIALES + PAÍS Y MONEDA */}
        <div className="sidebar-footer">
          <div className="sidebar-socials">
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="sidebar-social-link"
            >
              <Instagram size={18} strokeWidth={1.6} />
            </a>

            <a
              href="https://www.tiktok.com"
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok"
              className="sidebar-social-link"
            >
              <span className="tiktok-badge">TK</span>
            </a>

            <a
              href="https://www.youtube.com"
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
              className="sidebar-social-link"
            >
              <Youtube size={19} strokeWidth={1.6} />
            </a>
          </div>

          <div className="sidebar-region">
            <Globe size={15} strokeWidth={1.6} />
            <span>Perú · S/ (PEN)</span>
          </div>
        </div>
      </aside>
    </>
  );
}
