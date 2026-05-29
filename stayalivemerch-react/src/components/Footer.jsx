import React from "react";
import "./Footer.css";
// Reemplaza esto con la ruta real de tu archivo de logo de H&M

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        {/* SECTION 1: Newsletter & Links (from image 2) */}
        <div className="section-newsletter-links">
          <div className="newsletter-block">
            <h3>Mantengámonos en contacto</h3>
            <p className="discount-text">
              ¡Y obtén un 20% de descuento en tu primera compra!
            </p>

            <form className="sign-up-form">
              <label htmlFor="email">Suscríbete:</label>
              <div className="input-group">
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="ingresa tu correo electrónico"
                  aria-label="Ingresa tu correo para suscribirte"
                />
              </div>
              <button type="submit" className="submit-btn">
                Enviar
              </button>
            </form>
          </div>

          <div className="links-block">
            <div className="links-col">
              <h4>Comprar</h4>
              <ul>
                <li>
                  <a href="#">Comprar Cases</a>
                </li>
                <li>
                  <a href="#">Comprar Paquetes</a>
                </li>
                <li>
                  <a href="#">Lo más vendido</a>
                </li>
                <li>
                  <a href="#">Novedades</a>
                </li>

                <li>
                  <a href="#">Promos</a>
                </li>
                <li>
                  <a href="#">iPhone 17</a>
                </li>
              </ul>
            </div>
            <div className="links-col">
              <h4>Acerca de</h4>
              <ul>
                <li>
                  <a href="#">Nosotros</a>
                </li>
                <li>
                  <a href="#">Tipos de Cases</a>
                </li>

                <li>
                  <a href="#">Al por mayor</a>
                </li>
                <li>
                  <a href="#">Blog</a>
                </li>
              </ul>
            </div>
            <div className="links-col">
              <h4>Ayuda</h4>
              <ul>
                <li>
                  <a href="#">Contactanos</a>
                </li>
                <li>
                  <a href="#">Seguimiento de pedidos</a>
                </li>

                <li>
                  <a href="#">Envio</a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* SECTION 2: Social Media & Bottom Info (from image 1) */}
        <div className="section-bottom">
          {/* Social Icons - simplified for example */}
          <div className="social-icons">
            <a href="#" className="social-link" aria-label="Facebook">
              <span className="icon-placeholder">F</span>
            </a>
            <a href="#" className="social-link" aria-label="Twitter">
              <span className="icon-placeholder">T</span>
            </a>
            <a href="#" className="social-link" aria-label="Instagram">
              <span className="icon-placeholder">I</span>
            </a>
            <a href="#" className="social-link" aria-label="YouTube">
              <span className="icon-placeholder">Y</span>
            </a>
            <a href="#" className="social-link" aria-label="Pinterest">
              <span className="icon-placeholder">P</span>
            </a>
          </div>

          <div className="philosophy-text">
            <p>
              En STAYALIVE, nos alejamos de lo efímero para perseguir lo eterno.
              No fabricamos objetos; capturamos el pathos de tus artistas
              favoritos y lo transformamos en una extensión de tu propia
              identidad. Creemos que cada accesorio es un manifiesto personal,
              una pieza de colección destinada a quienes entienden que el arte
              no solo se escucha, se habita.
            </p>
          </div>

          <div className="logo-section">
            <img src="/logosa.png" alt="Logo SA" className="bottom-logo" />
          </div>

          <div className="copyright-country">
            <p>
              <p>© 2026 STAYALIVE. Todos los derechos reservados. | Perú</p>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
