import { useState } from "react";
import "./FAQ.css";

const faqData = [
  {
    question: "¿Cuánto tarda el envío?",
    answer:
      "Nuestros pedidos suelen tardar entre 3 a 5 días hábiles dependiendo de tu ubicación.",
  },
  {
    question: "¿Qué métodos de pago aceptan?",
    answer:
      "Aceptamos tarjetas de crédito, débito, transferencias bancarias y billeteras digitales como Yape/Plin.",
  },
  {
    question: "¿Los cases son resistentes a caídas?",
    answer:
      "Sí, todos nuestros cases están diseñados con bordes reforzados para proteger tu pantalla y cámara.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="faq-container section">
      <div className="faq-header">
        <span className="faq-badge">Frequently asked questions</span>
        <h2>Preguntas frecuentes</h2>
        <p>
          Elige una duda común para saber más sobre nuestro proceso y calidad.
        </p>
      </div>

      <div className="faq-list">
        {faqData.map((item, index) => (
          <div
            key={index}
            className={`faq-item ${openIndex === index ? "open" : ""}`}
            onClick={() => toggleFAQ(index)}
          >
            <div className="faq-question">
              {item.question}
              <span className="faq-icon">
                {openIndex === index ? "↑" : "↓"}
              </span>
            </div>
            {openIndex === index && (
              <div className="faq-answer">{item.answer}</div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
