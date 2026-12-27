import React, { useState, useEffect } from "react";
import { initMercadoPago, Payment } from "@mercadopago/sdk-react";
import "./Checkout.css";

// Inicializa Mercado Pago una sola vez fuera del componente
initMercadoPago(import.meta.env.VITE_MP_PUBLIC_KEY, {
  locale: "es-PE",
});

const SHIPPING_RATES = {
  lima: {
    label: "Envío Lima Metropolitana (Olva / Motorizado 24-48h)",
    cost: 10,
  },
  provincia: {
    label: "Envío Provincias Perú (Olva Courier / Shalom)",
    cost: 18,
  },
  pickup: { label: "Recojo en punto de entrega (Lima)", cost: 0 },
};

const UPSELL_PRODUCTS = [
  {
    id: "upsell-case-1",
    title: "The Strokes Minimalist Phone Case",
    price: 45,
    image: "/iconsa.png",
  },
  {
    id: "upsell-tote-1",
    title: "StayAlive Heavyweight Tote Bag",
    price: 38,
    image: "/iconsa.png",
  },
];

export default function Checkout({
  cartItems = [],
  onAddUpsell,
  onClearCart,
  user,
}) {
  // Paso activo: 1 = Information, 2 = Shipping, 3 = Payment
  const [step, setStep] = useState(1);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [paymentResult, setPaymentResult] = useState(null);

  // Datos del cliente y envío
  const [formInfo, setFormInfo] = useState({
    email: user?.email || "",
    firstName: "",
    lastName: "",
    address: "",
    apartment: "",
    district: "",
    city: "Lima",
    region: "lima", // 'lima' | 'provincia'
    phone: "",
    newsletter: true,
  });

  const [shippingMethod, setShippingMethod] = useState("lima");
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");

  useEffect(() => {
    if (formInfo.region === "provincia" && shippingMethod !== "pickup") {
      setShippingMethod("provincia");
    } else if (formInfo.region === "lima" && shippingMethod === "provincia") {
      setShippingMethod("lima");
    }
  }, [formInfo.region]);

  // Cálculos dinámicos
  const subtotal = cartItems.reduce(
    (sum, item) =>
      sum + Number(item.price || item.unit_price) * Number(item.quantity),
    0,
  );
  const shippingCost = SHIPPING_RATES[shippingMethod]?.cost || 0;
  const total = Math.max(0, subtotal + shippingCost - appliedDiscount);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = discountCode.trim().toUpperCase();
    if (code === "STAY10") {
      setAppliedDiscount(Number((subtotal * 0.1).toFixed(2)));
      setCouponError("");
    } else {
      setAppliedDiscount(0);
      setCouponError("Código no válido");
    }
  };

  const handleContinueToShipping = (e) => {
    e.preventDefault();
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleContinueToPayment = (e) => {
    e.preventDefault();
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Callback que ejecuta el Brick de Mercado Pago al dar clic en Pagar
  const handleBrickSubmit = async ({ formData }) => {
    setLoadingPayment(true);
    try {
      const response = await fetch(
        "https://sa-backend-ebo7.onrender.com/process_payment",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            formData,
            orderDetails: {
              customer: formInfo,
              shippingMethod,
              shippingCost,
              discountAmount: appliedDiscount,
              items: cartItems.map((item) => ({
                id: item.id,
                title: item.title || item.name,
                unit_price: Number(item.price || item.unit_price),
                quantity: Number(item.quantity),
              })),
            },
          }),
        },
      );

      const data = await response.json();
      setPaymentResult(data);

      if (data.status === "approved" && onClearCart) {
        onClearCart();
      }
    } catch (err) {
      setPaymentResult({
        status: "rejected",
        status_detail: "Error de conexión con el servidor",
      });
    } finally {
      setLoadingPayment(false);
    }
  };

  // Pantalla de confirmación tras procesar el pago
  if (paymentResult) {
    return (
      <div className="rhode-checkout-confirmation">
        <div className="confirmation-box">
          <h1 className="rhode-logo">stayalive</h1>
          {paymentResult.status === "approved" ? (
            <>
              <span className="status-badge approved">
                Orden Confirmada #{paymentResult.id}
              </span>
              <h2>Gracias por tu compra, {formInfo.firstName}.</h2>
              <p>
                Hemos enviado el resumen de tu pedido a{" "}
                <strong>{formInfo.email}</strong>. Prepararemos tu envío hacia{" "}
                {formInfo.district}, {formInfo.city}.
              </p>
            </>
          ) : paymentResult.status === "in_process" ||
            paymentResult.status === "pending" ? (
            <>
              <span className="status-badge pending">
                Pago Pendiente #{paymentResult.id}
              </span>
              <h2>Tu orden está reservada</h2>
              <p>
                Completa el pago en tu app bancaria o agente para confirmar el
                despacho.
              </p>
            </>
          ) : (
            <>
              <span className="status-badge rejected">Pago Rechazado</span>
              <h2>No pudimos procesar tu tarjeta</h2>
              <p>
                Verifica los datos o intenta con otro medio de pago (Yape o
                tarjeta).
              </p>
              <button
                className="rhode-btn-primary"
                onClick={() => setPaymentResult(null)}
              >
                Intentar nuevamente
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rhode-checkout-wrapper">
      {/* COLUMNA IZQUIERDA: FORMULARIO Y PASARELA */}
      <div className="rhode-checkout-left">
        <div className="rhode-left-inner">
          <header className="rhode-checkout-header">
            <a href="/" className="rhode-logo">
              stayalive
            </a>
            <nav className="rhode-breadcrumbs">
              <a href="/cart">Cart</a>
              <span>&rsaquo;</span>
              <button
                type="button"
                className={step === 1 ? "active" : step > 1 ? "completed" : ""}
                onClick={() => setStep(1)}
              >
                Information
              </button>
              <span>&rsaquo;</span>
              <button
                type="button"
                disabled={step < 2}
                className={step === 2 ? "active" : step > 2 ? "completed" : ""}
                onClick={() => step >= 2 && setStep(2)}
              >
                Shipping
              </button>
              <span>&rsaquo;</span>
              <button
                type="button"
                disabled={step < 3}
                className={step === 3 ? "active" : ""}
              >
                Payment
              </button>
            </nav>
          </header>

          {/* PASO 1: INFORMATION */}
          {step === 1 && (
            <form
              onSubmit={handleContinueToShipping}
              className="rhode-form-section"
            >
              <div className="rhode-section-block">
                <div className="section-title-row">
                  <h2>Contact</h2>
                </div>
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={formInfo.email}
                  onChange={(e) =>
                    setFormInfo({ ...formInfo, email: e.target.value })
                  }
                  className="rhode-input"
                />
                <label className="rhode-checkbox">
                  <input
                    type="checkbox"
                    checked={formInfo.newsletter}
                    onChange={(e) =>
                      setFormInfo({ ...formInfo, newsletter: e.target.checked })
                    }
                  />
                  <span>
                    Enviarme novedades y lanzamientos exclusivos de StayAlive
                  </span>
                </label>
              </div>

              <div className="rhode-section-block">
                <h2>Delivery</h2>
                <select
                  className="rhode-input"
                  value={formInfo.region}
                  onChange={(e) =>
                    setFormInfo({ ...formInfo, region: e.target.value })
                  }
                >
                  <option value="lima">
                    Perú — Lima Metropolitana y Callao
                  </option>
                  <option value="provincia">Perú — Provincias</option>
                </select>

                <div className="rhode-input-row">
                  <input
                    type="text"
                    required
                    placeholder="First name"
                    value={formInfo.firstName}
                    onChange={(e) =>
                      setFormInfo({ ...formInfo, firstName: e.target.value })
                    }
                    className="rhode-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Last name"
                    value={formInfo.lastName}
                    onChange={(e) =>
                      setFormInfo({ ...formInfo, lastName: e.target.value })
                    }
                    className="rhode-input"
                  />
                </div>

                <input
                  type="text"
                  required
                  placeholder="Dirección (Av. / Calle / Jr. y número)"
                  value={formInfo.address}
                  onChange={(e) =>
                    setFormInfo({ ...formInfo, address: e.target.value })
                  }
                  className="rhode-input"
                />

                <input
                  type="text"
                  placeholder="Departamento, interior, referencia (opcional)"
                  value={formInfo.apartment}
                  onChange={(e) =>
                    setFormInfo({ ...formInfo, apartment: e.target.value })
                  }
                  className="rhode-input"
                />

                <div className="rhode-input-row three-cols">
                  <input
                    type="text"
                    required
                    placeholder="Distrito"
                    value={formInfo.district}
                    onChange={(e) =>
                      setFormInfo({ ...formInfo, district: e.target.value })
                    }
                    className="rhode-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Ciudad / Provincia"
                    value={formInfo.city}
                    onChange={(e) =>
                      setFormInfo({ ...formInfo, city: e.target.value })
                    }
                    className="rhode-input"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Celular (9 dígitos)"
                    value={formInfo.phone}
                    onChange={(e) =>
                      setFormInfo({ ...formInfo, phone: e.target.value })
                    }
                    className="rhode-input"
                  />
                </div>
              </div>

              <div className="rhode-form-footer">
                <a href="/" className="rhode-back-link">
                  &lsaquo; Return to shop
                </a>
                <button type="submit" className="rhode-btn-primary">
                  Continue to shipping
                </button>
              </div>
            </form>
          )}

          {/* PASO 2: SHIPPING */}
          {step === 2 && (
            <form
              onSubmit={handleContinueToPayment}
              className="rhode-form-section"
            >
              <div className="rhode-summary-card">
                <div className="summary-row">
                  <span className="label">Contact</span>
                  <span className="value">{formInfo.email}</span>
                  <button type="button" onClick={() => setStep(1)}>
                    Change
                  </button>
                </div>
                <div className="summary-row">
                  <span className="label">Ship to</span>
                  <span className="value">
                    {formInfo.address}, {formInfo.district}, {formInfo.city}
                  </span>
                  <button type="button" onClick={() => setStep(1)}>
                    Change
                  </button>
                </div>
              </div>

              <div className="rhode-section-block">
                <h2>Shipping method</h2>
                <div className="rhode-radio-group">
                  {Object.entries(SHIPPING_RATES).map(([key, option]) => (
                    <label
                      key={key}
                      className={`rhode-radio-option ${shippingMethod === key ? "selected" : ""}`}
                    >
                      <div className="radio-left">
                        <input
                          type="radio"
                          name="shipping"
                          checked={shippingMethod === key}
                          onChange={() => setShippingMethod(key)}
                        />
                        <span>{option.label}</span>
                      </div>
                      <strong>
                        {option.cost === 0
                          ? "Free"
                          : `S/. ${option.cost.toFixed(2)}`}
                      </strong>
                    </label>
                  ))}
                </div>
              </div>

              <div className="rhode-form-footer">
                <button
                  type="button"
                  className="rhode-back-link"
                  onClick={() => setStep(1)}
                >
                  &lsaquo; Return to information
                </button>
                <button type="submit" className="rhode-btn-primary">
                  Continue to payment
                </button>
              </div>
            </form>
          )}

          {/* PASO 3: PAYMENT (MERCADO PAGO BRICKS PERSONALIZADO) */}
          {step === 3 && (
            <div className="rhode-form-section">
              <div className="rhode-summary-card">
                <div className="summary-row">
                  <span className="label">Contact</span>
                  <span className="value">{formInfo.email}</span>
                  <button type="button" onClick={() => setStep(1)}>
                    Change
                  </button>
                </div>
                <div className="summary-row">
                  <span className="label">Ship to</span>
                  <span className="value">
                    {formInfo.address}, {formInfo.district}, {formInfo.city}
                  </span>
                  <button type="button" onClick={() => setStep(1)}>
                    Change
                  </button>
                </div>
                <div className="summary-row">
                  <span className="label">Method</span>
                  <span className="value">
                    {SHIPPING_RATES[shippingMethod].label} &middot;{" "}
                    <strong>S/. {shippingCost.toFixed(2)}</strong>
                  </span>
                  <button type="button" onClick={() => setStep(2)}>
                    Change
                  </button>
                </div>
              </div>

              <div className="rhode-section-block">
                <h2>Payment</h2>
                <p className="payment-subtitle">
                  Todas las transacciones son seguras y están encriptadas por
                  Mercado Pago.
                </p>

                <div className="rhode-brick-container">
                  <Payment
                    initialization={{
                      amount: total,
                      payer: { email: formInfo.email },
                    }}
                    customization={{
                      paymentMethods: {
                        creditCard: "all",
                        debitCard: "all",
                        ticket: "all", // Habilita PagoEfectivo / Agentes
                        mercadoPago: "all", // Habilita Saldo MP y Yape
                      },
                      visual: {
                        style: {
                          theme: "default",
                          customVariables: {
                            formBackgroundColor: "#ffffff",
                            baseColor: "#6e6b65", // Tono topo/gris oscuro estilo Rhode
                            borderRadiusSmall: "8px",
                            borderRadiusMedium: "8px",
                            borderRadiusLarge: "8px",
                          },
                        },
                      },
                    }}
                    onSubmit={handleBrickSubmit}
                  />
                </div>
              </div>

              <div className="rhode-form-footer">
                <button
                  type="button"
                  disabled={loadingPayment}
                  className="rhode-back-link"
                  onClick={() => setStep(2)}
                >
                  &lsaquo; Return to shipping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* COLUMNA DERECHA: RESUMEN ESTILO RHODE (#f5f4f0) */}
      <aside className="rhode-checkout-right">
        <div className="rhode-right-inner">
          <div className="rhode-cart-items">
            {cartItems.map((item) => (
              <div key={item.id} className="rhode-item-row">
                <div className="rhode-item-thumb">
                  <img
                    src={item.image || "/iconsa.png"}
                    alt={item.title || item.name}
                  />
                  <span className="rhode-item-qty">{item.quantity}</span>
                </div>
                <div className="rhode-item-info">
                  <p className="rhode-item-title">{item.title || item.name}</p>
                  {item.size && (
                    <span className="rhode-item-variant">
                      Talla: {item.size}
                    </span>
                  )}
                </div>
                <div className="rhode-item-price">
                  S/.{" "}
                  {(
                    Number(item.price || item.unit_price) *
                    Number(item.quantity)
                  ).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleApplyCoupon} className="rhode-discount-form">
            <input
              type="text"
              placeholder="Discount code or gift card"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              className="rhode-input"
            />
            <button type="submit" className="rhode-btn-apply">
              Apply
            </button>
          </form>
          {couponError && <p className="rhode-error-text">{couponError}</p>}

          <div className="rhode-totals-block">
            <div className="total-line">
              <span>Subtotal</span>
              <span>S/. {subtotal.toFixed(2)}</span>
            </div>
            {appliedDiscount > 0 && (
              <div className="total-line discount">
                <span>Descuento ({discountCode.toUpperCase()})</span>
                <span>- S/. {appliedDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="total-line">
              <span>Shipping</span>
              <span>
                {step === 1 && shippingCost === 0
                  ? "Calculated at next step"
                  : `S/. ${shippingCost.toFixed(2)}`}
              </span>
            </div>
            <div className="total-line grand-total">
              <span>Total</span>
              <div>
                <small>PEN</small> <strong>S/. {total.toFixed(2)}</strong>
              </div>
            </div>
          </div>

          {/* SECCIÓN JUST ONE MORE THING */}
          {onAddUpsell && (
            <div className="rhode-upsell-section">
              <h3>Just one more thing</h3>
              {UPSELL_PRODUCTS.map((prod) => (
                <div key={prod.id} className="rhode-upsell-card">
                  <img src={prod.image} alt={prod.title} />
                  <div className="upsell-details">
                    <p>{prod.title}</p>
                    <span>S/. {prod.price.toFixed(2)}</span>
                  </div>
                  <button
                    type="button"
                    className="rhode-btn-add"
                    onClick={() => onAddUpsell({ ...prod, quantity: 1 })}
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
