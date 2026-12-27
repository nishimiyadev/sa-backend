import { useParams } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import Footer from "@/modules/core/componentes/Footer";
import RhodeSection from "@/modules/products/components/RhodeSection";
import "./ProductDetail.css";

const normalize = (val = "") =>
  val
    .toString()
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const ACCORDION_CONFIG = {
  case: {
    fallbackDesc:
      "Carcasa protectora con bordes elevados para pantalla y cámara. Impresión de alta definición resistente al roce diario.",
    fit: "Verifica el modelo exacto en Ajustes > General > Información de tu teléfono antes de confirmar tu compra.",
    care: "Limpia con un paño suave ligeramente húmedo. Evita alcohol puro o solventes fuertes sobre el diseño.",
  },
  ropa: {
    fallbackDesc:
      "Prenda confeccionada en algodón de alto gramaje con estampado DTF de acabado suave y colores vibrantes.",
    fit: "Corte cómodo pensado para el día a día. Si buscas un calce más holgado (oversize), te sugerimos elegir una talla más.",
    care: "Lavar al revés con agua fría, no usar lejía, secar a la sombra y no planchar directamente sobre el estampado.",
  },
  taza: {
    fallbackDesc:
      "Taza de cerámica resistente de 11 oz con acabado brillante y estampado de alta durabilidad.",
    fit: "Capacidad estándar de 325 ml aprox., ideal para bebidas calientes o frías.",
    care: "Lavar con esponja suave para conservar el brillo del diseño por más tiempo.",
  },
  totebag: {
    fallbackDesc:
      "Tote bag de tela resistente con asas reforzadas y estampado DTF de alta definición.",
    fit: "Espacio amplio ideal para cuadernos, tablet, botella y esenciales diarios.",
    care: "Lavar a mano con agua fría y secar al aire libre. Planchar solo por el revés.",
  },
  pack: {
    fallbackDesc:
      "Set curado con piezas exclusivas de la colección StayAlive a precio especial de combo.",
    fit: "Selecciona las opciones disponibles del pack antes de agregar al carrito.",
    care: "Cada artículo del pack incluye acabados duraderos; sigue los cuidados habituales de prendas y accesorios.",
  },
  accesorios: {
    fallbackDesc:
      "Accesorio de edición limitada diseñado por StayAlive con materiales duraderos.",
    fit: "Tamaño práctico y ligero listo para usar o coleccionar.",
    care: "Mantener lejos de humedad extrema o fricción con objetos metálicos.",
  },
};

const POLICY_WARRANTY_RETURNS =
  "Cobertura por defectos de fabricación o impresión al recibir tu pedido. Para cambios por talla o soporte, escríbenos con tu número de orden dentro de los 7 días posteriores a la entrega.";

