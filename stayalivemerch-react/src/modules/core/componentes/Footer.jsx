import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import "./Footer.css";

const INFO_SECTIONS = {
  nosotros: {
    tag: "ACERCA DE STAYALIVE",
    title: "Donde la música se vuelve piel y objeto",
    subtitle: "Merch rockera, estética cruda y piezas pensadas para durar.",
    paragraphs: [
      "En STAYALIVE creamos ropa, cases, tazas, tote bags y packs inspirados en la cultura alternativa, el rock y los discos que acompañan tus días.",
      "Cada diseño nace con intención visual: texturas con carácter, impresión cuidada y cortes cómodos para que lleves tu identidad sin perder comodidad.",
    ],
    highlights: [
      "Ediciones limitadas y drops temáticos",
      "Diseño propio orientado a fans y coleccionistas",
      "Atención directa en Lima y envíos a todo el Perú",
    ],
  },
  "tipos-de-cases": {
    tag: "GUÍA DE CASES",
    title: "Protección con actitud en cada modelo",
    subtitle: "Opciones adaptadas a tu equipo y a tu ritmo diario.",
    paragraphs: [
      "Nuestros cases combinan estética visual de alto impacto con ajuste preciso para botones y puertos, protegiendo tu celular frente al uso cotidiano.",
      "Disponibles para distintos modelos de iPhone, Samsung, Xiaomi y Motorola según disponibilidad de cada colección.",
    ],
    highlights: [
      "Bordes elevados para cuidar pantalla y cámara",
      "Acabado nítido resistente al roce diario",
      "Revisa tu modelo exacto antes de añadir al carrito",
    ],
  },
  "al-por-mayor": {
    tag: "PEDIDOS MAYORISTAS",
    title: "Packs y compras por volumen",
    subtitle:
      "Ideal para grupos, eventos musicales, tiendas o regalos especiales.",
    paragraphs: [
      "Si buscas armar un pedido especial de polos, hoodies, tote bags o cases para un evento o comunidad, podemos coordinar precios y disponibilidad según cantidad.",
    ],
    highlights: [
      "Consulta disponibilidad de tallas y modelos por lote",
      "Posibilidad de armar packs combinados",
      "Coordinación directa por canales oficiales de STAYALIVE",
    ],
  },
  blog: {
    tag: "NOTAS & CULTURA",
    title: "Historias detrás de cada drop",
    subtitle: "Referentes sonoros, procesos creativos y estética visual.",
    paragraphs: [
      "Exploramos cómo el sonido, la nostalgia y la gráfica alternativa influyen en cada colección de STAYALIVE: desde paletas desgastadas hasta composiciones editoriales.",
      "Pronto compartiremos más notas sobre lanzamientos, cuidados de estampado y selecciones musicales.",
    ],
    highlights: [
      "Detrás de cámaras de cada colección",
      "Consejos prácticos para cuidar prendas DTF y accesorios",
      "Novedades y reposiciones de stock",
    ],
  },
  contacto: {
    tag: "SOPORTE DIRECTO",
    title: "Hablemos sobre tu pedido",
    subtitle: "Estamos para ayudarte antes o después de tu compra.",
    paragraphs: [
      "Si tienes dudas sobre tallas, compatibilidad de tu celular o el estado de tu orden, ten a la mano tu correo o número de pedido para atenderte más rápido.",
    ],
    highlights: [
      "Instagram oficial: @stayalive.pe",
      "Horario de atención: Lunes a Sábado",
      "Respuesta ágil en consultas de tienda y pedidos",
    ],
  },
  seguimiento: {
    tag: "ESTADO DE ORDEN",
    title: "Seguimiento de tus pedidos",
    subtitle: "Revisa tus compras desde tu cuenta o solicita actualización.",
    paragraphs: [
      "Si iniciaste sesión con tu cuenta en STAYALIVE, puedes revisar el historial y estado de tus órdenes directamente en la sección Mi Cuenta.",
      "Si compraste rápido o necesitas el código de seguimiento de tu envío, contáctanos indicando tu nombre y fecha de compra.",
    ],
    highlights: [
      "Historial disponible en Mi Cuenta",
      "Confirmación al coordinar despacho",
      "Soporte ante cualquier incidencia en ruta",
    ],
  },
  envio: {
    tag: "ENVÍOS Y ENTREGAS",
    title: "Cobertura en Lima y provincias",
    subtitle: "Despacho seguro y empaque cuidado para cada pieza.",
    paragraphs: [
      "Preparamos cada pedido con protección adecuada para que tus prendas, tazas, packs o cases lleguen en buen estado.",
      "Los tiempos de entrega varían según distrito en Lima Metropolitana o envío a provincia y el tipo de producto.",
    ],
    highlights: [
      "Envíos coordinados a Lima y todo el Perú",
      "Empaque protector para piezas delicadas",
      "Verifica siempre dirección y referencia al comprar",
    ],
  },
};

