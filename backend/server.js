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
  fromEmail: "onboarding@resend.dev",
  supportEmail: "solangezarh@gmail.com",
  orderBaseUrl: "https://stayalivemerch.web.app/orden",
  currency: "PEN",
  currencySymbol: "S/",
  prepTimeText: "Preparación de 2 a 4 días hábiles",
  bannerUrl: "",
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

const mpToken = (process.env.MP_ACCESS_TOKEN || "").trim();

function maskToken(token) {
  if (!token) return "MISSING";
  return `${token.slice(0, 12)}...${token.slice(-6)} (len=${token.length})`;
}

console.log("[BOOT] MP_ACCESS_TOKEN:", maskToken(mpToken));
console.log(
  "[BOOT] FIREBASE_SERVICE_ACCOUNT present:",
  Boolean(process.env.FIREBASE_SERVICE_ACCOUNT),
);
console.log(
  "[BOOT] RESEND_API_KEY present:",
  Boolean(process.env.RESEND_API_KEY),
);

const client = new MercadoPagoConfig({
  accessToken: mpToken,
});

function formatOrderDate() {
  return new Date().toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function serializeMpError(error) {
  return {
    name: error?.name,
    message: error?.message,
    status: error?.status ?? error?.statusCode ?? null,
    code: error?.code ?? null,
    error: error?.error ?? null,
    cause: error?.cause ?? null,
    apiResponse: error?.apiResponse ?? error?.response ?? null,
    stack: error?.stack,
  };
}

app.post("/create-preference", async (req, res) => {
  const reqId = crypto.randomUUID().slice(0, 8);
  try {
    const { items = [], orderId, discountAmount = 0 } = req.body;
    console.log(
      `[PREF ${reqId}] orderId=${orderId} itemsCount=${items.length} token=${maskToken(mpToken)}`,
    );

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
      console.warn(`[PREF ${reqId}] item inválido:`, invalidItem);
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

    console.log(`[PREF ${reqId}] OK id=${response.id}`);
    res.json({ init_point: response.sandbox_init_point });
  } catch (error) {
    console.error(
      `[PREF ${reqId}] ERROR:`,
      JSON.stringify(serializeMpError(error), null, 2),
    );
    res.status(error?.status || 500).json({
      error: "Error creando preferencia",
      reqId,
      details: error?.message,
      cause: error?.cause ?? null,
    });
  }
});

app.post("/process_payment", async (req, res) => {
  const reqId = crypto.randomUUID().slice(0, 8);
  let orderRef = null;

  try {
    const { formData, orderDetails } = req.body || {};
    const customerEmail = orderDetails?.customer?.email;
    const mpPayerEmail =
      formData?.payer?.email || "mamanilucasthalia@gmail.com";

    console.log(`[PAY ${reqId}] inicio`, {
      tokenUsed: maskToken(mpToken),
      origin: req.headers.origin || null,
      hasFormData: Boolean(formData),
      hasOrderDetails: Boolean(orderDetails),
      paymentMethodId: formData?.payment_method_id || null,
      issuerId: formData?.issuer_id || null,
      installments: formData?.installments || null,
      tokenPrefix: formData?.token
        ? `${String(formData.token).slice(0, 8)}...`
        : null,
      payerDocType: formData?.payer?.identification?.type || null,
      payerDocLast2: formData?.payer?.identification?.number
        ? String(formData.payer.identification.number).slice(-2)
        : null,
      customerEmail,
      mpPayerEmail,
    });

    if (!formData?.token || !orderDetails?.items?.length) {
      console.warn(`[PAY ${reqId}] payload incompleto`);
      return res.status(400).json({
        error: "Payload incompleto en /process_payment",
        reqId,
      });
    }

    const subtotal = orderDetails.items.reduce(
      (acc, item) => acc + Number(item.unit_price) * Number(item.quantity),
      0,
    );
    const shippingCost = Number(orderDetails.shippingCost || 0);
    const discountAmount = Number(orderDetails.discountAmount || 0);
    const finalAmount = Number(
      (subtotal + shippingCost - discountAmount).toFixed(2),
    );

    console.log(`[PAY ${reqId}] montos`, {
      subtotal,
      shippingCost,
      discountAmount,
      finalAmount,
    });

    orderRef = await db.collection("ordenes").add({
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

    console.log(`[PAY ${reqId}] orden Firestore creada id=${orderRef.id}`);

    const paymentBody = {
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
      external_reference: orderRef.id,
      notification_url: "https://sa-backend-ebo7.onrender.com/webhook",
      metadata: {
        orderId: orderRef.id,
        customer_name:
          `${orderDetails.customer?.firstName || ""} ${orderDetails.customer?.lastName || ""}`.trim(),
        phone: orderDetails.customer?.phone,
        address: orderDetails.customer?.address,
        district: orderDetails.customer?.district,
        city: orderDetails.customer?.city,
      },
    };

    const payment = new Payment(client);
    const paymentResponse = await payment.create({ body: paymentBody });

    console.log(`[PAY ${reqId}] MP respuesta OK`, {
      id: paymentResponse.id,
      status: paymentResponse.status,
      status_detail: paymentResponse.status_detail,
      live_mode: paymentResponse.live_mode,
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
        console.log(`[PAY ${reqId}] correo enviado a ${customerEmail}`);
      } catch (emailError) {
        console.error(
          `[PAY ${reqId}] ERROR correo:`,
          serializeMpError(emailError),
        );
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
    const serialized = serializeMpError(error);
    console.error(
      `[PAY ${reqId}] ERROR procesando pago Brick:`,
      JSON.stringify(serialized, null, 2),
    );

    if (orderRef) {
      try {
        await orderRef.update({
          estadoPago: "error",
          errorDiagnostico: {
            reqId,
            status: serialized.status,
            message: serialized.message,
            cause: serialized.cause,
          },
        });
      } catch (fsErr) {
        console.error(
          `[PAY ${reqId}] ERROR actualizando orden en Firestore:`,
          fsErr?.message,
        );
      }
    }

    const httpStatus =
      Number.isInteger(serialized.status) &&
      serialized.status >= 400 &&
      serialized.status < 600
        ? serialized.status
        : 500;

    res.status(httpStatus).json({
      error: "No se pudo procesar el pago",
      reqId,
      orderId: orderRef?.id || null,
      mpStatus: serialized.status,
      details: serialized.message,
      cause: serialized.cause,
    });
  }
});

app.post("/webhook", async (req, res) => {
  const reqId = crypto.randomUUID().slice(0, 8);
  try {
    console.log(
      `[WH ${reqId}] body=${JSON.stringify(req.body)} query=${JSON.stringify(req.query)}`,
    );

    const paymentId = req.body?.data?.id || req.query?.id;
    if (!paymentId) {
      return res.sendStatus(200);
    }

    const paymentRes = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          Authorization: `Bearer ${mpToken}`,
        },
      },
    );

    const paymentData = await paymentRes.json();
    console.log(`[WH ${reqId}] MP status=${paymentRes.status}`, {
      id: paymentData.id,
      status: paymentData.status,
      status_detail: paymentData.status_detail,
      external_reference: paymentData.external_reference,
    });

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

          const toEmail = orderData.cliente?.email || paymentData.payer?.email;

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
              console.error(
                `[WH ${reqId}] ERROR correo:`,
                serializeMpError(emailError),
              );
            }
          }
        }
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error(
      `[WH ${reqId}] ERROR:`,
      JSON.stringify(serializeMpError(error), null, 2),
    );
    res.sendStatus(500);
  }
});

app.listen(3000, () => {
  console.log("Servidor corriendo en puerto 3000");
});
