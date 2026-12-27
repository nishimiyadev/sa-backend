import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db, auth } from "@/firebaseConfig";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import "./Cart.css";

const SHIPPING_RATES = {
  lima: { label: "Lima Metropolitana (Olva)", cost: 10 },
  provincia: { label: "Provincias (Olva Courier)", cost: 15 },
};

export default function Cart({
  cart,
  removeFromCart,
  clearCart,
  increaseQuantity,
  decreaseQuantity,
}) {
  const navigate = useNavigate();

  const [shippingZone, setShippingZone] = useState("lima");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + Number(item.precio || 0) * Number(item.cantidad || 1),
        0,
      ),
    [cart],
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || subtotal <= 0) return 0;

    if (appliedCoupon.tipo === "porcentaje") {
      const pct = Math.min(Math.max(Number(appliedCoupon.valor || 0), 0), 100);
      return Number(((subtotal * pct) / 100).toFixed(2));
    }

    if (appliedCoupon.tipo === "fijo") {
      return Math.min(Number(appliedCoupon.valor || 0), subtotal);
    }

    return 0;
  }, [appliedCoupon, subtotal]);

  const shippingCost = useMemo(() => {
    if (cart.length === 0) return 0;
    return SHIPPING_RATES[shippingZone]?.cost ?? 10;
  }, [cart.length, shippingZone]);

  const total = useMemo(
    () =>
      Math.max(
        0,
        Number((subtotal - discountAmount + shippingCost).toFixed(2)),
      ),
    [subtotal, discountAmount, shippingCost],
  );

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    setCouponError("");

    if (!code) {
      setCouponError("Ingresa un código de cupón.");
      return;
    }

    if (subtotal <= 0) {
      setCouponError("Agrega productos antes de aplicar un cupón.");
      return;
    }

    setApplyingCoupon(true);
    try {
      const couponSnap = await getDoc(doc(db, "cupones", code));

      if (!couponSnap.exists()) {
        setCouponError("Ese cupón no existe.");
        setAppliedCoupon(null);
        return;
      }

      const data = couponSnap.data();

      if (data.activo === false) {
        setCouponError("Este cupón no está activo.");
        setAppliedCoupon(null);
        return;
      }

      if (data.minimoCompra && subtotal < Number(data.minimoCompra)) {
        setCouponError(
          `Compra mínima de S/ ${Number(data.minimoCompra).toFixed(2)} para este cupón.`,
        );
        setAppliedCoupon(null);
        return;
      }

      if (typeof data.usosRestantes === "number" && data.usosRestantes <= 0) {
        setCouponError("Este cupón alcanzó su límite de usos.");
        setAppliedCoupon(null);
        return;
      }

      setAppliedCoupon({
        codigo: code,
        tipo: data.tipo || "porcentaje",
        valor: Number(data.valor || 0),
      });
      setCouponInput("");
    } catch (error) {
      console.error("Error validando cupón:", error);
      setCouponError("No se pudo validar el cupón. Intenta de nuevo.");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError("");
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    const user = auth.currentUser;
    if (!user) {
      setMensaje("Debes iniciar sesión para completar la compra.");
      return;
    }

    setLoading(true);
    setMensaje("");

    try {
      const orderPayload = {
        usuarioId: user.uid,
        email: user.email,
        fecha: serverTimestamp(),
        subtotal,
        descuento: discountAmount,
        cuponAplicado: appliedCoupon ? appliedCoupon.codigo : null,
        zonaEnvio: shippingZone,
        costoEnvio: shippingCost,
        total,
        estado: "pendiente",
        estadoPago: "pendiente",
        metodoPago: "mercadopago",
        items: cart.map((item) => ({
          id: item.id,
          nombre: item.nombre,
          precio: Number(item.precio),
          cantidad: Number(item.cantidad),
          variante: item.talla || item.modelo || item.color || null,
          subtotal: Number(item.precio) * Number(item.cantidad),
        })),
      };

      const orderRef = await addDoc(collection(db, "ordenes"), orderPayload);

      const response = await fetch(
        "https://sa-backend-ebo7.onrender.com/create-preference",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: orderRef.id,
            shippingZone,
            shippingCost,
            couponCode: appliedCoupon ? appliedCoupon.codigo : null,
            discountAmount,
            finalTotal: total,
            payer: {
              email: user.email,
            },
            items: cart.map((item) => ({
              id: item.id,
              title: item.nombre,
              unit_price: Number(item.precio),
              quantity: Number(item.cantidad),
            })),
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Respuesta inválida del servidor de pagos");
      }

      const data = await response.json();

      // Listo para tu flujo personalizado: si tu backend devuelve una ruta interna
      // (ej. checkoutUrl) o init_point de Mercado Pago, redirige según corresponda.
      if (data.checkoutUrl) {
        navigate(data.checkoutUrl, {
          state: { orderId: orderRef.id, preferenceData: data, total },
        });
        return;
      }

      if (data.init_point) {
        window.location.href = data.init_point;
        return;
      }

      setMensaje(
        "Orden registrada. Configura la respuesta de tu pasarela personalizada.",
      );
    } catch (error) {
      console.error("Error al procesar checkout:", error);
      setMensaje("Ocurrió un error al iniciar el pago. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sa-cart-page">
      <div className="sa-cart-shell">
        <header className="sa-cart-top">
          <div>
            <h1>Shopping Cart</h1>
            <p className="sa-cart-subtitle">
              STAYALIVE · {cart.length}{" "}
              {cart.length === 1 ? "artículo" : "artículos"} en tu bolsa
            </p>
          </div>
          <button
            type="button"
            className="sa-cart-clear-top"
            onClick={clearCart}
            disabled={cart.length === 0}
          >
            Vaciar carrito
          </button>
        </header>

        {cart.length === 0 ? (
          <div className="sa-cart-empty">
            <ShoppingBag size={36} strokeWidth={1.5} />
            <h2>Tu carrito está vacío</h2>
            <p>Explora cases, polos, hoodies, tazas y packs de STAYALIVE.</p>
            <button
              type="button"
              className="sa-cart-btn-primary"
              onClick={() => navigate("/packs")}
            >
              Ir a la tienda
            </button>
          </div>
        ) : (
          <div className="sa-cart-grid">
            {/* COLUMNA IZQUIERDA: PRODUCTOS */}
            <section
              className="sa-cart-items-col"
              aria-label="Productos en el carrito"
            >
              <div className="sa-cart-table-head">
                <span>PRODUCT</span>
                <span>QUANTITY</span>
                <span>SUBTOTAL</span>
              </div>

              <div className="sa-cart-rows">
                {cart.map((item) => {
                  const itemPrice = Number(item.precio || 0);
                  const itemQty = Number(item.cantidad || 1);
                  const maxStock =
                    typeof item.stock === "number" ? item.stock : Infinity;
                  const variantLabel = [item.talla, item.modelo, item.color]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <article key={item.id} className="sa-cart-row">
                      <div className="sa-cart-prod-info">
                        <img
                          src={item.imagen || item.foto || "/logosa.png"}
                          alt={item.nombre}
                          className="sa-cart-prod-img"
                        />
                        <div className="sa-cart-prod-meta">
                          <h3>{item.nombre}</h3>
                          {variantLabel && (
                            <p className="sa-cart-prod-variant">
                              {variantLabel}
                            </p>
                          )}
                          <p className="sa-cart-prod-unit">
                            S/ {itemPrice.toFixed(2)}
                          </p>
                          <button
                            type="button"
                            className="sa-cart-remove-link"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <Trash2 size={14} /> Remove
                          </button>
                        </div>
                      </div>

                      <div className="sa-cart-qty-cell">
                        <div className="sa-qty-box">
                          <button
                            type="button"
                            onClick={() => decreaseQuantity(item.id)}
                            aria-label="Disminuir cantidad"
                          >
                            <Minus size={14} />
                          </button>
                          <span>{itemQty}</span>
                          <button
                            type="button"
                            onClick={() => increaseQuantity(item.id)}
                            disabled={itemQty >= maxStock}
                            aria-label="Aumentar cantidad"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="sa-cart-subtotal-cell">
                        S/ {(itemPrice * itemQty).toFixed(2)}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="sa-cart-continue">
                <button
                  type="button"
                  className="sa-continue-btn"
                  onClick={() => navigate("/")}
                >
                  <ArrowLeft size={16} /> Continue Shopping
                </button>
              </div>
            </section>

            {/* COLUMNA DERECHA: RESUMEN, CUPÓN Y CHECKOUT */}
            <aside
              className="sa-cart-summary-col"
              aria-label="Resumen de orden"
            >
              <div className="sa-summary-card">
                <h2>Order Summary</h2>

                {/* Selector de zona de envío Olva */}
                <div className="sa-shipping-selector">
                  <label htmlFor="shipping-zone">Envío (Olva Courier)</label>
                  <select
                    id="shipping-zone"
                    value={shippingZone}
                    onChange={(e) => setShippingZone(e.target.value)}
                  >
                    <option value="lima">Lima Metropolitana — S/ 10.00</option>
                    <option value="provincia">Provincias — S/ 15.00</option>
                  </select>
                </div>

                <div className="sa-summary-lines">
                  <div className="sa-summary-line">
                    <span>Subtotal</span>
                    <span>S/ {subtotal.toFixed(2)}</span>
                  </div>

                  {appliedCoupon && (
                    <div className="sa-summary-line discount">
                      <span>Cupón ({appliedCoupon.codigo})</span>
                      <span>- S/ {discountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="sa-summary-line">
                    <span>Shipping</span>
                    <span>S/ {shippingCost.toFixed(2)}</span>
                  </div>

                  <div className="sa-summary-total-row">
                    <span>Total</span>
                    <strong>S/ {total.toFixed(2)}</strong>
                  </div>
                </div>

                {/* Cupón */}
                <div className="sa-coupon-box">
                  <span className="sa-coupon-label">COUPON CODE</span>
                  {appliedCoupon ? (
                    <div className="sa-coupon-active">
                      <span>
                        <Tag size={14} /> {appliedCoupon.codigo} aplicado
                      </span>
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        aria-label="Quitar cupón"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleApplyCoupon}
                      className="sa-coupon-form"
                    >
                      <input
                        type="text"
                        placeholder="Enter code"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        aria-label="Código de cupón"
                      />
                      <button
                        type="submit"
                        className="sa-coupon-apply-btn"
                        disabled={applyingCoupon}
                      >
                        {applyingCoupon ? "..." : "Apply"}
                      </button>
                    </form>
                  )}
                  {couponError && (
                    <p className="sa-coupon-error">{couponError}</p>
                  )}
                </div>

                {/* Botón principal de pago */}
                <button
                  type="button"
                  className="sa-checkout-btn"
                  onClick={handleCheckout}
                  disabled={loading}
                >
                  {loading ? "Procesando..." : "Proceed to Checkout →"}
                </button>

                <div className="sa-payment-badges">
                  <span>Mercado Pago</span>
                  <span>Yape / Plin</span>
                  <span>Olva Perú</span>
                </div>

                {mensaje && <p className="sa-cart-error-msg">{mensaje}</p>}
              </div>

              <div className="sa-guarantee-box">
                <ShieldCheck size={20} strokeWidth={1.8} />
                <div>
                  <h3>STAYALIVE QUALITY &amp; EXCHANGE</h3>
                  <p>
                    Cambios hasta por 7 días. Si el fallo es nuestro, cubrimos
                    el costo de envío del cambio.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
