import admin from "firebase-admin";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MercadoPagoConfig, Preference } from "mercadopago";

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
