import React from "react";
import "./Account.css";

const Account = () => {
  return (
    <div className="cuenta-dashboard">
      {/* BARRA LATERAL (Sidebar) */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="icon">🛍️</span> Mi Tienda
        </div>
        <nav className="sidebar-menu">
          <p className="menu-title">Mi Espacio</p>
          <ul>
            <li className="active">
              <span className="icon">👤</span> Mi Cuenta
            </li>
            <li>
              <span className="icon">📦</span> Pedidos
            </li>
            <li>
              <span className="icon">⭐</span> Reseñas
            </li>
            <li>
              <span className="icon">❤️</span> Favoritos
            </li>
          </ul>

          <p className="menu-title">Soporte</p>
          <ul>
            <li>
              <span className="icon">💬</span> Chat de Ayuda
            </li>
            <li>
              <span className="icon">✉️</span> Mensajes{" "}
              <span className="badge">2</span>
            </li>
            <li>
              <span className="icon">⚙️</span> Ajustes
            </li>
          </ul>
        </nav>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="main-content">
        {/* Encabezado */}
        <header className="content-header">
          <div>
            <h1>Mi Cuenta</h1>
            <p className="breadcrumbs">Inicio &gt; E-Commerce &gt; Mi Cuenta</p>
          </div>
          <div className="header-actions">
            <button className="btn-icon" title="Editar">
              ✏️
            </button>
            <button className="btn-icon btn-danger" title="Eliminar cuenta">
              🗑️
            </button>
          </div>
        </header>

        {/* Cuadrícula de Tarjetas Superiores */}
        <div className="cards-grid">
          {/* Tarjeta 1: Perfil de Usuario */}
          <div className="card card-profile">
            <div className="profile-img-container">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400"
                alt="Foto de perfil"
                className="profile-img"
              />
            </div>
            <h2>Felecia Burke</h2>
            <div className="balance-badge">SalDisponible: $5,000</div>
            <hr />
            <div className="profile-info-list">
              <p>📍 Madrid, España</p>
              <p>✉️ usuario@correo.com</p>
              <p>📞 +34 612 345 678</p>
            </div>
          </div>

          {/* Tarjeta 2: Detalles de la Cuenta & Dirección */}
          <div className="card-group">
            <div className="card">
              <div className="card-header">
                <h3>Detalles de la Cuenta</h3>
                <button className="edit-link">✏️</button>
              </div>
              <div className="info-row">
                <span>Nombre:</span> <strong>Felecia</strong>
              </div>
              <div className="info-row">
                <span>Apellido:</span> <strong>Burke</strong>
              </div>
              <div className="info-row">
                <span>Fecha de Nacimiento:</span> <strong>10 Jun, 1990</strong>
              </div>
              <div className="info-row">
                <span>Género:</span> <strong>Femenino</strong>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Dirección de Envío</h3>
                <button className="edit-link">✏️</button>
              </div>
              <div className="info-row">
                <span>Dirección:</span> <strong>Calle Gran Vía 45, 4B</strong>
              </div>
              <div className="info-row">
                <span>Ciudad:</span> <strong>Madrid</strong>
              </div>
              <div className="info-row">
                <span>País:</span> <strong>España</strong>
              </div>
              <div className="info-row">
                <span>Código Postal:</span> <strong>28013</strong>
              </div>
            </div>
          </div>

          {/* Tarjeta 3: Métodos de Pago */}
          <div className="card card-payment">
            <div className="card-header">
              <h3>Método de Pago</h3>
              <button className="edit-link">✏️</button>
            </div>

            {/* Tarjeta Visa Simulada */}
            <div className="visa-card">
              <div className="visa-top">
                <span className="chip">🟨</span>
                <span className="visa-logo">VISA</span>
              </div>
              <div className="visa-number">0123 4567 8910 1112</div>
              <div className="visa-bottom">
                <div>
                  <span className="label">TITULAR</span>
                  <p>FELECIA BURKE</p>
                </div>
                <div>
                  <span className="label">EXPIRA</span>
                  <p>12/31</p>
                </div>
              </div>
            </div>

            <div className="payment-details">
              <div className="info-row">
                <span>Tipo:</span> <strong>Visa Crédito</strong>
              </div>
              <div className="info-row">
                <span>Titular:</span> <strong>Felecia Burke</strong>
              </div>
              <div className="info-row">
                <span>Expiración:</span> <strong>12/31</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Sección Inferior: Lista de Favoritos */}
        <section className="wishlist-section">
          <div className="wishlist-header">
            <h3>Lista de Favoritos</h3>
            <a href="#ver-todos" className="view-all">
              Ver todos (3)
            </a>
          </div>

          <div className="wishlist-grid">
            {[1, 2, 3].map((item) => (
              <div className="wishlist-item" key={item}>
                <img
                  src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=300"
                  alt="Reloj Inteligente"
                  className="product-img"
                />
                <div className="product-details">
                  <h4>Apple Watch Series 4</h4>
                  <p className="product-meta">ID: 790841</p>
                  <p className="product-meta">Color: Oro</p>
                  <p className="product-meta">Tamaño: 44mm</p>
                  <p className="product-price">$399</p>
                  <span className="stock-badge">En Stock</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Account;
