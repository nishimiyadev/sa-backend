import React, { useState } from "react";
import "./Packs.css";

const PACKS_DATA = [
  {
    id: 1,
    badge: "only at stayalive",
    title: "soft glam pack",
    subtitle: "Funda + Accessory Keyring + Sticker Set",
    price: "$45.00",
    originalPrice: "$55.00",
    image: "https://placehold.co/600x600/f5f5f5/111111?text=SOFT+GLAM+PACK",
  },
  {
    id: 2,
    badge: "only at stayalive",
    title: "glow bundle",
    subtitle: "2x Fundas Personalizadas + PopGrip",
    price: "$50.00",
    originalPrice: "$62.00",
    image: "https://placehold.co/600x600/f5f5f5/111111?text=GLOW+BUNDLE",
  },
  {
    id: 3,
    badge: "only at stayalive",
    title: "travel kit",
    subtitle: "Funda Rugged + Strap de Cadena + Cardholder",
    price: "$58.00",
    originalPrice: "$70.00",
    image: "https://placehold.co/600x600/f5f5f5/111111?text=TRAVEL+KIT",
  },
];

const CATEGORIES = [
  { id: "featured", label: "FEATURED" },
  { id: "cases", label: "CASES" },
  { id: "accessories", label: "ACCESSORIES" },
  { id: "sets", label: "SETS & PACKS" },
  { id: "on-the-go", label: "ON THE GO" },
  { id: "best-sellers", label: "BEST SELLERS" },
  { id: "shop-all", label: "SHOP ALL" },
];

export default function PacksPage() {
  const [activeCategory, setActiveCategory] = useState("sets");
  const [sortBy, setSortBy] = useState("featured");

  return (
    <div className="packs-container">
      {/* 1. HERO BANNER */}
      <section className="hero-banner">
        <img
          src="https://placehold.co/1800x600/d8d8d8/222222?text=STAYALIVE+PACKS+COLLECTION"
          alt="Packs Banner"
          className="banner-image"
        />
        <div className="banner-overlay">
          <h1>
            One of <span>EVERYTHING</span> really good.
          </h1>
        </div>
      </section>

      <main className="packs-content">
        {/* 2. PILL CATEGORY FILTERS */}
        <nav className="category-nav">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`pill-btn ${activeCategory === cat.id ? "active" : ""}`}
            >
              {cat.label}
            </button>
          ))}
        </nav>

        {/* 3. TOOLBAR */}
        <div className="packs-toolbar">
          <div className="sort-wrapper">
            <label htmlFor="sort-select">Sort:</label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">featured</option>
              <option value="price-low">price: low to high</option>
              <option value="price-high">price: high to low</option>
              <option value="newest">newest</option>
            </select>
          </div>
          <span className="products-count">{PACKS_DATA.length} products</span>
        </div>

        {/* 4. BUNDLE / PACKS GRID */}
        <section className="packs-grid">
          {PACKS_DATA.map((bundle) => (
            <article key={bundle.id} className="bundle-card">
              <div className="card-header">
                <h2 className="bundle-title">{bundle.title}</h2>
                <span className="bundle-badge">{bundle.badge}</span>
              </div>

              <div className="card-image-wrapper">
                <img src={bundle.image} alt={bundle.title} />
              </div>

              <div className="card-footer">
                <p className="bundle-subtitle">{bundle.subtitle}</p>
                <div className="card-action-bar">
                  <div className="price-box">
                    <span className="current-price">{bundle.price}</span>
                    {bundle.originalPrice && (
                      <span className="original-price">
                        {bundle.originalPrice}
                      </span>
                    )}
                  </div>
                  <button className="add-btn">Add Bundle</button>
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
