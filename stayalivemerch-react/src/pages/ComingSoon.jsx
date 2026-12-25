import React, { useState } from "react";
import {
  Instagram,
  Music2,
  ArrowUpRight,
  Heart,
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
  Play,
} from "lucide-react";
import { FaPinterest } from "react-icons/fa";
import { db } from "../firebaseConfig";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import "./ComingSoon.css";

export default function ComingSoon() {
  const [email, setEmail] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalStatus, setModalStatus] = useState({
    success: true,
    message: "",
  });
  // Estado por video para mostrar fallback limpio si el iframe de TikTok da error
  const [tiktokErrors, setTiktokErrors] = useState({});
  // Lista de dominios permitidos para asegurar recepción de notificaciones
  const allowedDomains = [
    "gmail.com",
    "outlook.com",
    "hotmail.com",
    "yahoo.com",
    "icloud.com",
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    // 1. Validar si el correo contiene un @ y dominio válido
    const emailParts = cleanEmail.split("@");
    if (emailParts.length !== 2) {
      setModalStatus({
        success: false,
        message: "Por favor ingresa una dirección de correo válida.",
      });
      setShowModal(true);
      return;
    }

    const domain = emailParts[1];

    // 2. Comprobar dominio permitido (Gmail, Outlook, Hotmail, etc.)
    if (!allowedDomains.includes(domain)) {
      setModalStatus({
        success: false,
        message:
          "Por favor usa un correo válido para asegurarnos de que recibas tu cupón.",
      });
      setShowModal(true);
      return;
    }

    setIsSubmitting(true);

    try {
      // Guardar en Firestore
      await addDoc(collection(db, "suscriptores"), {
        email: cleanEmail,
        fecha: serverTimestamp(),
        origen: "Coming Soon Page",
      });

      setModalStatus({
        success: true,
        message:
          "Enhorabuena! Serás de las primeras personas en recibir la notificación cuando lancemos la web y tu cupón del 15% OFF.",
      });
    } catch (error) {
      console.error("Error al guardar en Firestore:", error);
      setModalStatus({
        success: false,
        message:
          "Hubo un problema de conexión al guardar tu correo. Inténtalo de nuevo en unos momentos.",
      });
    } finally {
      setIsSubmitting(false);
      setShowModal(true);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    if (modalStatus.success) {
      setEmail("");
    }
  };

  const igPosts = [
    {
      id: 1,
      image:
        "https://res.cloudinary.com/dzlwwuhjr/image/upload/f_auto/q_auto/670912385_17998438403929699_8675886261973914640_n.jpg_x4gdok.jpg",
      title: "Cases de bandas 🎸",
      link: "https://www.instagram.com/stayalive.pe/p/DXa5nLrDbF8/",
    },
    {
      id: 2,
      image:
        "https://res.cloudinary.com/dzlwwuhjr/image/upload/f_auto/q_auto/877267161_18026200511929699_2134080600230536716_n.jpg_oxgbyl.jpg",
      title: "pack case+polo",
      link: "https://www.instagram.com/stayalive.pe/p/DeqKl05oMv6/",
    },
    {
      id: 3,
      image:
        "https://scontent-lim1-1.cdninstagram.com/v/t51.82787-15/550410309_17973854339929699_8206690299694094559_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=103&_nc_map=urlgen_bucketless&ig_cache_key=MzcyNDY0ODY4ODM4OTAzMDQ1Ng%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkZFRUQueHBpZHMuOTE2LnNkci5yZWd1bGFyX3Bob3RvLkMzIn0%3D&_nc_ohc=6AYFgQt9tF0Q7kNvwFUCj_i&_nc_oc=AdqrEDpXhAIrmUGJG1_FAS9VKAbW_ccK-7C234GwslbCoCojAxU1o5OHRUn9_wcT34U&_nc_ad=z-m&_nc_cid=0&_nc_zt=23&se=8&_nc_ht=scontent-lim1-1.cdninstagram.com&_nc_gid=Y86ORXdUcRKmhiPfjvSVyQ&_nc_ss=7a22e&_nc_ct=RQosPBUIFQIlBAAAAA&oh=00_AQSsno6mDETj3vXtfz2IhFX0IyzakGxjMrtkhcjt_9astA&oe=6B0922CF",
      title: "Cases bonitos. ⚡",
      link: "https://www.instagram.com/stayalive.pe/p/DOwnD-AjYI4/",
    },
  ];
  // 🎬 TIKTOK VIDEOS REALES
  const tiktokVideos = [
    {
      id: 1,
      title: "Drop Teaser #1 🎬",
      link: "https://www.tiktok.com/@stayalive.pe/video/7705201995656793351?is_from_webapp=1&sender_device=pc",
    },
    {
      id: 2,
      title: "Unboxing Merch #2 🎬",
      link: "https://www.tiktok.com/@stayalive.pe/video/7697742225408544008",
    },
  ];
  const getTiktokVideoId = (url) => {
    if (!url) return "";
    const match = url.match(/\/video\/(\d+)/);
    return match ? match[1] : "";
  };
  return (
    <div className="coming-soon-wrapper">
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>

      <div className="coming-soon-container">
        {/* HEADER */}
        <header className="brand-header">
          <span className="brand-logo">
            STAYALIVE <Heart size={20} className="heart-icon" />
          </span>
          <span className="badge-status">NUEVA COLECCIÓN PRONTO ⚡</span>
        </header>

        {/* HERO CONTENT */}
        <main className="hero-section">
          <h1 className="hero-title">Nuevo drop de merch en camino.</h1>
          <p className="hero-subtitle">
            Estamos preparando algo increíble para ti. Déjanos tu correo para
            ser de los primeros en acceder a la web y obtener un{" "}
            <strong>15% OFF exclusivo</strong> el día del lanzamiento 🎠
          </p>

          {/* FORMULARIO DESACTIVANDO NOVALIDATE DE HTML */}
          <form onSubmit={handleSubmit} className="email-form" noValidate>
            <input
              type="email"
              placeholder="Ej. tuusuario@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="email-input"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="submit-btn"
            >
              {isSubmitting ? "Verificando..." : "Obtener 15% OFF"}
            </button>
          </form>

          {/* BOTONES DE REDES */}
          <div className="social-pills">
            <a
              href="https://www.instagram.com/stayalive.pe/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill ig"
            >
              <Instagram size={18} />
              <span>@stayalive.pe</span>
              <ArrowUpRight size={14} />
            </a>

            <a
              href="https://www.tiktok.com/@stayalive.pe"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill tt"
            >
              <Music2 size={18} />
              <span> @stayalive.pe</span>
              <ArrowUpRight size={14} />
            </a>

            <a
              href="https://www.pinterest.com/stayalivepe/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill pin"
            >
              <FaPinterest size={18} />
              <span>@stayalivepe</span>
              <ArrowUpRight size={14} />
            </a>
          </div>
        </main>

        {/* SECCIÓN INSTAGRAM */}
        <section className="feed-section">
          <div className="feed-group">
            <p className="feed-title">
              <Instagram size={18} /> Lo mas pedidos en Instagram "case & polo"
            </p>
            <div className="ig-grid-wide">
              {igPosts.map((post) => (
                <a
                  key={post.id}
                  href={post.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ig-card-large"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="ig-card-img"
                  />
                  <div className="ig-card-overlay">
                    <Instagram size={32} />
                    <span>{post.title}</span>
                    <small>Ver en Instagram →</small>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* TIKTOK SECTION */}

          <div className="feed-group" style={{ marginTop: "3.5rem" }}>
            <p className="feed-title">
              <Music2 size={18} /> Pack Destacados en TikTok, arma el tuyo 💗
            </p>
            <div className="tiktok-grid-light">
              {tiktokVideos.map((video) => {
                const videoId = getTiktokVideoId(video.link);
                const hasError = tiktokErrors[video.id];

                return (
                  <div key={video.id} className="tiktok-card-video">
                    {video.videoUrl ? (
                      <video
                        src={video.videoUrl}
                        className="tiktok-iframe-player"
                        autoPlay
                        muted
                        loop
                        playsInline
                      />
                    ) : !hasError && videoId ? (
                      <iframe
                        src={`https://www.tiktok.com/player/v1/${videoId}?autoplay=1&loop=1&music_info=0&description=0`}
                        title={video.title}
                        className="tiktok-iframe-player"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        onError={() =>
                          setTiktokErrors((prev) => ({
                            ...prev,
                            [video.id]: true,
                          }))
                        }
                      ></iframe>
                    ) : (
                      <a
                        href={video.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          width: "100%",
                          height: "100%",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "12px",
                          color: "#ffffff",
                          textDecoration: "none",
                          padding: "20px",
                          textAlign: "center",
                        }}
                      >
                        <Play size={36} />
                        <strong>{video.title}</strong>
                        <span>Ver en TikTok →</span>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* 🌸 MODAL ROSA AESTHETIC DE ÉXITO / ERROR 🌸 */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-card-pink" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeModal}>
              <X size={20} />
            </button>

            <div
              className={`modal-icon-wrap ${!modalStatus.success ? "error" : ""}`}
            >
              {modalStatus.success ? (
                <Sparkles size={36} className="sparkle-icon" />
              ) : (
                <AlertCircle size={36} className="sparkle-icon error-icon" />
              )}
            </div>

            <h2 className="modal-title">
              {modalStatus.success
                ? "¡Ya estás en la lista VIP! 💖"
                : "¡Casi listo! ⚡"}
            </h2>

            <p className="modal-description">{modalStatus.message}</p>

            {modalStatus.success && (
              <div className="modal-badge-confirm">
                <CheckCircle2 size={18} /> Registro confirmado
              </div>
            )}

            <button
              className={`modal-action-btn ${!modalStatus.success ? "error-btn" : ""}`}
              onClick={closeModal}
            >
              {modalStatus.success
                ? "¡Genial, estaré atenta/o! ✨"
                : "Entendido, corregir correo"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
