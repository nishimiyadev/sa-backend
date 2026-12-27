import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Footer from "@/modules/core/componentes/Footer";
import "./InfoPage.css";

// Configura aquí tus enlaces reales
const WHATSAPP_NUMBER = "51999999999"; // Reemplaza con tu número real (51 + 9 dígitos)
const WHATSAPP_TEXT = encodeURIComponent(
  "Hola STAYALIVE, tengo una consulta sobre mi pedido / un producto.",
);
const OLVA_TRACKING_URL = "https://tracking.olvaexpress.pe/";

const ABOUT_PAGES = {
  nosotros: {
    theme: "rose",
    eyebrow: "STAYALIVE · NUESTRA HISTORIA",
    title: "Donde la música se vuelve piel y objeto",
    lead: "No fabricamos objetos; capturamos el pulso de tus canciones favoritas y lo convertimos en piezas con carácter.",
    scriptNote: "Hecho con alma alternativa",
    image: "/logosa.png",
    imageCaption: "STAYALIVE · MERCH & CULTURA",
    storyParagraphs: [
      "STAYALIVE nace con la idea de llevar la estética del rock, el indie y los discos que marcan etapas hacia el uso cotidiano: polos, hoodies, cases, tazas, tote bags y packs pensados para acompañarte.",
      "Preferimos lo auténtico y duradero antes que lo descartable. Cada diseño busca transmitir actitud, memoria y pertenencia.",
    ],
    pillarsTitle: "Lo que nos define",
    pillars: [
      {
        title: "Identidad musical",
        desc: "Diseños inspirados en escenas, letras y atmósferas que conectan con quien escucha de verdad.",
      },
      {
        title: "Ediciones cuidadas",
        desc: "Lanzamientos y packs con enfoque de colección para destacar en cualquier look o setup.",
      },
      {
        title: "Conexión directa",
        desc: "Atención cercana desde Lima hacia todo el Perú con trato humano y claro.",
      },
    ],
    ctaText: "Ver colección",
    ctaRoute: "/packs",
  },

  "tipos-de-cases": {
    theme: "sage",
    eyebrow: "GUÍA DE PROTECCIÓN",
    title: "Cases con estética visual y ajuste firme",
    lead: "Protege tu equipo sin sacrificar el estilo que te representa todos los días.",
    scriptNote: "Estilo en cada detalle",
    image: "/logosa.png",
    imageCaption: "COLECCIÓN CASES · STAYALIVE",
    storyParagraphs: [
      "Nuestros cases están pensados para proteger tu celular frente al roce y las caídas cotidianas, manteniendo recortes precisos y acabados limpios.",
      "Revisa siempre el modelo exacto de tu equipo antes de agregarlo al carrito para asegurar un encaje perfecto.",
    ],
    pillarsTitle: "Características clave",
    pillars: [
      {
        title: "Bordes protectores",
        desc: "Ayudan a resguardar pantalla y módulo de cámara en superficies planas.",
      },
      {
        title: "Variedad de marcas",
        desc: "Opciones según disponibilidad para iPhone, Samsung, Xiaomi y Motorola.",
      },
      {
        title: "Acabado duradero",
        desc: "Gráficas nítidas pensadas para resistir el uso diario.",
      },
    ],
    ctaText: "Explorar cases",
    ctaRoute: "/categoria/case",
  },

  "al-por-mayor": {
    theme: "rose",
    eyebrow: "PEDIDOS POR VOLUMEN",
    title: "Packs y compras al por mayor",
    lead: "Ideal para conciertos, juntas de fans, regalos grupales o puntos de venta.",
    scriptNote: "Armemos tu pedido",
    image: "/logosa.png",
    imageCaption: "PEDIDOS ESPECIALES · STAYALIVE",
    storyParagraphs: [
      "Si necesitas varias unidades de polos, hoodies, tote bags, tazas o packs combinados, podemos coordinar disponibilidad de stock y condiciones por volumen.",
      "Escríbenos indicando qué productos buscas, cantidades aproximadas y el distrito o ciudad de entrega.",
    ],
    pillarsTitle: "Cómo coordinar",
    pillars: [
      {
        title: "Consulta de stock",
        desc: "Verificamos tallas, colores y modelos disponibles antes de confirmar.",
      },
      {
        title: "Combos a medida",
        desc: "Posibilidad de agrupar distintas piezas según tu ocasión.",
      },
      {
        title: "Despacho programado",
        desc: "Coordinación clara para entregas en Lima o envío a provincia.",
      },
    ],
    ctaText: "Ir a contacto",
    ctaRoute: "/info/contacto",
  },

  blog: {
    theme: "sage",
    eyebrow: "DIARIO & CULTURA",
    title: "Notas, sonidos y procesos creativos",
    lead: "Un espacio editorial para compartir referencias musicales, lanzamientos y guías de cuidado.",
    scriptNote: "Notas desde el estudio",
    image: "/logosa.png",
    imageCaption: "EDICIÓN EDITORIAL · STAYALIVE",
    storyParagraphs: [
      "Cada drop tiene una historia detrás: referencias visuales, paletas con textura, tipografías marcadas y canciones que definen el mood de la pieza.",
      "Aquí iremos sumando artículos breves sobre cuidado de estampados, nuevas colecciones y recomendaciones de estilo.",
    ],
    pillarsTitle: "Temas de la bitácora",
    pillars: [
      {
        title: "Detrás de cada drop",
        desc: "Cómo nacen las gráficas y qué inspira cada lanzamiento.",
      },
      {
        title: "Cuidado de prendas y merch",
        desc: "Tips sencillos para que tus estampados y accesorios duren más.",
      },
      {
        title: "Novedades y reposiciones",
        desc: "Avisos de nuevos ingresos y packs especiales.",
      },
    ],
    ctaText: "Ver novedades",
    ctaRoute: "/categoria/destacados",
  },
};

