import { Link } from "react-router-dom";
import { useState } from "react";
import { Search, User, ShoppingBag, Menu, HelpCircle } from "lucide-react";
import "./Navbar.css";
import SearchBar from "./SearchBar";
export default function Navbar({
  cartCount,
  user,
  handleLogout,
  setIsSidebarOpen,
}) {
  const [openUser, setOpenUser] = useState(false);

  return (
    <>
      {/* Barra de anuncios superior */}
      <div className="topbar">
        NEW RELEASE 🫧🌺🩵 our pastel plumeria case 🫧🌺🩵 available now 🫧🌺🩵
      </div>

      <nav className="navbar">
        {/* IZQUIERDA: Botón de menú que activa el Sidebar global */}
        <div className="nav-section left">
          <button
            className="menu-hamburger"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>

          {/* Links visibles solo en Desktop */}
          <div className="desktop-links">
            <Link to="/new">New</Link>
            <Link to="/shop-all">Shop All</Link>
            <Link to="/sale" className="sale-link">
              Sale
            </Link>
          </div>
        </div>

        {/* CENTRO: Logo StayAlive */}
        <div className="nav-section center">
          <Link to="/" className="logo-container">
            <h1 className="logo-text">stayalive</h1>
            <p className="logo-subtext">limited edition phone cases</p>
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
                    Login
                  </Link>
                ) : (
                  <>
                    <Link to="/dashboard" onClick={() => setOpenUser(false)}>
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
