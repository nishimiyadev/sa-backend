import admin from "firebase-admin";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MercadoPagoConfig, Preference, Payment } from "mercadopago";


import { sendOrderConfirmation } from "./services/emailService.js";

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



// 🔹 Nueva configuración correcta
const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
});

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
        metadata: {
          orderId: orderId,
        },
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

    // 1. Calcular el total de forma segura en el servidor
    const subtotal = orderDetails.items.reduce(
      (acc, item) => acc + Number(item.unit_price) * Number(item.quantity),
      0,
    );
    const shippingCost = Number(orderDetails.shippingCost || 0);
    const discountAmount = Number(orderDetails.discountAmount || 0);
    const finalAmount = Number(
      (subtotal + shippingCost - discountAmount).toFixed(2),
    );

    // 2. Crear el pago en Mercado Pago con el Payment Brick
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
          email: formData.payer?.email || orderDetails.customer.email,
          identification: formData.payer?.identification,
        },
        notification_url: "https://sa-backend-ebo7.onrender.com/webhook",
        metadata: {
          customer_name: `${orderDetails.customer.firstName} ${orderDetails.customer.lastName}`,
          phone: orderDetails.customer.phone,
          address: orderDetails.customer.address,
          district: orderDetails.customer.district,
          city: orderDetails.customer.city,
        },
      },
    });

    // 3. Guardar la orden en tu colección "ordenes" de Firestore
    const orderRef = await db.collection("ordenes").add({
      paymentId: paymentResponse.id,
      estadoPago:
        paymentResponse.status === "approved"
          ? "pagado"
          : paymentResponse.status,
      estado:
        paymentResponse.status === "approved" ? "confirmado" : "pendiente",
      cliente: orderDetails.customer,
      items: orderDetails.items,
      subtotal,
      shippingCost,
      discountAmount,
      total: finalAmount,
      metodoEnvio: orderDetails.shippingMethod,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

        // 3.5. Enviar correo de confirmación con Resend si el pago fue aprobado
    if (paymentResponse.status === "approved") {
      try {
        await sendOrderConfirmation({
          to: orderDetails.customer.email,
          order: {
            id: orderRef.id,
            date: new Date().toLocaleDateString("es-PE", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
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
        console.error("Error enviando correo:", emailError);
      }
    }


    // 4. Responder al frontend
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

    // Consultar el pago en Mercado Pago
    const payment = await fetch(
      `https://api.mercadopago.com/v1/payments/${paymentId}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
        },
      },
    );

    const paymentData = await payment.json();

    if (paymentData.status === "approved") {
      const orderId =
        paymentData.external_reference || paymentData.metadata?.orderId;

      if (orderId) {
        await db.collection("ordenes").doc(orderId).update({
          estadoPago: "pagado",
          estado: "confirmado",
        });

        console.log("Orden actualizada a pagado:", orderId);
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
