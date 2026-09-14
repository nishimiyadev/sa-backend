import { useParams } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import "./ProductDetail.css";
import Footer from "@/modules/core/componentes/Footer";
import RhodeSection from "@/modules/products/components/RhodeSection";
export default function ProductDetail({ addToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedBrand, setSelectedBrand] = useState("iPhone");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeAccordion, setActiveAccordion] = useState("ABOUT");

  // Ref para el efecto de movimiento de la imagen
  const imageRef = useRef(null);
  useEffect(() => {
    const fetchProduct = async () => {
      const ref = doc(db, "productos", id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        setProduct({ id: snap.id, ...data });
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
    // Lógica del movimiento dinámico al deslizar (Parallax)
    const handleScroll = () => {
      if (imageRef.current) {
        const scrollValue = window.scrollY;
        const offset = imageRef.current.offsetTop;
        if (scrollValue > offset - window.innerHeight) {
          // Mueve la imagen ligeramente hacia arriba o abajo
          const yPos = (scrollValue - offset) * 0.1;
          imageRef.current.style.transform = `translateY(${yPos}px)`;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [id]);

  if (!product) return <div className="loading">Cargando...</div>;

  // Depuración - verificar datos del producto
  console.log("Datos del producto:", product);
  console.log("Categoría:", product.categoria);
  console.log("Modelos compatibles:", product.modelosCompatibles);
  console.log("Ropa details:", product.ropaDetails);
  console.log("Rhode details:", product.rhodeDetails);

  const getDeliveryDate = () => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() + 3);
    const end = new Date(today);
    end.setDate(today.getDate() + 7);
    const options = { month: "long", day: "numeric" };
    return `${start.toLocaleDateString("en-US", options)} - ${end.toLocaleDateString("en-US", options)}`;
  };

  const filteredModels = product.modelosCompatibles || [];

  const handleAddToCart = () => {
    let productToAdd = { ...product, cantidad: quantity };

    // Validación según categoría
    if (product.categoria === "Case") {
      if (!selectedModel) {
        alert("Por favor, selecciona un modelo de celular.");
        return;
      }
      productToAdd.modelo = selectedModel;
    } else if (
      ["Polo", "Polos", "Hoodie", "Baby Tee"].includes(product.categoria)
    ) {
      if (!selectedSize) {
        alert("Por favor, selecciona una talla.");
        return;
      }
      productToAdd.talla = selectedSize;
      if (selectedColor) {
        productToAdd.color = selectedColor;
      }
    } else if (product.categoria === "Taza") {
      if (!selectedColor) {
        alert("Por favor, selecciona un color.");
        return;
      }
      productToAdd.color = selectedColor;
    }

    addToCart(productToAdd);
  };
  return (
    <div className="product-detail-page">
      {/* SECCIÓN SUPERIOR: LIMITADA A 1200PX */}
      <div className="product-layout-container">
        {/* LADO IZQUIERDO: GALERÍA */}
        <section className="product-images-side">
          <div className="sticky-wrapper">
            <span className="badge-promo">LIMITED EDITION</span>
            <img
              src={product.imagen}
              alt={product.nombre}
              className="main-product-img"
            />
          </div>
        </section>

        {/* LADO DERECHO: COMPRA Y DETALLES */}
        <section className="product-purchase-side">
          <div className="product-meta">
            <span className="stars-rating">4.9 ★★★★★</span>
            <span className="reviews-count">79 Reviews</span>
          </div>

          <h1 className="product-name">{product.nombre}</h1>
          <p className="current-price">
            S/ {Number(product.precio).toFixed(2)}
          </p>
          <p className="product-mini-desc">{product.descripcion}</p>

          <div className="divider"></div>

          {/* SELECTORES DINÁMICOS SEGÚN CATEGORÍA */}
          {product.categoria === "Case" ? (
            <>
              {/* SELECTOR DE MARCA PARA CASES */}
              <div className="brand-selector-container">
                <div className="brand-toggle-capsule">
                  {["iPhone", "Samsung", "Xiaomi", "Motorola"].map((marca) => (
                    <button
                      key={marca}
                      className={`toggle-btn ${selectedBrand === marca ? "active" : ""}`}
                      onClick={() => {
                        setSelectedBrand(marca);
                        setSelectedModel("");
                      }}
                    >
                      {marca}
                    </button>
                  ))}
                </div>
              </div>

              {/* SELECTOR DE MODELO */}
              <div className="selector-group">
                <select
                  className="device-dropdown"
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                >
                  <option value="">Choose your {selectedBrand} model</option>
                  {filteredModels.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : ["Polo", "Polos", "Hoodie", "Baby Tee"].includes(
              product.categoria,
            ) ? (
            <>
              {/* SELECTOR DE TALLA PARA ROPA */}
              <div className="selector-group">
                <label className="selector-label">Talla:</label>
                <div className="size-selector">
                  {(product.ropaDetails?.tallas || ["S", "M", "L", "XL"]).map(
                    (talla) => (
                      <button
                        key={talla}
                        className={`size-btn ${selectedSize === talla ? "active" : ""}`}
                        onClick={() => setSelectedSize(talla)}
                      >
                        {talla}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* SELECTOR DE COLOR */}
              {product.ropaDetails?.colores &&
                product.ropaDetails.colores.length > 0 && (
                  <div className="selector-group">
                    <label className="selector-label">Color:</label>
                    <div className="color-selector">
                      {product.ropaDetails.colores.map((color) => (
                        <button
                          key={color}
                          className={`color-btn ${selectedColor === color ? "active" : ""}`}
                          onClick={() => setSelectedColor(color)}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              {/* TIPO DE PRENDA */}
              {product.ropaDetails?.tipo && (
                <div className="product-type-info">
                  <span className="type-badge">{product.ropaDetails.tipo}</span>
                </div>
              )}
            </>
          ) : product.categoria === "Taza" ? (
            <>
              {/* SELECTOR DE COLOR PARA TAZA */}
              {product.colores && product.colores.length > 0 && (
                <div className="selector-group">
                  <label className="selector-label">Color:</label>
                  <div className="color-selector">
                    {product.colores.map((color) => (
                      <button
                        key={color}
                        className={`color-btn ${selectedColor === color ? "active" : ""}`}
                        onClick={() => setSelectedColor(color)}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}

          {/* CANTIDAD Y BOTÓN */}
          <div className="purchase-row-container">
            <div className="quantity-selector-velvet">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                -
              </button>
              <span className="qty-number">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)}>+</button>
            </div>
            <button
              onClick={handleAddToCart}
              className="main-add-btn"
              disabled={
                (product.categoria === "Case" && !selectedModel) ||
                (["Polo", "Polos", "Hoodie", "Baby Tee"].includes(
                  product.categoria,
                ) &&
                  !selectedSize) ||
                (product.categoria === "Taza" && !selectedColor)
              }
            >
              ADD TO CART
            </button>
          </div>

          {/* INFO ENVÍO */}
          <div className="shipping-mini-info">
            <span>
              🚚 Est. delivery: <strong>{getDeliveryDate()}</strong>
            </span>
            <span>🛡️ 1 Year Warranty</span>
            <span>🔄 Free Returns</span>
          </div>

          {/* ACORDEONES */}
          <div className="details-accordion">
            {["ABOUT", "WARRANTY", "SHIPPING", "RETURNS"].map((tab) => (
              <div
                key={tab}
                className={`acc-item ${activeAccordion === tab ? "open" : ""}`}
              >
                <button
                  onClick={() =>
                    setActiveAccordion(activeAccordion === tab ? "" : tab)
                  }
                >
                  {tab} <span>{activeAccordion === tab ? "−" : "+"}</span>
                </button>
                <div className="acc-content">
                  <div className="acc-text-inner">
                    <p>
                      Detalles premium sobre nuestro proceso de{" "}
                      {tab.toLowerCase()}.
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* --- SECCIÓN RHODE DINÁMICA --- */}
      {product.categoria === "Case" && product.rhodeDetails?.titulo && (
        <>
          {/* Primera sección: Texto a la izquierda, Imagen a la derecha */}
          <RhodeSection
            rhodeDetails={product.rhodeDetails}
            brand={selectedBrand}
          />

          {/* Segunda sección: Imagen a la izquierda, Texto a la derecha (reverse) */}
          <RhodeSection
            rhodeDetails={product.rhodeDetails}
            brand={selectedBrand}
            reverse={true}
          />
        </>
      )}
      <Footer />
    </div>
  );
}