export default function ProductDetail({ addToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("iPhone");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeAccordion, setActiveAccordion] = useState("DESCRIPTION");
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const savedFavs = JSON.parse(
      localStorage.getItem("stayalive_favorites") || "[]",
    );
    setIsFavorite(savedFavs.includes(id));
  }, [id]);

  const handleToggleFavorite = () => {
    if (!product) return;
    const current = JSON.parse(
      localStorage.getItem("stayalive_favorites") || "[]",
    );
    const exists = current.includes(product.id);
    const updated = exists
      ? current.filter((itemId) => itemId !== product.id)
      : [...current, product.id];

    localStorage.setItem("stayalive_favorites", JSON.stringify(updated));
    setIsFavorite(!exists);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setSelectedBrand("iPhone");
        setSelectedModel("");
        setSelectedSize("");
        setSelectedColor("");
        setQuantity(1);
        setActiveAccordion("DESCRIPTION");

        const ref = doc(db, "productos", id);
        const snap = await getDoc(ref);

        if (!isMounted) return;

        if (snap.exists()) {
          const data = { id: snap.id, ...snap.data() };
          setProduct(data);
          const firstImg =
            data.imagen ||
            (Array.isArray(data.imagenes) && data.imagenes[0]) ||
            "";
          setActiveImage(firstImg);
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("Error cargando detalle del producto:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo({ top: 0, behavior: "instant" });

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Galería unificada
  const galleryImages = useMemo(() => {
    if (!product) return [];
    const rawList = [
      product.imagen,
      ...(Array.isArray(product.imagenes) ? product.imagenes : []),
      ...(Array.isArray(product.galeria) ? product.galeria : []),
      product.rhodeDetails?.imagenDetalle,
      product.rhodeDetails?.imagenSecundaria,
    ].filter(Boolean);

    return [...new Set(rawList)];
  }, [product]);

  // Clasificación normalizada de categoría
  const catType = useMemo(() => {
    const cat = normalize(product?.categoria);
    if (cat.includes("case")) return "case";
    if (
      ["polo", "polos", "hoodie", "hoodies", "baby tee", "polera"].includes(cat)
    ) {
      return "ropa";
    }
    if (cat.includes("taza")) return "taza";
    if (cat.includes("tote")) return "totebag";
    if (cat.includes("pack") || cat.includes("set")) return "pack";
    return "accesorios";
  }, [product?.categoria]);

  // Modelos compatibles
  const availableModels = useMemo(() => {
    const list = product?.modelosCompatibles || [];
    const byBrand = list.filter((m) =>
      normalize(m).includes(normalize(selectedBrand)),
    );
    return byBrand.length > 0 ? byBrand : list;
  }, [product?.modelosCompatibles, selectedBrand]);

  // Tallas disponibles
  const availableSizes = useMemo(() => {
    if (product?.ropaDetails?.tallas?.length > 0) {
      return product.ropaDetails.tallas;
    }
    if (product?.tallas?.length > 0) {
      return product.tallas;
    }
    return catType === "ropa" ? ["S", "M", "L", "XL"] : [];
  }, [product, catType]);

  // Colores disponibles
  const availableColors = useMemo(() => {
    if (product?.ropaDetails?.colores?.length > 0) {
      return product.ropaDetails.colores;
    }
    if (product?.colores?.length > 0) {
      return product.colores;
    }
    return [];
  }, [product]);

  // Datos dinámicos para RhodeSection
  const rhodeData = useMemo(() => {
    if (!product) return null;

    if (product.rhodeDetails && Object.keys(product.rhodeDetails).length > 0) {
      return {
        ...product.rhodeDetails,
        imagenDetalle: product.rhodeDetails.imagenDetalle || product.imagen,
      };
    }

    return {
      titulo: product.nombre,
      material:
        product.ropaDetails?.material ||
        product.material ||
        "Materiales seleccionados de alta durabilidad",
      perks:
        product.ropaDetails?.tipo ||
        product.descripcion ||
        "Uso diario y coleccionistas",
      fyi: "Edición exclusiva StayAlive · Diseño editorial",
      imagenDetalle: product.imagen,
    };
  }, [product]);

  // Acordeones dinámicos (1ro: Descripción completa)
  const accordionItems = useMemo(() => {
    if (!product) return [];
    const info = ACCORDION_CONFIG[catType] || ACCORDION_CONFIG.accesorios;

    return [
      {
        key: "DESCRIPTION",
        label: "Descripción",
        body: product.descripcion?.trim() || info.fallbackDesc,
      },
      {
        key: "FIT",
        label:
          catType === "ropa"
            ? "Guía de tallas y calce"
            : catType === "case"
              ? "Compatibilidad"
              : "Medidas y capacidad",
        body: info.fit,
      },
      {
        key: "CARE",
        label: "Cuidados",
        body: info.care,
      },
      {
        key: "RETURNS",
        label: "Cambios y garantía",
        body: POLICY_WARRANTY_RETURNS,
      },
    ];
  }, [catType, product]);

  if (loading) {
    return <div className="pd-state">Cargando producto...</div>;
  }

  if (!product) {
    return <div className="pd-state">Producto no encontrado.</div>;
  }

  const stockDisponible =
    product.stock !== undefined ? Number(product.stock) : 99;
  const sinStock = stockDisponible <= 0;
  const hasMultipleImages = galleryImages.length > 1;

  const requiereModelo = availableModels.length > 0;
  const requiereTalla = availableSizes.length > 0;
  const requiereColor = availableColors.length > 0;

  const faltanOpciones =
    sinStock ||
    (requiereModelo && !selectedModel) ||
    (requiereTalla && !selectedSize) ||
    (requiereColor && !selectedColor);

  const precioActual = Number(product.precio || 0);
  const precioAntes = Number(product.precioOriginal || 0);
  const tieneDescuento = precioAntes > precioActual;

  const handleAddToCart = () => {
    if (faltanOpciones) return;

    const variantKey = [selectedSize, selectedColor, selectedModel]
      .filter(Boolean)
      .join("-");

    for (let i = 0; i < quantity; i++) {
      addToCart({
        ...product,
        id: variantKey ? `${product.id}_${variantKey}` : product.id,
        productId: product.id,
        imagen: activeImage || product.imagen,
        modelo: selectedModel || null,
        talla: selectedSize || null,
        color: selectedColor || null,
      });
    }
  };

  return (
    <div className="pd-page">
      <div className="pd-container">
        {/* COLUMNA IZQUIERDA: MINIATURAS (SOLO SI HAY +1 FOTO) + FOTO PRINCIPAL */}
        <section
          className={`pd-gallery-col ${!hasMultipleImages ? "is-single-image" : ""}`}
        >
          {hasMultipleImages && (
            <div
              className="pd-thumbs"
              role="list"
              aria-label="Vistas del producto"
            >
              {galleryImages.map((imgUrl, idx) => {
                const isSelected = (activeImage || galleryImages[0]) === imgUrl;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    className={`pd-thumb-btn ${isSelected ? "is-active" : ""}`}
                    onClick={() => setActiveImage(imgUrl)}
                    aria-label={`Ver imagen ${idx + 1}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.nombre} vista ${idx + 1}`}
                    />
                  </button>
                );
              })}
            </div>
          )}

          <div className="pd-main-stage">
            <span className="pd-badge">
              {product.badge || "LIMITED EDITION"}
            </span>
            <img
              src={activeImage || product.imagen}
              alt={product.nombre}
              className="pd-main-img"
            />
          </div>
        </section>

        {/* COLUMNA DERECHA: INFO, VARIANTES Y COMPRA */}
        <section className="pd-info-col">
          <div className="pd-breadcrumb">
            <span>Catálogo</span>
            <span>•</span>
            <span>{product.categoria || "Producto"}</span>
          </div>

          <h1 className="pd-title">{product.nombre}</h1>

          <div className="pd-rating-row">
            <span className="pd-stars">★★★★★</span>
            <span className="pd-rating-text">4.9 (79 reseñas)</span>
          </div>

          <div className="pd-price-block">
            <span className="pd-price">S/ {precioActual.toFixed(2)}</span>
            {tieneDescuento && (
              <span className="pd-price-old">S/ {precioAntes.toFixed(2)}</span>
            )}
          </div>

          <div className="pd-divider" />

          {/* SELECTOR DE MODELO (Case o productos con modelosCompatibles) */}
          {requiereModelo && (
            <div className="pd-option-group">
              <div className="pd-option-header">
                <span className="pd-option-label">Modelo de celular:</span>
                {selectedModel && (
                  <span className="pd-option-value">{selectedModel}</span>
                )}
              </div>

              <div className="pd-brand-pills">
                {["iPhone", "Samsung", "Xiaomi", "Motorola"].map((marca) => (
                  <button
                    type="button"
                    key={marca}
                    className={`pd-brand-pill ${
                      selectedBrand === marca ? "is-active" : ""
                    }`}
                    onClick={() => {
                      setSelectedBrand(marca);
                      setSelectedModel("");
                    }}
                  >
                    {marca}
                  </button>
                ))}
              </div>

              <select
                className="pd-select"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                aria-label="Seleccionar modelo de celular"
              >
                <option value="">Selecciona tu modelo ({selectedBrand})</option>
                {availableModels.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* SELECTOR DE TALLA (Ropa o productos con tallas) */}
          {requiereTalla && (
            <div className="pd-option-group">
              <div className="pd-option-header">
                <span className="pd-option-label">Talla:</span>
                {selectedSize && (
                  <span className="pd-option-value">{selectedSize}</span>
                )}
              </div>
              <div className="pd-pills-row">
                {availableSizes.map((talla) => (
                  <button
                    type="button"
                    key={talla}
                    className={`pd-choice-pill ${
                      selectedSize === talla ? "is-active" : ""
                    }`}
                    onClick={() => setSelectedSize(talla)}
                  >
                    {talla}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SELECTOR DE COLOR */}
          {requiereColor && (
            <div className="pd-option-group">
              <div className="pd-option-header">
                <span className="pd-option-label">Color:</span>
                {selectedColor && (
                  <span className="pd-option-value">{selectedColor}</span>
                )}
              </div>
              <div className="pd-pills-row">
                {availableColors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    className={`pd-choice-pill ${
                      selectedColor === color ? "is-active" : ""
                    }`}
                    onClick={() => setSelectedColor(color)}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* INFO DE PRENDA O CONTENIDO DE PACK */}
          {product.ropaDetails?.tipo && (
            <div className="pd-tag-inline">
              <span>Corte / Estilo: {product.ropaDetails.tipo}</span>
            </div>
          )}

          {catType === "pack" &&
            Array.isArray(product.itemsPack) &&
            product.itemsPack.length > 0 && (
              <div className="pd-option-group">
                <span className="pd-option-label">Incluye en el pack:</span>
                <ul className="pd-pack-list">
                  {product.itemsPack.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

          {/* CANTIDAD + BOTÓN PRINCIPAL */}
          <div className="pd-cta-row">
            <div className="pd-qty-box">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={sinStock || quantity <= 1}
                aria-label="Disminuir cantidad"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(stockDisponible, q + 1))
                }
                disabled={sinStock || quantity >= stockDisponible}
                aria-label="Aumentar cantidad"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className="pd-add-btn"
              disabled={faltanOpciones}
            >
              {sinStock
                ? "AGOTADO"
                : faltanOpciones
                  ? "ELIGE UNA OPCIÓN"
                  : "AGREGAR AL CARRITO"}
            </button>
            <button
              type="button"
              onClick={handleToggleFavorite}
              className={`pd-fav-btn ${isFavorite ? "is-active" : ""}`}
              aria-label={
                isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"
              }
              title={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill={isFavorite ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
          </div>

          {/* ACORDEONES MINIMALISTAS */}
          <div className="pd-accordions">
            {accordionItems.map((item) => {
              const isOpen = activeAccordion === item.key;
              return (
                <div
                  key={item.key}
                  className={`pd-acc-row ${isOpen ? "is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="pd-acc-trigger"
                    onClick={() => setActiveAccordion(isOpen ? "" : item.key)}
                  >
                    <span>{item.label}</span>
                    <span className="pd-acc-icon">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <div className="pd-acc-panel">
                      <p>{item.body}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* SECCIÓN RHODE DINÁMICA PARA TODAS LAS CATEGORÍAS */}
      {rhodeData && (
        <>
          <RhodeSection
            rhodeDetails={rhodeData}
            categoria={product.categoria}
            brand={selectedBrand}
            tallas={availableSizes}
            colores={availableColors}
            image={product.imagen}
          />

          {rhodeData.imagenSecundaria && (
            <RhodeSection
              rhodeDetails={{
                ...rhodeData,
                titulo: rhodeData.tituloSecundario || "Designed to Stand Out",
                imagenDetalle: rhodeData.imagenSecundaria,
              }}
              categoria={product.categoria}
              brand={selectedBrand}
              tallas={availableSizes}
              colores={availableColors}
              reverse={true}
            />
          )}
        </>
      )}

      <Footer />
    </div>
  );
}