const QUICK_TABS = [
  { key: "nosotros", label: "Nosotros" },
  { key: "tipos-de-cases", label: "Tipos de Cases" },
  { key: "al-por-mayor", label: "Al por mayor" },
  { key: "blog", label: "Blog" },
  { key: "contacto", label: "Contáctanos" },
  { key: "seguimiento", label: "Seguimiento" },
  { key: "envio", label: "Envíos" },
];

export default function Footer() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [subStatus, setSubStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const [modalKey, setModalKey] = useState(null);

  const goToRoute = (e, path) => {
    e.preventDefault();
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToInfoPage = (e, slug) => {
    e.preventDefault();
    navigate(`/info/${slug}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setSubStatus({
        type: "error",
        text: "Ingresa un correo electrónico válido.",
      });
      return;
    }

    try {
      setSubmitting(true);
      setSubStatus({ type: "", text: "" });

      await addDoc(collection(db, "newsletter_suscriptores"), {
        email: cleanEmail,
        createdAt: serverTimestamp(),
        source: "footer",
      });

      setEmail("");
      setSubStatus({
        type: "success",
        text: "¡Listo! Quedaste suscrito a STAYALIVE.",
      });
    } catch (err) {
      console.error("Error suscribiendo correo:", err);
      setSubStatus({
        type: "error",
        text: "No se pudo registrar ahora. Intenta de nuevo.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const activeInfo = modalKey ? INFO_SECTIONS[modalKey] : null;

  return (
    <>
      <footer className="footer">
        <div className="container">
          {/* SECCIÓN 1: NEWSLETTER + COLUMNAS */}
          <div className="section-newsletter-links">
            <div className="newsletter-block">
              <span className="newsletter-eyebrow">STAYALIVE CLUB</span>
              <h3>Mantengámonos en contacto</h3>
              <p className="discount-text">
                Recibe lanzamientos, drops musicales y novedades antes que
                nadie.
              </p>

              <form className="sign-up-form" onSubmit={handleSubscribe}>
                <label htmlFor="footer-email">Suscríbete con tu correo:</label>
                <div className="input-group">
                  <input
                    type="email"
                    id="footer-email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu-correo@ejemplo.com"
                    aria-label="Ingresa tu correo para suscribirte"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="submit-btn"
                  disabled={submitting}
                >
                  {submitting ? "Enviando..." : "Enviar"}
                </button>

                {subStatus.text && (
                  <p className={`newsletter-feedback is-${subStatus.type}`}>
                    {subStatus.text}
                  </p>
                )}
              </form>
            </div>

            <div className="links-block">
              <div className="links-col">
                <h4>Comprar</h4>
                <ul>
                  <li>
                    <a
                      href="/categoria/case"
                      onClick={(e) => goToRoute(e, "/categoria/case")}
                    >
                      Comprar Cases
                    </a>
                  </li>
                  <li>
                    <a href="/packs" onClick={(e) => goToRoute(e, "/packs")}>
                      Comprar Paquetes
                    </a>
                  </li>
                  <li>
                    <a
                      href="/categoria/destacados"
                      onClick={(e) => goToRoute(e, "/categoria/destacados")}
                    >
                      Lo más vendido
                    </a>
                  </li>
                  <li>
                    <a
                      href="/categoria/polo"
                      onClick={(e) => goToRoute(e, "/categoria/polo")}
                    >
                      Polos
                    </a>
                  </li>
                  <li>
                    <a
                      href="/categoria/hoodie"
                      onClick={(e) => goToRoute(e, "/categoria/hoodie")}
                    >
                      Hoodies
                    </a>
                  </li>
                  <li>
                    <a
                      href="/categoria/tote-bag"
                      onClick={(e) => goToRoute(e, "/categoria/tote-bag")}
                    >
                      Tote Bags
                    </a>
                  </li>
                </ul>
              </div>

              <div className="links-col">
                <h4>Acerca de</h4>
                <ul>
                  <li>
                    <a
                      href="/info/nosotros"
                      onClick={(e) => goToInfoPage(e, "nosotros")}
                    >
                      Nosotros
                    </a>
                  </li>
                  <li>
                    <a
                      href="/info/tipos-de-cases"
                      onClick={(e) => goToInfoPage(e, "tipos-de-cases")}
                    >
                      Tipos de Cases
                    </a>
                  </li>
                  <li>
                    <a
                      href="/info/al-por-mayor"
                      onClick={(e) => goToInfoPage(e, "al-por-mayor")}
                    >
                      Al por mayor
                    </a>
                  </li>
                  <li>
                    <a
                      href="/info/blog"
                      onClick={(e) => goToInfoPage(e, "blog")}
                    >
                      Blog
                    </a>
                  </li>
                </ul>
              </div>

              {/* COLUMNA 3: AYUDA -> También va a /info/:slug (InfoPage.jsx) */}
              <div className="links-col">
                <h4>Ayuda</h4>
                <ul>
                  <li>
                    <a
                      href="/info/contacto"
                      onClick={(e) => goToInfoPage(e, "contacto")}
                    >
                      Contáctanos
                    </a>
                  </li>
                  <li>
                    <a
                      href="/info/seguimiento"
                      onClick={(e) => goToInfoPage(e, "seguimiento")}
                    >
                      Seguimiento de pedidos
                    </a>
                  </li>
                  <li>
                    <a
                      href="/info/envio"
                      onClick={(e) => goToInfoPage(e, "envio")}
                    >
                      Envíos
                    </a>
                  </li>
                  <li>
                    <a
                      href="/info/cambios"
                      onClick={(e) => goToInfoPage(e, "cambios")}
                    >
                      Cambios
                    </a>
                  </li>
                  <li>
                    <a
                      href="/info/terminos"
                      onClick={(e) => goToInfoPage(e, "terminos")}
                    >
                      Términos
                    </a>
                  </li>

                  <li>
                    <a
                      href="/info/privacidad"
                      onClick={(e) => goToInfoPage(e, "privacidad")}
                    >
                      Privacidad
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: FILOSOFÍA, LOGO Y CIERRE */}
          <div className="section-bottom">
            <div className="social-icons">
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="Instagram"
              >
                <span className="icon-placeholder">IG</span>
              </a>
              <a
                href="https://www.tiktok.com"
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="TikTok"
              >
                <span className="icon-placeholder">TK</span>
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="YouTube"
              >
                <span className="icon-placeholder">YT</span>
              </a>
              <a
                href="https://www.pinterest.com"
                target="_blank"
                rel="noreferrer"
                className="social-link"
                aria-label="Pinterest"
              >
                <span className="icon-placeholder">PT</span>
              </a>
            </div>

            <div className="philosophy-text">
              <p>
                En STAYALIVE, nos alejamos de lo efímero para perseguir lo
                eterno. No fabricamos objetos; capturamos el pathos de tus
                artistas favoritos y lo transformamos en una extensión de tu
                propia identidad. Creemos que cada pieza es un manifiesto
                personal destinada a quienes entienden que el arte no solo se
                escucha, se habita.
              </p>
            </div>

            <div className="logo-section">
              <img
                src="/logosa.png"
                alt="Logo STAYALIVE"
                className="bottom-logo"
              />
            </div>

            <div className="copyright-country">
              <p>© 2026 STAYALIVE. Todos los derechos reservados. · Perú</p>
            </div>
          </div>
        </div>
      </footer>

      {/* VENTANA EDITORIAL DINÁMICA PARA ACERCA DE / AYUDA */}
      {activeInfo && (
        <div
          className="sa-info-backdrop"
          onClick={() => setModalKey(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeInfo.title}
        >
          <div className="sa-info-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sa-info-topbar">
              <span className="sa-info-tag">{activeInfo.tag}</span>
              <button
                type="button"
                className="sa-info-close"
                onClick={() => setModalKey(null)}
                aria-label="Cerrar ventana"
              >
                ✕
              </button>
            </div>

            <div className="sa-info-tabs">
              {QUICK_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`sa-info-tab ${
                    modalKey === tab.key ? "is-active" : ""
                  }`}
                  onClick={() => setModalKey(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="sa-info-body">
              <h2 className="sa-info-title">{activeInfo.title}</h2>
              <p className="sa-info-subtitle">{activeInfo.subtitle}</p>

              <div className="sa-info-divider" />

              <div className="sa-info-paragraphs">
                {activeInfo.paragraphs.map((text, idx) => (
                  <p key={idx}>{text}</p>
                ))}
              </div>

              <div className="sa-info-card">
                <h4>Puntos clave</h4>
                <ul>
                  {activeInfo.highlights.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="sa-info-footer">
              <button
                type="button"
                className="sa-info-cta-secondary"
                onClick={() => setModalKey(null)}
              >
                Cerrar
              </button>
              <button
                type="button"
                className="sa-info-cta-primary"
                onClick={() => {
                  setModalKey(null);
                  navigate("/packs");
                }}
              >
                Explorar colección
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
