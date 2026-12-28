import admin from "firebase-admin";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MercadoPagoConfig, Preference, Payment } from "mercadopago";
import { sendOrderConfirmation } from "./services/emailService.js";
import crypto from "crypto";
dotenv.config();
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

const app = express();
app.use(cors());
app.use(express.json());

const STAYALIVE_BRAND = {
  name: "StayAlive",
  fromEmail: "onboarding@resend.dev", // o tu correo en dominio verificado de Resend
  supportEmail: "solangezarh@gmail.com",
  orderBaseUrl: "https://stayalivemerch.web.app/orden",
  currency: "PEN",
  currencySymbol: "S/",
  prepTimeText: "Preparación de 2 a 4 días hábiles",
  bannerUrl: "", // o URL HTTPS pública
  socialHandle: "@stayalive.pe",
  colors: {
    background: "#ffffff",
    surface: "#f5f5f5",
    text: "#222222",
    muted: "#777777",
    border: "#e5e5e5",
    buttonBg: "#f3f3f3",
    buttonBorder: "#d4d4d4",
  },
};

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
});

function formatOrderDate() {
  return new Date().toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

app.post("/create-preference", async (req, res) => {
  try {
    const { items = [], orderId, discountAmount = 0 } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "El carrito está vacío" });
    }

    const rawSubtotal = items.reduce((acc, item) => {
      const price = Number(item.unit_price ?? item.price);
      const qty = Number(item.quantity);
      return (
        acc + (Number.isFinite(price) && Number.isFinite(qty) ? price * qty : 0)
      );
    }, 0);

    const safeDiscount = Math.min(
      Math.max(Number(discountAmount) || 0, 0),
      rawSubtotal,
    );
    const factor =
      rawSubtotal > 0 ? (rawSubtotal - safeDiscount) / rawSubtotal : 1;

    const mpItems = items.map((item) => {
      const basePrice = Number(item.unit_price ?? item.price);
      const qty = Number(item.quantity);
      const finalUnitPrice = Number((basePrice * factor).toFixed(2));

      return {
        title: String(item.title || "Producto StayAlive"),
        unit_price: finalUnitPrice,
        quantity: qty,
        currency_id: "PEN",
      };
    });

    const invalidItem = mpItems.find(
      (it) =>
        !Number.isFinite(it.unit_price) ||
        it.unit_price <= 0 ||
        !Number.isInteger(it.quantity) ||
        it.quantity <= 0,
    );

    if (invalidItem) {
      return res
        .status(400)
        .json({ error: "Precio o cantidad inválida en los productos" });
    }

    const preference = new Preference(client);

    const response = await preference.create({
      body: {
        items: mpItems,
        external_reference: orderId,
        metadata: { orderId },
        back_urls: {
          success: "https://stayalivemerch.web.app/success",
          failure: "https://stayalivemerch.web.app/failure",
          pending: "https://stayalivemerch.web.app/pending",
        },
        notification_url: "https://sa-backend-ebo7.onrender.com/webhook",
        auto_return: "approved",
      },
    });

    res.json({ init_point: response.sandbox_init_point });
  } catch (error) {
    console.error("Error creando preferencia:", error);
    res.status(500).json({ error: "Error creando preferencia" });
  }
});

