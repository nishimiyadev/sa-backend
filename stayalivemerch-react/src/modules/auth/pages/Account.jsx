import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut, updateProfile } from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { auth, db } from "@/firebaseConfig";
import "./Account.css";

const DEFAULT_PROFILE = {
  nombre: "",
  apellido: "",
  telefono: "",
  fechaNacimiento: "",
  genero: "",
  foto: "",
  direccion: {
    calle: "",
    distrito: "",
    ciudad: "Lima",
    pais: "Perú",
    referencia: "",
  },
  pago: {
    tipo: "Visa / Débito",
    titular: "",
    ultimos4: "",
    expiracion: "",
    metodoPreferido: "Mercado Pago / Tarjeta",
  },
};

export default function Account() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("cuenta");

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);

  // Estado de Modales ("perfil" | "direccion" | "pago" | null)
  const [activeModal, setActiveModal] = useState(null);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3000);
  };

  // 1. Escuchar sesión de Firebase Auth y cargar perfil + pedidos
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      setUser(currentUser);

      try {
        // Cargar perfil desde Firestore: usuarios/{uid}
        const userRef = doc(db, "usuarios", currentUser.uid);
        const userSnap = await getDoc(userRef);

        const nameParts = (currentUser.displayName || "").split(" ");
        const baseData = {
          ...DEFAULT_PROFILE,
          nombre: nameParts[0] || "",
          apellido: nameParts.slice(1).join(" ") || "",
          foto: currentUser.photoURL || "",
        };

        if (userSnap.exists()) {
          const dbData = userSnap.data();
          setProfile({
            ...baseData,
            ...dbData,
            direccion: { ...baseData.direccion, ...(dbData.direccion || {}) },
            pago: { ...baseData.pago, ...(dbData.pago || {}) },
          });
        } else {
          await setDoc(
            userRef,
            { ...baseData, email: currentUser.email, createdAt: new Date() },
            { merge: true },
          );
          setProfile(baseData);
        }

        // Cargar pedidos del usuario desde Firestore: pedidos
        const ordersQuery = query(
          collection(db, "pedidos"),
          where("userId", "==", currentUser.uid),
        );
        const ordersSnap = await getDocs(ordersQuery);
        const userOrders = ordersSnap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        userOrders.sort((a, b) => {
          const dateA = a.createdAt?.seconds || 0;
          const dateB = b.createdAt?.seconds || 0;
          return dateB - dateA;
        });
        setOrders(userOrders);
      } catch (err) {
        console.error("Error cargando datos de cuenta:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // 2. Cargar productos favoritos desde localStorage (`stayalive_favorites`)
  useEffect(() => {
    const loadFavorites = async () => {
      try {
        const favIds = JSON.parse(
          localStorage.getItem("stayalive_favorites") || "[]",
        );
        if (!Array.isArray(favIds) || favIds.length === 0) {
          setFavorites([]);
          return;
        }

        const snaps = await Promise.all(
          favIds.map((prodId) => getDoc(doc(db, "productos", prodId))),
        );

        const validProducts = snaps
          .filter((s) => s.exists())
          .map((s) => ({ id: s.id, ...s.data() }));

        setFavorites(validProducts);
      } catch (err) {
        console.error("Error cargando favoritos:", err);
      }
    };

    loadFavorites();
  }, []);

  // Quitar producto de favoritos
  const handleRemoveFavorite = (productId) => {
    const current = JSON.parse(
      localStorage.getItem("stayalive_favorites") || "[]",
    );
    const updated = current.filter((id) => id !== productId);
    localStorage.setItem("stayalive_favorites", JSON.stringify(updated));
    setFavorites((prev) => prev.filter((item) => item.id !== productId));
    showToast("Eliminado de tus favoritos");
  };

  // Abrir modal precargando datos actuales
  const openEditModal = (type) => {
    if (type === "perfil") {
      setFormData({
        nombre: profile.nombre,
        apellido: profile.apellido,
        telefono: profile.telefono,
        fechaNacimiento: profile.fechaNacimiento,
        genero: profile.genero,
      });
    } else if (type === "direccion") {
      setFormData({ ...profile.direccion });
    } else if (type === "pago") {
      setFormData({ ...profile.pago });
    }
    setActiveModal(type);
  };

  // Guardar cambios del modal en Firestore
  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!user) return;

    try {
      setSaving(true);
      const userRef = doc(db, "usuarios", user.uid);
      let updatedProfile = { ...profile };

      if (activeModal === "perfil") {
        updatedProfile = {
          ...profile,
          nombre: formData.nombre?.trim() || "",
          apellido: formData.apellido?.trim() || "",
          telefono: formData.telefono?.trim() || "",
          fechaNacimiento: formData.fechaNacimiento || "",
          genero: formData.genero || "",
        };

        const fullName =
          `${updatedProfile.nombre} ${updatedProfile.apellido}`.trim();
        if (fullName) {
          await updateProfile(user, { displayName: fullName });
        }
      } else if (activeModal === "direccion") {
        updatedProfile = {
          ...profile,
          direccion: {
            calle: formData.calle?.trim() || "",
            distrito: formData.distrito?.trim() || "",
            ciudad: formData.ciudad?.trim() || "Lima",
            pais: formData.pais?.trim() || "Perú",
            referencia: formData.referencia?.trim() || "",
          },
        };
      } else if (activeModal === "pago") {
        const cleanDigits = (formData.ultimos4 || "")
          .replace(/\D/g, "")
          .slice(-4);
        updatedProfile = {
          ...profile,
          pago: {
            metodoPreferido:
              formData.metodoPreferido || "Mercado Pago / Tarjeta",
            tipo: formData.tipo?.trim() || "Visa / Débito",
            titular: formData.titular?.trim() || "",
            ultimos4: cleanDigits,
            expiracion: formData.expiracion?.trim() || "",
          },
        };
      }

      await setDoc(userRef, updatedProfile, { merge: true });
      setProfile(updatedProfile);
      setActiveModal(null);
      showToast("Cambios guardados correctamente");
    } catch (err) {
      console.error("Error guardando cambios:", err);
      showToast("Error al guardar. Intenta nuevamente.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const fullNameDisplay = useMemo(() => {
    const joined = `${profile.nombre} ${profile.apellido}`.trim();
    return joined || user?.displayName || "Cliente StayAlive";
  }, [profile.nombre, profile.apellido, user]);

  const avatarInitials = useMemo(() => {
    return fullNameDisplay
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase() || "")
      .join("");
  }, [fullNameDisplay]);

  if (loading) {
    return <div className="acc-state-screen">Cargando tu cuenta...</div>;
  }

  if (!user) {
    return (
      <div className="acc-state-screen">
        <div className="acc-empty-box">
          <h2>Inicia sesión para ver tu cuenta</h2>
          <p>
            Accede a tus pedidos, direcciones guardadas y productos favoritos.
          </p>
          <button
            type="button"
            className="acc-btn-primary"
            onClick={() => navigate("/login")}
          >
            Ir a Iniciar Sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cuenta-dashboard">
      {toastMsg && <div className="acc-toast">{toastMsg}</div>}

      {/* BARRA LATERAL */}
      <aside className="sidebar">
        <div className="sidebar-logo" onClick={() => navigate("/")}>
          <span>STAY ALIVE</span>
        </div>

        <nav className="sidebar-menu">
          <p className="menu-title">Mi Espacio</p>
          <ul>
            <li
              className={activeTab === "cuenta" ? "active" : ""}
              onClick={() => setActiveTab("cuenta")}
            >
              <span>👤</span> Mi Cuenta
            </li>
            <li
              className={activeTab === "pedidos" ? "active" : ""}
              onClick={() => setActiveTab("pedidos")}
            >
              <span>📦</span> Mis Pedidos
              {orders.length > 0 && (
                <span className="badge">{orders.length}</span>
              )}
            </li>
            <li
              className={activeTab === "favoritos" ? "active" : ""}
              onClick={() => setActiveTab("favoritos")}
            >
              <span>❤️</span> Favoritos
              {favorites.length > 0 && (
                <span className="badge">{favorites.length}</span>
              )}
            </li>
          </ul>

          <p className="menu-title">Cuenta</p>
          <ul>
            <li onClick={() => openEditModal("perfil")}>
              <span>⚙️</span> Editar Perfil
            </li>
            <li className="logout-item" onClick={handleLogout}>
              <span>🚪</span> Cerrar Sesión
            </li>
          </ul>
        </nav>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="main-content">
        <header className="content-header">
          <div>
            <h1>
              {activeTab === "cuenta" && "Mi Cuenta"}
              {activeTab === "pedidos" && "Mis Pedidos"}
              {activeTab === "favoritos" && "Mis Favoritos"}
            </h1>
            <p className="breadcrumbs">
              Inicio &gt; Mi Espacio &gt;{" "}
              {activeTab === "cuenta"
                ? "Perfil"
                : activeTab === "pedidos"
                  ? "Pedidos"
                  : "Favoritos"}
            </p>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="acc-btn-outline"
              onClick={() => openEditModal("perfil")}
            >
              Editar Perfil
            </button>
          </div>
        </header>

        {/* --- PESTAÑA 1: MI CUENTA --- */}
        {activeTab === "cuenta" && (
          <>
            <div className="cards-grid">
              {/* Tarjeta 1: Perfil */}
              <div className="card card-profile">
                <div className="profile-img-container">
                  {profile.foto || user.photoURL ? (
                    <img
                      src={profile.foto || user.photoURL}
                      alt={fullNameDisplay}
                      className="profile-img"
                    />
                  ) : (
                    <div className="profile-avatar-fallback">
                      {avatarInitials || "SA"}
                    </div>
                  )}
                </div>
                <h2>{fullNameDisplay}</h2>
                <div className="balance-badge">
                  {orders.length}{" "}
                  {orders.length === 1
                    ? "pedido realizado"
                    : "pedidos realizados"}
                </div>
                <hr />
                <div className="profile-info-list">
                  <p>
                    📍{" "}
                    {profile.direccion.distrito
                      ? `${profile.direccion.distrito}, ${profile.direccion.ciudad}`
                      : "Sin distrito registrado"}
                  </p>
                  <p>✉️ {user.email}</p>
                  <p>📞 {profile.telefono || "Agregar teléfono"}</p>
                </div>
              </div>

              {/* Tarjeta 2: Detalles de Cuenta & Dirección */}
              <div className="card-group">
                <div className="card">
                  <div className="card-header">
                    <h3>Detalles de la Cuenta</h3>
                    <button
                      type="button"
                      className="edit-link"
                      onClick={() => openEditModal("perfil")}
                      title="Editar detalles"
                    >
                      Editar
                    </button>
                  </div>
                  <div className="info-row">
                    <span>Nombre:</span>{" "}
                    <strong>{profile.nombre || "—"}</strong>
                  </div>
                  <div className="info-row">
                    <span>Apellido:</span>{" "}
                    <strong>{profile.apellido || "—"}</strong>
                  </div>
                  <div className="info-row">
                    <span>Teléfono:</span>{" "}
                    <strong>{profile.telefono || "—"}</strong>
                  </div>
                  <div className="info-row">
                    <span>Nacimiento:</span>{" "}
                    <strong>{profile.fechaNacimiento || "—"}</strong>
                  </div>
                  <div className="info-row">
                    <span>Género:</span>{" "}
                    <strong>{profile.genero || "—"}</strong>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <h3>Dirección de Envío</h3>
                    <button
                      type="button"
                      className="edit-link"
                      onClick={() => openEditModal("direccion")}
                      title="Editar dirección"
                    >
                      Editar
                    </button>
                  </div>
                  <div className="info-row">
                    <span>Dirección:</span>{" "}
                    <strong>
                      {profile.direccion.calle || "Sin registrar"}
                    </strong>
                  </div>
                  <div className="info-row">
                    <span>Distrito:</span>{" "}
                    <strong>{profile.direccion.distrito || "—"}</strong>
                  </div>
                  <div className="info-row">
                    <span>Ciudad / País:</span>{" "}
                    <strong>
                      {profile.direccion.ciudad}, {profile.direccion.pais}
                    </strong>
                  </div>
                  <div className="info-row">
                    <span>Referencia:</span>{" "}
                    <strong>{profile.direccion.referencia || "—"}</strong>
                  </div>
                </div>
              </div>

              {/* Tarjeta 3: Método de Pago */}
              <div className="card card-payment">
                <div className="card-header">
                  <h3>Método de Pago</h3>
                  <button
                    type="button"
                    className="edit-link"
                    onClick={() => openEditModal("pago")}
                    title="Editar pago"
                  >
                    Editar
                  </button>
                </div>

                <div className="visa-card">
                  <div className="visa-top">
                    <span className="chip" />
                    <span className="visa-logo">
                      {profile.pago.tipo || "STAYALIVE"}
                    </span>
                  </div>
                  <div className="visa-number">
                    {profile.pago.ultimos4
                      ? `•••• •••• •••• ${profile.pago.ultimos4}`
                      : "•••• •••• •••• ————"}
                  </div>
                  <div className="visa-bottom">
                    <div>
                      <span className="label">TITULAR</span>
                      <p>
                        {(
                          profile.pago.titular || fullNameDisplay
                        ).toUpperCase()}
                      </p>
                    </div>
                    <div>
                      <span className="label">EXPIRA</span>
                      <p>{profile.pago.expiracion || "--/--"}</p>
                    </div>
                  </div>
                </div>

                <div className="payment-details">
                  <div className="info-row">
                    <span>Preferido:</span>{" "}
                    <strong>{profile.pago.metodoPreferido}</strong>
                  </div>
                  <div className="info-row">
                    <span>Titular:</span>{" "}
                    <strong>{profile.pago.titular || fullNameDisplay}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Vista previa de Favoritos */}
            <section className="wishlist-section">
              <div className="wishlist-header">
                <h3>Lista de Favoritos ({favorites.length})</h3>
                {favorites.length > 0 && (
                  <button
                    type="button"
                    className="view-all-btn"
                    onClick={() => setActiveTab("favoritos")}
                  >
                    Ver todos ({favorites.length})
                  </button>
                )}
              </div>

              {favorites.length === 0 ? (
                <div className="acc-empty-inline">
                  <p>Aún no tienes productos guardados en favoritos.</p>
                  <button
                    type="button"
                    className="acc-btn-outline"
                    onClick={() => navigate("/packs")}
                  >
                    Explorar Catálogo
                  </button>
                </div>
              ) : (
                <div className="wishlist-grid">
                  {favorites.slice(0, 4).map((item) => (
                    <div className="wishlist-item" key={item.id}>
                      <button
                        type="button"
                        className="fav-remove-btn"
                        onClick={() => handleRemoveFavorite(item.id)}
                        title="Quitar de favoritos"
                      >
                        ♥
                      </button>
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        className="product-img"
                        onClick={() => navigate(`/producto/${item.id}`)}
                      />
                      <div className="product-details">
                        <h4 onClick={() => navigate(`/producto/${item.id}`)}>
                          {item.nombre}
                        </h4>
                        <p className="product-meta">{item.categoria}</p>
                        <p className="product-price">
                          S/ {Number(item.precio || 0).toFixed(2)}
                        </p>
                        <span
                          className={`stock-badge ${
                            Number(item.stock ?? 1) <= 0 ? "out" : ""
                          }`}
                        >
                          {Number(item.stock ?? 1) > 0 ? "En Stock" : "Agotado"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* --- PESTAÑA 2: MIS PEDIDOS --- */}
        {activeTab === "pedidos" && (
          <section className="orders-section">
            {orders.length === 0 ? (
              <div className="card acc-empty-inline">
                <h3>Todavía no tienes pedidos</h3>
                <p>Cuando realices una compra en StayAlive aparecerá aquí.</p>
                <button
                  type="button"
                  className="acc-btn-primary"
                  onClick={() => navigate("/packs")}
                >
                  Ir a la tienda
                </button>
              </div>
            ) : (
              <div className="orders-list">
                {orders.map((order) => {
                  const fecha = order.createdAt?.seconds
                    ? new Date(
                        order.createdAt.seconds * 1000,
                      ).toLocaleDateString("es-PE", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "Reciente";

                  return (
                    <div className="card order-card" key={order.id}>
                      <div className="order-top">
                        <div>
                          <span className="order-id">
                            Orden #{order.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span className="order-date"> • {fecha}</span>
                        </div>
                        <span
                          className={`order-status status-${(
                            order.estado || "pendiente"
                          ).toLowerCase()}`}
                        >
                          {order.estado || "Pendiente"}
                        </span>
                      </div>

                      <div className="order-items-preview">
                        {(order.items || []).map((prod, idx) => (
                          <div className="order-item-chip" key={idx}>
                            {prod.imagen && (
                              <img src={prod.imagen} alt={prod.nombre} />
                            )}
                            <div>
                              <p>{prod.nombre}</p>
                              <span>
                                Cant: {prod.cantidad || 1}
                                {prod.talla ? ` · Talla ${prod.talla}` : ""}
                                {prod.modelo ? ` · ${prod.modelo}` : ""}
                                {prod.color ? ` · ${prod.color}` : ""}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="order-footer">
                        <span>Total pagado:</span>
                        <strong>
                          S/ {Number(order.total || 0).toFixed(2)}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* --- PESTAÑA 3: TODOS LOS FAVORITOS --- */}
        {activeTab === "favoritos" && (
          <section className="wishlist-section">
            {favorites.length === 0 ? (
              <div className="card acc-empty-inline">
                <h3>No tienes favoritos guardados</h3>
                <p>
                  Guarda tus prendas, cases o packs tocando el corazón en cada
                  producto.
                </p>
                <button
                  type="button"
                  className="acc-btn-primary"
                  onClick={() => navigate("/packs")}
                >
                  Ver productos
                </button>
              </div>
            ) : (
              <div className="wishlist-grid">
                {favorites.map((item) => (
                  <div className="wishlist-item" key={item.id}>
                    <button
                      type="button"
                      className="fav-remove-btn"
                      onClick={() => handleRemoveFavorite(item.id)}
                      title="Quitar de favoritos"
                    >
                      ♥
                    </button>
                    <img
                      src={item.imagen}
                      alt={item.nombre}
                      className="product-img"
                      onClick={() => navigate(`/producto/${item.id}`)}
                    />
                    <div className="product-details">
                      <h4 onClick={() => navigate(`/producto/${item.id}`)}>
                        {item.nombre}
                      </h4>
                      <p className="product-meta">{item.categoria}</p>
                      <p className="product-price">
                        S/ {Number(item.precio || 0).toFixed(2)}
                      </p>
                      <button
                        type="button"
                        className="acc-btn-outline full-w"
                        onClick={() => navigate(`/producto/${item.id}`)}
                      >
                        Ver producto
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* --- MODAL DINÁMICO DE EDICIÓN --- */}
      {activeModal && (
        <div
          className="acc-modal-backdrop"
          onClick={() => setActiveModal(null)}
        >
          <div className="acc-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="acc-modal-header">
              <h3>
                {activeModal === "perfil" && "Editar Datos Personales"}
                {activeModal === "direccion" && "Editar Dirección de Envío"}
                {activeModal === "pago" && "Editar Método de Pago"}
              </h3>
              <button
                type="button"
                className="acc-modal-close"
                onClick={() => setActiveModal(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="acc-modal-form">
              {activeModal === "perfil" && (
                <>
                  <div className="acc-form-row">
                    <label>
                      Nombre
                      <input
                        type="text"
                        required
                        value={formData.nombre || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, nombre: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Apellido
                      <input
                        type="text"
                        required
                        value={formData.apellido || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, apellido: e.target.value })
                        }
                      />
                    </label>
                  </div>

                  <label>
                    Teléfono / WhatsApp
                    <input
                      type="tel"
                      placeholder="999 888 777"
                      value={formData.telefono || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, telefono: e.target.value })
                      }
                    />
                  </label>

                  <div className="acc-form-row">
                    <label>
                      Fecha de Nacimiento
                      <input
                        type="date"
                        value={formData.fechaNacimiento || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            fechaNacimiento: e.target.value,
                          })
                        }
                      />
                    </label>
                    <label>
                      Género
                      <select
                        value={formData.genero || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, genero: e.target.value })
                        }
                      >
                        <option value="">Seleccionar</option>
                        <option value="Femenino">Femenino</option>
                        <option value="Masculino">Masculino</option>
                        <option value="No binario">No binario</option>
                        <option value="Prefiero no decir">
                          Prefiero no decir
                        </option>
                      </select>
                    </label>
                  </div>
                </>
              )}

              {activeModal === "direccion" && (
                <>
                  <label>
                    Dirección exacta (Av. / Calle / Jr. / Nro / Dpto)
                    <input
                      type="text"
                      required
                      placeholder="Ej. Av. Larco 450, Dpto 302"
                      value={formData.calle || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, calle: e.target.value })
                      }
                    />
                  </label>

                  <div className="acc-form-row">
                    <label>
                      Distrito
                      <input
                        type="text"
                        required
                        placeholder="Ej. Miraflores, Surco, SJL..."
                        value={formData.distrito || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, distrito: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Ciudad
                      <input
                        type="text"
                        value={formData.ciudad || "Lima"}
                        onChange={(e) =>
                          setFormData({ ...formData, ciudad: e.target.value })
                        }
                      />
                    </label>
                  </div>

                  <label>
                    Referencia para el courier
                    <input
                      type="text"
                      placeholder="Ej. Frente al parque / portón negro"
                      value={formData.referencia || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          referencia: e.target.value,
                        })
                      }
                    />
                  </label>
                </>
              )}

              {activeModal === "pago" && (
                <>
                  <label>
                    Método de Pago Preferido
                    <select
                      value={
                        formData.metodoPreferido || "Mercado Pago / Tarjeta"
                      }
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          metodoPreferido: e.target.value,
                        })
                      }
                    >
                      <option value="Mercado Pago / Tarjeta">
                        Mercado Pago / Tarjeta
                      </option>
                      <option value="Yape / Plin">Yape / Plin</option>
                      <option value="Transferencia Bancaria">
                        Transferencia Bancaria
                      </option>
                    </select>
                  </label>

                  <label>
                    Nombre del Titular
                    <input
                      type="text"
                      placeholder="Como figura en la tarjeta o cuenta"
                      value={formData.titular || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, titular: e.target.value })
                      }
                    />
                  </label>

                  <div className="acc-form-row">
                    <label>
                      Tipo (Visa, Mastercard, Yape...)
                      <input
                        type="text"
                        placeholder="Visa"
                        value={formData.tipo || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, tipo: e.target.value })
                        }
                      />
                    </label>
                    <label>
                      Últimos 4 dígitos (opcional)
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="1234"
                        value={formData.ultimos4 || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, ultimos4: e.target.value })
                        }
                      />
                    </label>
                  </div>

                  <label>
                    Expiración (MM/AA)
                    <input
                      type="text"
                      maxLength={5}
                      placeholder="12/29"
                      value={formData.expiracion || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          expiracion: e.target.value,
                        })
                      }
                    />
                  </label>
                </>
              )}

              <div className="acc-modal-actions">
                <button
                  type="button"
                  className="acc-btn-outline"
                  onClick={() => setActiveModal(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="acc-btn-primary"
                  disabled={saving}
                >
                  {saving ? "Guardando..." : "Guardar Cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
