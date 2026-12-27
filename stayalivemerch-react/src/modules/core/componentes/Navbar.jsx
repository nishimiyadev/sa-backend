import { Link } from "react-router-dom";
import { useState } from "react";
import { User, ShoppingBag, HelpCircle } from "lucide-react"; // Quitamos 'Menu' que no se usa
import "./Navbar.css";
import SearchBar from "@/modules/core/componentes/SearchBar";

export default function Navbar({
  cartCount,
  user,
  role,
  handleLogout,
  setIsSidebarOpen,
}) {
  const [openUser, setOpenUser] = useState(false);
  const [activeLink, setActiveLink] = useState("");

  const handleLinkClick = (linkName) => {
    setActiveLink(linkName);
  };

  return (
    <>
      {/* Barra de anuncios rosa con mayor separación entre frases */}
      <div className="topbar">
        <div className="marquee-content">
          <span>
            {" "}
            ☆⋆｡📦💗ENVÍO GRATIS EN COMPRAS MAYORES DE S/. 250📦💗｡⋆୨୧⋆ ˚
          </span>
          <span>⚡ REGÍSTRATE PARA UN 10% EN TU PRIMERA COMPRA ⚡</span>
          <span>🎸🎶 DESCUBRE TODO DE THE STROKES 🎸🎶</span>
          <span>📦💗ENVÍO GRATIS EN COMPRAS MAYORES DE S/. 250📦💗</span>
          <span>⚡ REGÍSTRATE PARA UN 10% EN TU PRIMERA COMPRA ⚡</span>
          <span>🎸🎶 DESCUBRE TODO DE THE STROKES 🎸🎶</span>
        </div>
      </div>

      <nav className="navbar">
        {/* IZQUIERDA: Botón de menú nube y Links interactivos */}
        <div className="nav-section left">
          <button
            className="menu-hamburger"
            onClick={() => setIsSidebarOpen(true)}
            type="button"
          >
            <img
              src="/logonube.png"
              alt="Abrir menú"
              className="menu-nube-img"
            />
          </button>

          {/* Agregamos una clase contenedora limpia para el control de escritorio */}
          <div className="desktop-links-container">
            <Link
              to="/new"
              className={`nav-item-link ${activeLink === "new" ? "active-pink" : ""}`}
              onClick={() => handleLinkClick("new")}
            >
              New
            </Link>
            <Link
              to="/shop-all"
              className={`nav-item-link ${activeLink === "shop-all" ? "active-pink" : ""}`}
              onClick={() => handleLinkClick("shop-all")}
            >
              Shop All
            </Link>
            <Link
              to="/packs"
              className={`nav-item-link ${activeLink === "packs" ? "active-pink" : ""}`}
              onClick={() => handleLinkClick("packs")}
            >
              Pack
            </Link>
            <Link
              to="/sale"
              className={`nav-item-link ${activeLink === "sale" ? "active-pink" : ""}`}
              onClick={() => handleLinkClick("sale")}
            >
              Sale
            </Link>
          </div>
        </div>

        {/* CENTRO: Logo cambiado por Imagen */}
        <div className="nav-section center">
          <Link
            to="/"
            className="logo-container"
            onClick={() => handleLinkClick("")}
          >
            <img
              src="/LOGOSAA.png"
              alt="StayAlive Logo"
              className="logo-image"
              onError={(e) => {
                e.target.src = "/LOGOSAA.jpg";
              }}
            />
          </Link>
        </div>

        {/* DERECHA: Iconos de utilidad */}
        <div className="nav-section right">
          <SearchBar />

          <div className="user-menu-container">
            <button className="icon-btn" onClick={() => setOpenUser(!openUser)}>
              <User size={20} />
            </button>
            {openUser && (
              <div className="dropdown-menu">
                {!user ? (
                  <Link to="/login" onClick={() => setOpenUser(false)}>
                    Ingresar
                  </Link>
                ) : (
                  <>
                    {/* SI ES ADMIN: Ve el Dashboard de control y puede Salir aquí */}
                    {role === "admin" ? (
                      <>
                        <Link
                          to="/dashboard"
                          onClick={() => setOpenUser(false)}
                        >
                          Dashboard
                        </Link>
                        <button
                          onClick={() => {
                            handleLogout();
                            setOpenUser(false);
                          }}
                        >
                          Salir
                        </button>
                      </>
                    ) : (
                      /* SI ES CLIENTE COMPRADOR: Va a su perfil de cuenta y NO dice salir */
                      <>
                        <Link to="/cuenta" onClick={() => setOpenUser(false)}>
                          Mi Cuenta
                        </Link>
                        <button
                          onClick={() => {
                            handleLogout();
                            setOpenUser(false);
                          }}
                        >
                          Salir
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <button className="icon-btn desktop-only">
            <HelpCircle size={20} />
          </button>

          <Link to="/cart" className="cart-container">
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
        </div>
      </nav>
    </>
  );
}