app.post("/process_payment", async (req, res) => {
  try {
    const { formData, orderDetails } = req.body;
    const customerEmail = orderDetails.customer.email;
const mpPayerEmail = "test_user_999@testuser.com";
    const subtotal = orderDetails.items.reduce(
      (acc, item) => acc + Number(item.unit_price) * Number(item.quantity),
      0,
    );
    const shippingCost = Number(orderDetails.shippingCost || 0);
    const discountAmount = Number(orderDetails.discountAmount || 0);
    const finalAmount = Number(
      (subtotal + shippingCost - discountAmount).toFixed(2),
    );

    // 1. Crear orden en fb  primero para tener su ID
    const orderRef = await db.collection("ordenes").add({
      paymentId: null,
      estadoPago: "pendiente",
      estado: "pendiente",
      cliente: {
        ...orderDetails.customer,
        email: customerEmail,
      },
      items: orderDetails.items,
      subtotal,
      shippingCost,
      discountAmount,
      total: finalAmount,
      metodoEnvio: orderDetails.shippingMethod,
      confirmationEmailSentAt: null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // 2. Crear pago en Mercado Pago vinculando orderRef.id
    const payment = new Payment(client);
    const paymentResponse = await payment.create({
      body: {
        transaction_amount: finalAmount,
        token: formData.token,
        description: `Pedido StayAlive (${orderDetails.items.length} productos)`,
        installments: Number(formData.installments || 1),
        payment_method_id: formData.payment_method_id,
        issuer_id: formData.issuer_id,
        payer: {
          email: mpPayerEmail,
          identification: formData.payer?.identification,
        },
          requestOptions: {
    idempotencyKey: crypto.randomUUID(),
  },
        external_reference: orderRef.id,
        notification_url: "https://sa-backend-ebo7.onrender.com/webhook",
        metadata: {
          orderId: orderRef.id,
          customer_name: `${orderDetails.customer.firstName} ${orderDetails.customer.lastName}`,
          phone: orderDetails.customer.phone,
          address: orderDetails.customer.address,
          district: orderDetails.customer.district,
          city: orderDetails.customer.city,
        },
      },
    });

    const isApproved = paymentResponse.status === "approved";

    await orderRef.update({
      paymentId: paymentResponse.id,
      estadoPago: isApproved ? "pagado" : paymentResponse.status,
      estado: isApproved ? "confirmado" : "pendiente",
    });

    if (isApproved) {
      try {
        await sendOrderConfirmation({
          to: customerEmail,
          brand: STAYALIVE_BRAND,
          order: {
            id: orderRef.id,
            date: formatOrderDate(),
            items: orderDetails.items,
            subtotal,
            shipping: shippingCost,
            total: finalAmount,
          },
          idempotencyKey: `order-confirmation-${orderRef.id}`,
        });

        await orderRef.update({
          confirmationEmailSentAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      } catch (emailError) {
        console.error("Error enviando correo en /process_payment:", emailError);
      }
    }

    res.status(200).json({
      id: paymentResponse.id,
      orderId: orderRef.id,
      status: paymentResponse.status,
      status_detail: paymentResponse.status_detail,
      point_of_interaction: paymentResponse.point_of_interaction,
    });
  } catch (error) {
    console.error("Error procesando pago Brick:", error);
    res.status(500).json({
      error: "No se pudo procesar el pago",
      details: error.message,
    });
  }
});

app.post("/webhook", async (req, res) => {
  try {
    console.log("Webhook recibido:", req.body);

    const paymentId = req.body?.data?.id || req.query?.id;
    if (!paymentId) {
      return res.sendStatus(200);
    }

    const payment = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        },
      },
    );

    const paymentData = await payment.json();
    console.log(
      "MP payment:",
      paymentData.id,
      paymentData.status,
      paymentData.status_detail,
    );

    if (paymentData.status === "approved") {
      const orderId =
        paymentData.external_reference || paymentData.metadata?.orderId;

      if (orderId) {
        const orderRef = db.collection("ordenes").doc(orderId);
        const snap = await orderRef.get();

        if (snap.exists) {
          const orderData = snap.data();

          await orderRef.update({
            paymentId: paymentData.id,
            estadoPago: "pagado",
            estado: "confirmado",
          });

          const toEmail =
            orderData.cliente?.email || paymentData.payer?.email;

          if (toEmail && !orderData.confirmationEmailSentAt) {
            try {
              await sendOrderConfirmation({
                to: toEmail,
                brand: STAYALIVE_BRAND,
                order: {
                  id: orderRef.id,
                  date: formatOrderDate(),
                  items: orderData.items || [],
                  subtotal: orderData.subtotal ?? 0,
                  shipping: orderData.shippingCost ?? 0,
                  total: orderData.total ?? 0,
                },
                idempotencyKey: `order-confirmation-${orderRef.id}`,
              });

              await orderRef.update({
                confirmationEmailSentAt:
                  admin.firestore.FieldValue.serverTimestamp(),
              });
            } catch (emailError) {
              console.error("Error enviando correo en /webhook:", emailError);
            }
          }
        }
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("Error en webhook:", error);
    res.sendStatus(500);
  }
});

app.listen(3000, () => {
  console.log("Servidor corriendo en puerto 3000");
});
