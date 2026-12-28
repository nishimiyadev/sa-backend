import { Resend } from "resend";
import { render } from "@react-email/render";
import { OrderConfirmation } from "../emails/OrderConfirmation.jsx";

export async function sendOrderConfirmation({ to, brand, order, idempotencyKey }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Falta RESEND_API_KEY en el archivo .env");
  }

  const resend = new Resend(apiKey);
  const html = await render(OrderConfirmation({ brand, order }));

  return resend.emails.send(
    {
      from: `${brand.name} <${brand.fromEmail}>`,
      replyTo: brand.supportEmail,
      to,
      subject: `Confirmación de pedido #${order.id} — ${brand.name}`,
      html,
    },
    idempotencyKey ? { headers: { "Idempotency-Key": idempotencyKey } } : undefined
  );
}