const HELP_PAGES = {
  contacto: {
    theme: "rose",
    eyebrow: "SOPORTE · STAYALIVE",
    title: "Contáctanos",
    subtitle:
      "¿Dudas con tu talla, modelo de celular o pedido? Escríbenos directo y te respondemos a la brevedad.",
    primaryAction: {
      label: "Escribir por WhatsApp",
      href: `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_TEXT}`,
      external: true,
    },
    secondaryAction: {
      label: "Instagram @stayalive.pe",
      href: "https://www.instagram.com",
      external: true,
    },
    blocks: [
      {
        heading: "Horario de atención",
        items: [
          "Lunes a Sábado de 10:00 a. m. a 7:00 p. m.",
          "Tiempo estimado de respuesta: dentro de las primeras horas del día.",
        ],
      },
      {
        heading: "Para atenderte más rápido, envíanos:",
        items: [
          "Tu nombre completo o número de orden (si ya realizaste tu compra).",
          "Producto, talla o modelo exacto de celular (si es consulta previa).",
        ],
      },
    ],
  },

  seguimiento: {
    theme: "sage",
    eyebrow: "RASTREO DE ORDEN",
    title: "Seguimiento de Pedidos",
    subtitle:
      "Realizamos nuestros envíos a través de Olva Courier. Ten a la mano tu código de tracking para ver el estado en tiempo real.",
    primaryAction: {
      label: "Rastrear en Olva Courier ↗",
      href: OLVA_TRACKING_URL,
      external: true,
    },
    secondaryAction: {
      label: "Ver historial en Mi Cuenta",
      route: "/cuenta",
      external: false,
    },
    blocks: [
      {
        heading: "¿Cómo rastrear tu paquete?",
        items: [
          "1. Una vez despachado tu pedido, te enviamos tu número de remito / tracking por WhatsApp o correo.",
          "2. Haz clic en «Rastrear en Olva Courier» e ingresa el código en su buscador oficial.",
          "3. Podrás ver si tu paquete está en almacén, en tránsito o listo para entrega/recojo.",
        ],
      },
      {
        heading: "¿Aún no recibes tu código?",
        items: [
          "Los pedidos toman de 1 a 2 días hábiles en preparación antes del despacho.",
          "Si ya pasó ese plazo, escríbenos por WhatsApp con tu nombre completo.",
        ],
      },
    ],
  },

  envio: {
    theme: "rose",
    eyebrow: "DESPACHOS & TIEMPOS",
    title: "Información de Envíos",
    subtitle:
      "Enviamos a todo Lima Metropolitana y provincias del Perú con empaque protector.",
    primaryAction: {
      label: "Explorar catálogo",
      route: "/packs",
      external: false,
    },
    secondaryAction: {
      label: "Consultar envío por WhatsApp",
      href: `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_TEXT}`,
      external: true,
    },
    blocks: [
      {
        heading: "Datos obligatorios para tu envío",
        items: [
          "Nombre completo y número de DNI (requerido por courier).",
          "Teléfono celular con WhatsApp activo para coordinación.",
          "Dirección exacta (Av./Calle/Jr., Nro., Dpto./Mz./Lt.), Distrito, Provincia y una referencia clara.",
          "Si prefieres recojo en tienda Olva, indica el nombre de la agencia.",
        ],
      },
      {
        heading: "Tiempos estimados de entrega",
        items: [
          "Preparación del pedido: 1 a 2 días hábiles.",
          "Lima Metropolitana: 24 a 48 horas hábiles después del despacho.",
          "Provincias (Olva Courier): 2 a 4 días hábiles según destino.",
        ],
      },
      {
        heading: "Consideraciones importantes",
        items: [
          "Verifica tus datos antes de pagar; una dirección incompleta puede retrasar la entrega.",
          "Envío gratis en compras mayores a S/ 250.",
        ],
      },
    ],
  },

  cambios: {
    theme: "sage",
    eyebrow: "POLÍTICAS DE TIENDA",
    title: "Cambios y Garantía",
    subtitle:
      "Queremos que recibas exactamente lo que esperabas. Conoce nuestras condiciones de soporte.",
    primaryAction: {
      label: "Solicitar soporte por WhatsApp",
      href: `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_TEXT}`,
      external: true,
    },
    secondaryAction: {
      label: "Ir a Mi Cuenta",
      route: "/cuenta",
      external: false,
    },
    blocks: [
      {
        heading: "Condiciones para cambios",
        items: [
          "Plazo máximo de 7 días calendario desde la recepción del pedido.",
          "El producto debe estar sin uso, sin lavar, sin manchas y con su empaque original.",
          "Los costos de envío por cambio de talla elegida corren por cuenta del comprador.",
        ],
      },
      {
        heading: "Garantía por falla de fábrica",
        items: [
          "Si recibes un producto con falla de costura, impresión o error de envío, STAYALIVE asume el cambio sin costo.",
          "Envíanos una foto clara dentro de las primeras 48 horas de recibido.",
        ],
      },
    ],
  },

  terminos: {
    theme: "rose",
    eyebrow: "LEGALES · STAYALIVE",
    title: "Términos y Condiciones",
    subtitle:
      "Última actualización: Diciembre 2026 · Lee nuestras condiciones de compra, tiempos de elaboración, envíos y cambios.",
    primaryAction: {
      label: "Consultar por WhatsApp",
      href: `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_TEXT}`,
      external: true,
    },
    secondaryAction: {
      label: "Ver Política de Privacidad",
      route: "/info/privacidad",
      external: false,
    },
    blocks: [
      {
        heading: "1. Información General",
        items: [
          "STAYALIVE es una marca independiente dedicada al diseño y venta de merch y artículos inspirados en la música y cultura alternativa (cases, polos, hoodies, tazas, tumblers, tote bags, pines, llaveros y packs).",
          "Al navegar por la tienda y realizar una compra, aceptas estos Términos y Condiciones.",
        ],
      },
      {
        heading: "2. Catálogo y Tiempos de Elaboración",
        items: [
          "Artículos de catálogo estándar: tienen un tiempo estimado de preparación de 2 a 3 días hábiles antes de ser entregados al courier.",
          "Artículos personalizados o bajo pedido especial: requieren un tiempo estimado de elaboración de 4 a 5 días hábiles antes del despacho.",
          "Los colores mostrados en pantalla son referenciales y pueden variar ligeramente respecto al acabado físico impreso.",
        ],
      },
      {
        heading: "3. Precios y Métodos de Pago",
        items: [
          "Todos los precios publicados están expresados en Soles Peruanos (S/).",
          "Aceptamos pagos mediante Mercado Pago (tarjetas de crédito/débito y medios habilitados) y transferencias directas vía Yape y Plin.",
          "Todo pedido ingresa a preparación una vez verificado y confirmado el pago.",
        ],
      },
      {
        heading: "4. Envíos y Cobertura (Olva Courier)",
        items: [
          "Lima Metropolitana: tarifa plana de S/ 10.00 (entrega estimada de 24 a 48 horas hábiles posteriores al despacho).",
          "Provincias: tarifa plana de S/ 15.00 (entrega estimada de 2 a 4 días hábiles posteriores al despacho, según cobertura de Olva Courier).",
          "Es responsabilidad del comprador ingresar correctamente su nombre completo, DNI, celular con WhatsApp activo, dirección exacta, distrito y referencia. STAYALIVE no asume costos de reenvío por datos erróneos o ausencia en la entrega.",
        ],
      },
      {
        heading: "5. Cambios, Garantía y Personalizados",
        items: [
          "Plazo máximo de 7 días calendario desde la recepción del pedido para solicitar un cambio.",
          "El producto debe estar sin uso, sin lavar, sin daños y en su empaque original.",
          "Si el producto presenta falla de fabricación o error de envío por parte nuestra, STAYALIVE cubre el 100% del costo de cambio y envío (reportar con foto dentro de las primeras 48 horas).",
          "Si el cambio es por talla o modelo elegido por error del comprador, queda sujeto a stock y los costos de envío corren por cuenta del cliente.",
          "Los productos personalizados a pedido exclusivo no tienen cambio ni devolución, salvo defecto de fábrica comprobado.",
        ],
      },
      {
        heading: "6. Cuenta de Usuario y Propiedad Intelectual",
        items: [
          "El usuario es responsable de mantener la confidencialidad de sus credenciales en Mi Cuenta y brindar datos verídicos.",
          "Los logotipos, fotografías, gráficas y composiciones visuales propias de STAYALIVE están protegidos y no pueden reproducirse comercialmente sin autorización.",
        ],
      },
    ],
  },

  privacidad: {
    theme: "sage",
    eyebrow: "PROTECCIÓN DE DATOS · STAYALIVE",
    title: "Política de Privacidad",
    subtitle:
      "Última actualización: Diciembre 2026 · Conoce cómo recopilamos, usamos y protegemos tu información.",
    primaryAction: {
      label: "Ir a Mi Cuenta",
      route: "/cuenta",
      external: false,
    },
    secondaryAction: {
      label: "Ver Términos y Condiciones",
      route: "/info/terminos",
      external: false,
    },
    blocks: [
      {
        heading: "1. Datos que recopilamos",
        items: [
          "Cuenta y contacto: nombre, apellido, correo electrónico y teléfono/WhatsApp registrados en tu perfil.",
          "Envío y pedido: nombre completo, DNI (requerido por Olva Courier), dirección, distrito, provincia, referencia y detalle de tu orden.",
          "Pagos y preferencias: comprobación de pago vía Mercado Pago o Yape/Plin (no almacenamos datos completos de tarjetas), favoritos guardados y suscripción al boletín.",
        ],
      },
      {
        heading: "2. Uso y protección de la información",
        items: [
          "Usamos tus datos exclusivamente para producir, procesar y despachar tus pedidos, brindarte soporte y gestionar tu historial en Mi Cuenta.",
          "No vendemos ni alquilamos tus datos personales. Solo se comparten con servicios esenciales de nube, pasarela de pago y Olva Courier para cumplir con tu entrega.",
          "Utilizamos almacenamiento local del navegador (localStorage) para conservar tus favoritos y preferencias de navegación.",
        ],
      },
      {
        heading: "3. Tus derechos",
        items: [
          "Puedes editar tus datos en cualquier momento desde Mi Cuenta o solicitar su eliminación / baja del boletín escribiéndonos por WhatsApp o Instagram @stayalive.pe.",
        ],
      },
    ],
  },
};

