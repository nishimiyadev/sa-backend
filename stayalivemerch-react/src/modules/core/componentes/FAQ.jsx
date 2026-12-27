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
  {
    question: "¿Los cases son resistentes a caídas?",
    answer:
      "Sí, todos nuestros cases están diseñados con bordes reforzados para proteger tu pantalla y cámara.",
  },
  {
    question: "¿Los cases son resistentes a caídas?",
    answer:
      "Sí, todos nuestros cases están diseñados con bordes reforzados para proteger tu pantalla y cámara.",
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
    <section className="faq-section">
      <div className="faq-grid-container">
        {/* Lado Izquierdo: Encabezado */}
        <div className="faq-header">
          <span className="faq-badge">Frequently asked questions</span>
          <h2>
            Preguntas <br />
            <span className="text-highlight">frecuentes</span>
          </h2>
          <p>
            Elige una duda común para saber más sobre nuestro proceso y calidad.
          </p>
        </div>

        {/* Lado Derecho: Lista de acordeones */}
        <div className="faq-list">
          {faqData.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`faq-item ${isOpen ? "open" : ""}`}
                onClick={() => toggleFAQ(index)}
              >
                <div className="faq-question-block">
                  <h3>{item.question}</h3>
                  <button className="faq-toggle-btn" aria-label="Toggle answer">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>
                </div>

                {/* Contenedor animado para el deslizamiento suave */}
                <div className="faq-answer-wrapper">
                  <div className="faq-answer-content">
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
