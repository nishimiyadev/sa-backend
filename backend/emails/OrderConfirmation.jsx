import React from "react";
import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Section,
  Text,
  Img,
  Button,
  Row,
  Column,
  Hr,
} from "@react-email/components";

export function OrderConfirmation({ brand, order }) {
  const { colors } = brand;

  return (
    <Html lang="es">
      <Head />
      <Preview>Confirmación de pedido #{order.id} — {brand.name}</Preview>
      <Body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: colors.background,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif",
          color: colors.text,
        }}
      >
        <Container style={{ maxWidth: "520px", margin: "0 auto", padding: "32px 16px" }}>
          
          <Section style={{ textAlign: "center", paddingBottom: "20px" }}>
            <Text style={{ margin: 0, fontSize: "18px", color: "#444" }}>
              Gracias por tu compra.
            </Text>
          </Section>

          <Section style={{ textAlign: "center", paddingBottom: "24px" }}>
            <Text
              style={{
                margin: 0,
                backgroundColor: colors.surface,
                borderRadius: "6px",
                padding: "10px 18px",
                fontSize: "10px",
                letterSpacing: "0.8px",
                textTransform: "uppercase",
                color: "#555",
              }}
            >
              {brand.prepTimeText}
            </Text>
          </Section>

          <Section style={{ textAlign: "center", paddingBottom: "24px" }}>
            <Text
              style={{
                margin: 0,
                fontSize: "38px",
                fontWeight: 800,
                letterSpacing: "-1.5px",
                color: "#5c5c5c",
              }}
            >
              {brand.name}
            </Text>
          </Section>

          {brand.bannerUrl && (
            <Section style={{ textAlign: "center", paddingBottom: "28px" }}>
              <Img
                src={brand.bannerUrl}
                alt={brand.name}
                width="100%"
                style={{ maxWidth: "480px", borderRadius: "14px", margin: "0 auto" }}
              />
            </Section>
          )}

          <Section style={{ textAlign: "center", paddingBottom: "20px" }}>
            <Text style={{ margin: 0, fontSize: "14px", lineHeight: "1.6", color: "#555" }}>
              Te avisaremos apenas tu pedido sea despachado. Aquí tienes todos los detalles:
            </Text>
          </Section>

          <Section style={{ textAlign: "center", paddingBottom: "24px" }}>
            <Text style={{ margin: "0 0 6px", fontSize: "13px", fontWeight: 700, letterSpacing: "0.8px", color: "#333" }}>
              ORDEN NO. #{order.id}
            </Text>
            <Text style={{ margin: 0, fontSize: "13px", color: colors.muted }}>
              {order.date}
            </Text>
          </Section>

          <Section style={{ textAlign: "center", paddingBottom: "36px" }}>
            <Button
              href={`${brand.orderBaseUrl}/${order.id}`}
              style={{
                padding: "12px 32px",
                backgroundColor: colors.buttonBg,
                border: `1px solid ${colors.buttonBorder}`,
                borderRadius: "999px",
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "1px",
                textTransform: "uppercase",
                color: "#444",
                textDecoration: "none",
              }}
            >
              VER TU PEDIDO
            </Button>
          </Section>

          <Hr style={{ borderColor: colors.border, margin: 0 }} />

          {order.items.map((item, index) => (
            <Section key={index} style={{ padding: "16px 0", borderBottom: `1px solid ${colors.border}` }}>
              <Row>
                <Column style={{ width: "90px", verticalAlign: "top" }}>
                  <Img
                    src={item.image || "https://via.placeholder.com/80"}
                    alt={item.title}
                    width="80"
                    height="80"
                    style={{ borderRadius: "10px", objectFit: "cover", backgroundColor: "#f3f3f3" }}
                  />
                </Column>
                <Column style={{ verticalAlign: "top", paddingLeft: "12px" }}>
                  <Text style={{ margin: "0 0 4px", fontSize: "13px", fontWeight: 700, textTransform: "uppercase", color: "#333" }}>
                    {item.title}
                  </Text>
                  {item.size && (
                    <Text style={{ margin: "0 0 4px", fontSize: "12px", color: colors.muted }}>
                      Talla: {item.size}
                    </Text>
                  )}
                  <Text style={{ margin: 0, fontSize: "12px", color: colors.muted }}>
                    Cantidad: {item.quantity}
                  </Text>
                </Column>
                <Column style={{ verticalAlign: "top", textAlign: "right", width: "90px" }}>
                  <Text style={{ margin: 0, fontSize: "13px", color: "#333" }}>
                    {brand.currencySymbol} {Number(item.unit_price).toFixed(2)}
                  </Text>
                </Column>
              </Row>
            </Section>
          ))}

          <Section style={{ paddingTop: "18px" }}>
            <Row>
              <Column style={{ fontSize: "13px", color: "#555" }}>Subtotal</Column>
              <Column style={{ fontSize: "13px", color: "#555", textAlign: "right" }}>
                {brand.currencySymbol} {Number(order.subtotal).toFixed(2)}
              </Column>
            </Row>
            <Row>
              <Column style={{ fontSize: "13px", color: "#555", paddingTop: "6px" }}>Envío</Column>
              <Column style={{ fontSize: "13px", color: "#555", textAlign: "right", paddingTop: "6px" }}>
                {brand.currencySymbol} {Number(order.shipping).toFixed(2)}
              </Column>
            </Row>
            <Row>
              <Column style={{ fontSize: "13px", fontWeight: 700, color: "#222", paddingTop: "10px" }}>TOTAL</Column>
              <Column style={{ fontSize: "13px", fontWeight: 700, color: "#222", textAlign: "right", paddingTop: "10px" }}>
                {brand.currencySymbol} {Number(order.total).toFixed(2)} {brand.currency}
              </Column>
            </Row>
          </Section>

          <Section style={{ textAlign: "center", paddingTop: "36px" }}>
            <Text style={{ margin: 0, fontSize: "11px", color: "#999" }}>
              © {new Date().getFullYear()} {brand.name} · {brand.socialHandle}
            </Text>
          </Section>

        </Container>
      </Body>
    </Html>
  );
}
