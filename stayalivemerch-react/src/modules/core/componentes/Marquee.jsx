import React from "react";
import "./Marquee.css";

const Marquee = () => {
  // Lista de elementos que se van a repetir.
  // Puedes cambiar los textos por imágenes <img> si lo prefieres.
  const items = [
    { type: "text", content: "FOLLOW @LISASAYSGAH" },
    {
      type: "image",
      url: "https://placehold.co/300x400/FFF8D6/000000?text=Foto1",
      alt: "Modelo 1",
    },
    { type: "brand", content: "Gah!" },
    {
      type: "image",
      url: "https://placehold.co/300x400/FFF8D6/000000?text=Foto2",
      alt: "Modelo 2",
    },
  ];

  // Duplicamos la lista para crear la ilusión de un bucle infinito impecable
  const doubleItems = [...items, ...items];

  return (
    <div className="marquee-container">
      <div className="marquee-track">
        {doubleItems.map((item, index) => (
          <div
            key={index}
            className={`marquee-item ${item.type === "brand" ? "bg-red" : item.type === "text" ? "bg-cream" : ""}`}
          >
            {item.type === "image" ? (
              <img src={item.url} alt={item.alt} className="marquee-img" />
            ) : (
              <span
                className={`marquee-text ${item.type === "brand" ? "italic-serif text-white" : "italic-serif text-red"}`}
              >
                {item.content}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marquee;