export default function InfoPage({ section }) {
  const { slug } = useParams();
  const navigate = useNavigate();

  const currentKey = section || slug || "nosotros";
  const isHelpPage = Boolean(HELP_PAGES[currentKey]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentKey]);

  // --- VISTA SIMPLIFICADA Y CENTRADA PARA "AYUDA" ---
  if (isHelpPage) {
    const helpData = HELP_PAGES[currentKey];

    return (
      <div className={`sa-help-page theme-${helpData.theme}`}>
        <div className="sa-help-backdrop-pattern">
          <div className="sa-help-card">
            <span className="sa-help-eyebrow">{helpData.eyebrow}</span>
            <h1 className="sa-help-title">{helpData.title}</h1>
            <p className="sa-help-subtitle">{helpData.subtitle}</p>

            {/* Botones principales de acción (WhatsApp / Olva / etc.) */}
            <div className="sa-help-actions">
              {helpData.primaryAction.external ? (
                <a
                  href={helpData.primaryAction.href}
                  target="_blank"
                  rel="noreferrer"
                  className="sa-btn-dark"
                >
                  {helpData.primaryAction.label}
                </a>
              ) : (
                <button
                  type="button"
                  className="sa-btn-dark"
                  onClick={() => navigate(helpData.primaryAction.route)}
                >
                  {helpData.primaryAction.label}
                </button>
              )}

              {helpData.secondaryAction &&
                (helpData.secondaryAction.external ? (
                  <a
                    href={helpData.secondaryAction.href}
                    target="_blank"
                    rel="noreferrer"
                    className="sa-btn-soft"
                  >
                    {helpData.secondaryAction.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    className="sa-btn-soft"
                    onClick={() => navigate(helpData.secondaryAction.route)}
                  >
                    {helpData.secondaryAction.label}
                  </button>
                ))}
            </div>

            <div className="sa-help-divider" />

            {/* Bloques de información clara */}
            <div className="sa-help-blocks">
              {helpData.blocks.map((block, idx) => (
                <div className="sa-help-block" key={idx}>
                  <h3>{block.heading}</h3>
                  <ul>
                    {block.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Navegación rápida entre pestañas de Ayuda */}
            <div className="sa-help-quicknav">
              <button
                type="button"
                className={currentKey === "contacto" ? "is-active" : ""}
                onClick={() => navigate("/info/contacto")}
              >
                Contáctanos
              </button>
              <button
                type="button"
                className={currentKey === "seguimiento" ? "is-active" : ""}
                onClick={() => navigate("/info/seguimiento")}
              >
                Seguimiento Olva
              </button>
              <button
                type="button"
                className={currentKey === "envio" ? "is-active" : ""}
                onClick={() => navigate("/info/envio")}
              >
                Envíos
              </button>
              <button
                type="button"
                className={currentKey === "cambios" ? "is-active" : ""}
                onClick={() => navigate("/info/cambios")}
              >
                Cambios y garantía
              </button>
              <button
                type="button"
                className={currentKey === "terminos" ? "is-active" : ""}
                onClick={() => navigate("/info/terminos")}
              >
                Términos
              </button>
              <button
                type="button"
                className={currentKey === "privacidad" ? "is-active" : ""}
                onClick={() => navigate("/info/privacidad")}
              >
                Privacidad
              </button>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    );
  }

  // --- VISTA EDITORIAL PARA "ACERCA DE" ---
  const pageData = ABOUT_PAGES[currentKey] || ABOUT_PAGES.nosotros;

  return (
    <div className={`sa-info-page theme-${pageData.theme}`}>
      <section className="sa-page-hero">
        <div className="sa-page-hero-inner">
          <span className="sa-page-eyebrow">{pageData.eyebrow}</span>
          <h1 className="sa-page-title">{pageData.title}</h1>
          <p className="sa-page-lead">{pageData.lead}</p>
        </div>
        <div className="sa-scallop-divider" aria-hidden="true" />
      </section>

      <section className="sa-page-editorial">
        <div className="sa-editorial-grid">
          <div className="sa-editorial-copy">
            <span className="sa-script-accent">{pageData.scriptNote}</span>
            {pageData.storyParagraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}

            <div className="sa-editorial-actions">
              <button
                type="button"
                className="sa-btn-dark"
                onClick={() => navigate(pageData.ctaRoute)}
              >
                {pageData.ctaText}
              </button>
              <button
                type="button"
                className="sa-btn-soft"
                onClick={() => navigate("/")}
              >
                Volver al inicio
              </button>
            </div>
          </div>

          <div className="sa-photo-frame">
            <div className="sa-photo-mat">
              <img
                src={pageData.image}
                alt={pageData.title}
                className="sa-photo-img"
              />
            </div>
            <span className="sa-photo-caption">{pageData.imageCaption}</span>
          </div>
        </div>
      </section>

      <section className="sa-page-pillars">
        <div className="sa-pillars-container">
          <h2 className="sa-pillars-heading">{pageData.pillarsTitle}</h2>
          <div className="sa-pillars-grid">
            {pageData.pillars.map((item, idx) => (
              <article className="sa-pillar-card" key={idx}>
                <span className="sa-pillar-num">0{idx + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
