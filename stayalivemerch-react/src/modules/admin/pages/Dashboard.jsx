// src/pages/Dashboard.jsx
import { useState, useEffect } from "react";
import { db, auth } from "@/firebaseConfig";
import {
  collection,
  addDoc,
  getDoc,
  setDoc,
  deleteDoc,
  updateDoc,
  doc,
  serverTimestamp,
  onSnapshot,
} from "firebase/firestore";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import Swal from "sweetalert2";
//permite usar este componente en otros archivos
export default function Dashboard() {
  // 1. PRIMERO LOS HOOKS DE NAVEGACIÓN
  const navigate = useNavigate(); // función para cambiar de página , es un hook de react-router-dom porque permite navegar entre rutas

  //creando un estado para almacenar los productos, empieza en un array vacío y setProductos es la función para actualizar ese estado
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]); // Nuevo estado
  const [modelosDisponibles, setModelosDisponibles] = useState([]); // La lista que traemos de Firebase

  const [tabActiva, setTabActiva] = useState("dashboard"); // "dashboard" o "home-custom"
  // Estados para FAQ
  const [nuevaPregunta, setNuevaPregunta] = useState("");
  const [nuevaRespuesta, setNuevaRespuesta] = useState("");
  //const [faqs, setFaqs] = useState([]);

  // Estados para Lookbook (6 fotos + frase)
  const [fotosLookbook, setFotosLookbook] = useState(["", "", "", "", "", ""]);
  const [fraseLookbook, setFraseLookbook] = useState("");

  const [destacadosIds, setDestacadosIds] = useState([]);
  const [busquedaDestacado, setBusquedaDestacado] = useState("");
  // Estados para Inputs de Modales
  const [nuevaCat, setNuevaCat] = useState("");
  const [nuevoModelo, setNuevoModelo] = useState(""); // El texto del nuevo celular
  const [loading, setLoading] = useState(false);
  const [imagenCat, setImagenCat] = useState("");
  const [slugCat, setSlugCat] = useState("");
  const [modelosSeleccionados, setModelosSeleccionados] = useState([]);
  const [nuevaMarca, setNuevaMarca] = useState("iPhone"); // Marca por defecto
  const MARCAS_DISPONIBLES = ["iPhone", "Samsung", "Xiaomi", "Motorola"];

  const TALLAS = ["S", "M", "L", "XL"];
  const COLORES = ["Negro", "Blanco", "Rojo", "Azul"];
  const TIPOS = ["Oversize", "Unisex", "Baby Tee"];

  const rhodePlaceholders = {
    Case: {
      title: "Diseño del case",
      material: "Silicona / TPU",
      perks: "Protección + estilo",
      fyi: "Compatible con MagSafe",
    },
    Polo: {
      title: "Nombre del polo",
      material: "Algodón premium",
      perks: "Cómodo y urbano",
      fyi: "No encoge",
    },
    Hoodie: {
      title: "Nombre hoodie",
      material: "Algodón grueso",
      perks: "Abrigo + estilo",
      fyi: "Oversize fit",
    },
    Taza: {
      title: "Nombre diseño",
      material: "Cerámica",
      perks: "Resistente al calor",
      fyi: "Apta microondas",
    },
  };
  //const [msg, setMsg] = useState("");
  //  const [msgType, setMsgType] = useState(""); // success | error
  // Estado inicial del producto con los campos dinámicos para Rhode
  const initialState = {
    nombre: "",
    precio: "",
    stock: "",
    categoria: "", // puffy, clear, mirror, etc.
    descripcion: "",
    imagen: "", // Imagen principal
    imagenPromo: "", // Imagen para secciones destacadas
    videoUrl: "", // Link de video (mp4 o Cloudinary)

    modelos: "", // Los ingresaremos separados por coma: "iPhone 13, iPhone 14"
    // Los 5 campos de la sección Rhode
    rhodeTitle: "",
    rhodeMaterial: "",
    rhodePerks: "",
    rhodeFYI: "",
    rhodeImage: "",
    // Campos Ropa
    tallas: [],
    colores: [],
    tipoPrenda: "",
    activo: true,
  };
  const [nuevo, setNuevo] = useState(initialState);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (!user) navigate("/login");
    });

    const unsubCategorias = onSnapshot(
      collection(db, "categorias"),
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setCategorias(data);
      },
    );

    const unsubModelos = onSnapshot(
      collection(db, "modelphone"),
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setModelosDisponibles(data);
      },
    );

    const unsubProductos = onSnapshot(
      collection(db, "productos"),
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setProductos(data);
      },
    );

    return () => {
      unsubscribeAuth();
      unsubCategorias();
      unsubModelos();
      unsubProductos();
    };
  }, [navigate]); //el array vacío [] indica que se ejecuta solo una vez al montar solo al iniciar

  // --- 1. EFECTO PARA AUTH Y DATOS EN TIEMPO REAL (Categorías, Productos, etc.) ---

  // --- 2. EFECTO PARA CARGAR EL LOOKBOOK (Solo cuando entras a la pestaña) ---
  useEffect(() => {
    if (tabActiva === "home-custom") {
      const cargarLookbook = async () => {
        try {
          const [docDestacados, docSnap] = await Promise.all([
            doc(db, "configuracion", "destacados"),
            getDoc(doc(db, "configuracion", "lookbook")),
          ]);
          if (docDestacados.exists()) {
            setDestacadosIds(docDestacados.data().productIds || []);
          }

          if (docSnap.exists()) {
            setFotosLookbook(
              docSnap.data().imagenes || ["", "", "", "", "", ""],
            );
            setFraseLookbook(docSnap.data().frase || "");
          }
        } catch (error) {
          console.error("Error al cargar lookbook:", error);
        }
      };

      cargarLookbook();
    }
  }, [tabActiva]); // Este depende de la pestaña activa

  const guardarCategoria = async () => {
    if (!nuevaCat.trim() || !imagenCat.trim() || !slugCat.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Campos incompletos",
        text: "Por favor, completa todos los campos de la categoría.",
        background: "#1a1a1a",
        color: "#fff",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    try {
      await addDoc(collection(db, "categorias"), {
        nombre: nuevaCat.trim(),
        imagen: imagenCat.trim(),
        slug: slugCat.toLowerCase().replace(/\s+/g, "-"),
        destacada: false,
        createdAt: serverTimestamp(),
      });

      // Limpiar campos
      setNuevaCat("");
      setImagenCat("");
      setSlugCat("");

      // Notificación rápida tipo "Toast"
      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
        background: "#1a1a1a",
        color: "#fff",
      });
      Toast.fire({
        icon: "success",
        title: "¡Categoría añadida con éxito!",
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Error de Firebase",
        text: "No tienes permisos o la colección no existe.",
        background: "#1a1a1a",
        color: "#fff",
      });
    }
  };

  // 2️⃣ Función para activar/desactivar el estado 'destacada' (máximo 5)
  const toggleDestacada = async (categoria) => {
    const destacadasActuales = categorias.filter((c) => c.destacada);

    // Si intenta seleccionar más de 5, mostramos advertencia con SweetAlert2
    if (!categoria.destacada && destacadasActuales.length >= 5) {
      Swal.fire({
        icon: "info",
        title: "Límite alcanzado",
        text: "Solo puedes destacar un máximo de 5 categorías para el Home.",
        background: "#1a1a1a",
        color: "#fff",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    try {
      const catRef = doc(db, "categorias", categoria.id);
      const nuevoEstado = !categoria.destacada;

      await updateDoc(catRef, {
        destacada: nuevoEstado,
      });

      // Actualizamos el estado local en React
      setCategorias((prev) =>
        prev.map((item) =>
          item.id === categoria.id ? { ...item, destacada: nuevoEstado } : item,
        ),
      );

      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 1500,
        background: "#1a1a1a",
        color: "#fff",
      });
      Toast.fire({
        icon: "success",
        title: nuevoEstado
          ? "Categoría mostrada en Home ⭐"
          : "Categoría quitada del Home",
      });
    } catch (error) {
      console.error("Error al actualizar la categoría:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo actualizar el estado de la categoría.",
        background: "#1a1a1a",
        color: "#fff",
      });
    }
  };

  const guardarModeloConMarca = async () => {
    if (!nuevoModelo.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Campo vacío",
        text: "Escribe el modelo antes de añadir.",
        background: "#1a1a1a",
        color: "#fff",
      });
      return;
    }

    try {
      await addDoc(collection(db, "modelphone"), {
        nombre: nuevoModelo.trim(),
        marca: nuevaMarca, // <--- Esto es la clave para filtrar después
        createdAt: serverTimestamp(),
      });

      setNuevoModelo("");

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Modelo añadido",
        showConfirmButton: false,
        timer: 2000,
        background: "#1a1a1a",
        color: "#fff",
      });
    } catch (error) {
      console.error(error);
    }
  };

  const eliminarItem = async (coleccion, id) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      background: "#1a1a1a",
      color: "#fff",
    });

    if (result.isConfirmed) {
      try {
        await deleteDoc(doc(db, coleccion, id));

        Swal.fire({
          title: "Eliminado",
          icon: "success",
          background: "#1a1a1a",
          color: "#fff",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Detalle del error:", error);
        Swal.fire("Error", "No se pudo eliminar el item", "error");
      }
    }
  };
  // --- PRODUCTOS ---
  const agregarProducto = async (e) => {
    //agregar nuevo producto a Firestore
    e.preventDefault(); //evita que el formulario recargue la página
    setLoading(true);
    if (
      !nuevo.nombre ||
      !nuevo.precio ||
      !nuevo.imagen ||
      !nuevo.stock ||
      !nuevo.categoria
    ) {
      setLoading(false);
      return; //valida que los campos no estén vacíos
    }

    try {
      // Creamos el objeto limpio para enviar a Firestore
      let dataFinal = {
        nombre: nuevo.nombre,
        precio: Number(nuevo.precio),
        stock: Number(nuevo.stock),
        categoria: nuevo.categoria,
        imagen: nuevo.imagen,
        descripcion: nuevo.descripcion || "",
        videoUrl: nuevo.videoUrl || "",
        activo: true,
        createdAt: serverTimestamp(),
      };

      // Lógica según categoría
      if (nuevo.categoria === "Case") {
        dataFinal.modelosCompatibles = modelosSeleccionados;
        dataFinal.rhodeDetails = {
          titulo: nuevo.rhodeTitle || "",
          material: nuevo.rhodeMaterial || "",
          perks: nuevo.rhodePerks || "",
          fyi: nuevo.rhodeFYI || "",
          imagenDetalle: nuevo.rhodeImage || "",
        };
      } else if (
        ["Polo", "Polos", "Hoodie", "Baby Tee"].includes(nuevo.categoria)
      ) {
        dataFinal.ropaDetails = {
          tallas: nuevo.tallas || [],
          tipo: nuevo.tipoPrenda || "",
          colores: nuevo.colores || [],
        };
      } else if (nuevo.categoria === "Taza") {
        dataFinal.colores = nuevo.colores || [];
      } else if (nuevo.categoria === "Pack") {
        dataFinal.precioOriginal = nuevo.precioOriginal
          ? Number(nuevo.precioOriginal)
          : null;
        dataFinal.badge = nuevo.badge || "only at stayalive";
      }

      await addDoc(collection(db, "productos"), dataFinal);

      setNuevo(initialState);
      setModelosSeleccionados([]);

      //cargarProductos();
      alert("¡Producto agregado con éxito!");
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };
  // 1. FUNCIÓN DE CIERRE DE SESIÓN (La que faltaba)
  const handleLogout = async () => {
    try {
      await signOut(auth); // Borra el token de Firebase
      navigate("/login"); // Redirige al usuario fuera del panel
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  const categoryConfig = {
    Case: {
      fields: ["imagen", "rhode", "modelos"],
    },
    Polo: {
      fields: ["tallas", "colores", "tipo"],
    },
    Polos: {
      fields: ["tallas", "colores", "tipo"],
    },
    Hoodie: {
      fields: ["tallas", "colores", "tipo"],
    },
    Taza: {
      fields: ["colores"],
    },
  };
  const rhode = rhodePlaceholders[nuevo.categoria] || {};
  const config = categoryConfig[nuevo.categoria];

  // --- FUNCIONES FAQ ---
  const guardarFAQ = async () => {
    if (!nuevaPregunta.trim() || !nuevaRespuesta.trim()) {
      Swal.fire("Error", "Completa pregunta y respuesta", "error");
      return;
    }
    try {
      await addDoc(collection(db, "faq"), {
        pregunta: nuevaPregunta,
        respuesta: nuevaRespuesta,
        createdAt: serverTimestamp(),
      });
      setNuevaPregunta("");
      setNuevaRespuesta("");
      Swal.fire({
        icon: "success",
        title: "FAQ añadida",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (e) {
      console.error(e);
    }
  };

  // --- FUNCIONES LOOKBOOK ---
  const manejarCambioFoto = (index, url) => {
    const nuevasFotos = [...fotosLookbook];
    nuevasFotos[index] = url;
    setFotosLookbook(nuevasFotos);
  };

  const guardarLookbook = async () => {
    try {
      // Guardamos todo en un solo documento para que el Home lo lea fácil
      await setDoc(doc(db, "configuracion", "lookbook"), {
        imagenes: fotosLookbook,
        frase: fraseLookbook,
        updatedAt: serverTimestamp(),
      });
      Swal.fire({
        icon: "success",
        title: "¡Web Actualizada!",
        text: "El Lookbook se ha guardado correctamente.",
        background: "#1a1a1a",
        color: "#fff",
      });
    } catch (e) {
      console.error(e);
      Swal.fire("Error", "No se pudo guardar en Firebase", "error");
    }
  };
  const agregarADestacados = (id) => {
    if (destacadosIds.includes(id)) return;
    if (destacadosIds.length >= 6) {
      Swal.fire("Límite", "Máximo 6 productos destacados.", "info");
      return;
    }
    setDestacadosIds([...destacadosIds, id]);
  };

  const quitarDeDestacados = (id) => {
    setDestacadosIds(destacadosIds.filter((item) => item !== id));
  };

  const moverDestacado = (index, direccion) => {
    const nuevoOrden = [...destacadosIds];
    const destino = index + direccion;
    if (destino < 0 || destino >= nuevoOrden.length) return;
    [nuevoOrden[index], nuevoOrden[destino]] = [
      nuevoOrden[destino],
      nuevoOrden[index],
    ];
    setDestacadosIds(nuevoOrden);
  };

  const guardarDestacados = async () => {
    try {
      await setDoc(
        doc(db, "configuracion", "destacados"),
        { productIds: destacadosIds, updatedAt: serverTimestamp() },
        { merge: true },
      );
      Swal.fire({
        icon: "success",
        title: "¡Destacados actualizados!",
        background: "#1a1a1a",
        color: "#fff",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "No se pudieron guardar los destacados", "error");
    }
  };

  return (
    <div className="dashboard-wrapper">
      <aside className="sidebar">
        <div className="brand-logo">STAYALIVE 🖤</div>
        <nav className="menu-section">
          <p className="menu-title">Main</p>
          <button
            className={`menu-btn ${tabActiva === "dashboard" ? "active" : ""}`}
            onClick={() => setTabActiva("dashboard")}
          >
            Dashboard
          </button>
          <button className="menu-btn">Ordenes</button>
          <button
            className={`menu-btn ${tabActiva === "home-custom" ? "active" : ""}`}
            onClick={() => setTabActiva("home-custom")}
          >
            Home Custom
          </button>
        </nav>
        <button onClick={handleLogout} className="logout-aside">
          Log Out
        </button>
      </aside>

      <main className="main-content">
        <header className="main-header">
          <h2>
            {tabActiva === "dashboard"
              ? "Panel de Control"
              : "Personalizar Home"}
          </h2>
          <div className="user-profile">
            <span>Admin</span>
            <div className="avatar">SA</div>
          </div>
        </header>
        {/*msg && <span className={`dash-msg ${msgType}`}>{msg}</span>*/}
        {/* --- NUEVA SECCIÓN: GESTIÓN RÁPIDA (ARRIBA) --- */}
        {tabActiva === "dashboard" && (
          <>
            <div className="quick-management-grid">
              <section className="card management-card">
                <h3>📂 Categorías</h3>
                <div className="mini-form">
                  <input
                    type="text"
                    placeholder="Nombre categoría"
                    value={nuevaCat}
                    onChange={(e) => setNuevaCat(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="URL imagen categoría..."
                    value={imagenCat}
                    onChange={(e) => setImagenCat(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Slug (ej: POLO)"
                    value={slugCat}
                    onChange={(e) => setSlugCat(e.target.value)}
                  />
                  <button onClick={guardarCategoria}> Añadir</button>
                </div>
                <div className="item-tags">
                  {categorias.map((c) => (
                    <span
                      key={c.id}
                      className={`tag ${c.destacada ? "tag-destacada" : ""}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "4px 10px",
                        borderRadius: "16px",
                        margin: "4px",
                        background: c.destacada ? "#ffe4e6" : "#f1f5f9",
                        color: c.destacada ? "#e11d48" : "#334155",
                        border: c.destacada
                          ? "1px solid #fda4af"
                          : "1px solid #cbd5e1",
                        fontWeight: c.destacada ? "600" : "normal",
                      }}
                    >
                      {/* Botón de estrella interactivo */}
                      <span
                        onClick={() => toggleDestacada(c)}
                        style={{ cursor: "pointer", fontSize: "14px" }}
                        title={
                          c.destacada ? "Quitar del Home" : "Mostrar en Home"
                        }
                      >
                        {c.destacada ? "⭐" : "☆"}
                      </span>

                      {c.nombre}

                      {/* Eliminar categoría */}
                      <i
                        onClick={() => eliminarItem("categorias", c.id)}
                        style={{ cursor: "pointer", marginLeft: "4px" }}
                      >
                        ×
                      </i>
                    </span>
                  ))}
                </div>
              </section>

              <section className="card management-card">
                <h3>📱 Modelos de Case</h3>
                <div className="mini-form">
                  {/* Selector de Marca */}
                  <select
                    value={nuevaMarca}
                    onChange={(e) => setNuevaMarca(e.target.value)}
                    className="dash-select"
                  >
                    {MARCAS_DISPONIBLES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Ej: iPhone 15..."
                    value={nuevoModelo}
                    onChange={(e) => setNuevoModelo(e.target.value)}
                  />
                  <button onClick={guardarModeloConMarca}>Añadir</button>
                </div>
                <div className="item-tags">
                  {modelosDisponibles.map((m) => (
                    <span key={m.id} className="tag blue">
                      {m.nombre}{" "}
                      <i onClick={() => eliminarItem("modelphone", m.id)}>×</i>
                    </span>
                  ))}
                </div>
              </section>
            </div>

            {/* --- FORMULARIO DINÁMICO --- */}
            <section className="card horizontal-form-card">
              <div className="card-header">
                <h3>+ Configurar Nuevo Producto</h3>
              </div>
              <form onSubmit={agregarProducto} className="form-grid">
                {/* COL 1: INFO BASE */}
                <div className="form-col">
                  <label>General</label>
                  <select
                    value={nuevo.categoria}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, categoria: e.target.value })
                    }
                    required
                    className="dash-select"
                  >
                    <option value="">Seleccionar Categoría...</option>
                    {/* AQUÍ ES DONDE SE MAPEAN LAS CATEGORÍAS GUARDADAS EN FIREBASE */}
                    {categorias.map((c) => (
                      <option key={c.id} value={c.nombre}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Nombre"
                    value={nuevo.nombre}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, nombre: e.target.value })
                    }
                    required
                  />
                  <textarea
                    type="text"
                    placeholder="Descripción del producto..."
                    value={nuevo.descripcion}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, descripcion: e.target.value })
                    }
                    required
                  />
                  <input
                    type="text"
                    placeholder="URL Imagen"
                    value={nuevo.imagen}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, imagen: e.target.value })
                    }
                    required
                  />
                  <div className="form-row">
                    <input
                      type="number"
                      placeholder="S/ Precio"
                      value={nuevo.precio}
                      onChange={(e) =>
                        setNuevo({ ...nuevo, precio: e.target.value })
                      }
                      required
                    />
                    <input
                      type="number"
                      placeholder="Stock"
                      value={nuevo.stock}
                      onChange={(e) =>
                        setNuevo({ ...nuevo, stock: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                {/* COL 2: CAMPOS DINÁMICOS SEGÚN CATEGORÍA */}
                <div className="form-col middle-col">
                  <label>Especificaciones de {nuevo.categoria || "..."}</label>

                  {/* SI ES CASE - MODELOS COMPATIBLES */}
                  {config?.fields.includes("modelos") && (
                    <div className="check-group">
                      <p>Modelos compatibles:</p>

                      {modelosDisponibles.map((m) => (
                        <label key={m.id}>
                          <input
                            type="checkbox"
                            onChange={(e) => {
                              const lista = e.target.checked
                                ? [
                                    ...new Set([
                                      ...modelosSeleccionados,
                                      m.nombre,
                                    ]),
                                  ]
                                : modelosSeleccionados.filter(
                                    (item) => item !== m.nombre,
                                  );

                              setModelosSeleccionados(lista);
                            }}
                          />
                          {m.nombre}
                        </label>
                      ))}
                    </div>
                  )}
                  {config?.fields.includes("tipo") && (
                    <select
                      value={nuevo.tipoPrenda}
                      onChange={(e) =>
                        setNuevo({ ...nuevo, tipoPrenda: e.target.value })
                      }
                      className="dash-select"
                    >
                      <option value="">Tipo de prenda...</option>
                      {TIPOS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  )}

                  {config?.fields.includes("tallas") && (
                    <div className="check-group">
                      <p>Tallas:</p>
                      {TALLAS.map((t) => (
                        <label key={t}>
                          <input
                            type="checkbox"
                            onChange={(e) => {
                              const lista = e.target.checked
                                ? [...new Set([...nuevo.tallas, t])]
                                : nuevo.tallas.filter((item) => item !== t);
                              setNuevo({ ...nuevo, tallas: lista });
                            }}
                          />{" "}
                          {t}
                        </label>
                      ))}
                    </div>
                  )}

                  {config?.fields.includes("colores") && (
                    <div className="check-group">
                      <p>Colores:</p>
                      {COLORES.map((c) => (
                        <label key={c}>
                          <input
                            type="checkbox"
                            onChange={(e) => {
                              const lista = e.target.checked
                                ? [...new Set([...nuevo.colores, c])]
                                : nuevo.colores.filter((item) => item !== c);
                              setNuevo({ ...nuevo, colores: lista });
                            }}
                          />{" "}
                          {c}
                        </label>
                      ))}
                    </div>
                  )}
                  {config?.fields.includes("packDetails") && (
                    <>
                      <input
                        type="number"
                        placeholder="Precio anterior tachado (ej: 70)"
                        value={nuevo.precioOriginal}
                        onChange={(e) =>
                          setNuevo({ ...nuevo, precioOriginal: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="Badge (ej: only at stayalive)"
                        value={nuevo.badge}
                        onChange={(e) =>
                          setNuevo({ ...nuevo, badge: e.target.value })
                        }
                      />
                    </>
                  )}
                  <input
                    type="text"
                    placeholder="URL Imagen"
                    value={nuevo.imagen}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, imagen: e.target.value })
                    }
                    required
                  />
                </div>

                {/* COL 3: SECCIÓN RHODE (SOLO CASES) */}
                <div
                  className="form-col rhode-col"
                  /*className={`form-col rhode-col ${nuevo.categoria !== "Case" ? "locked" : ""}`} */
                >
                  <label>Sección Rhode ✨</label>
                  <input
                    type="text"
                    placeholder={rhode.title || "Título"}
                    value={nuevo.rhodeTitle}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, rhodeTitle: e.target.value })
                    }
                  />
                  <input
                    type="text"
                    placeholder={rhode.material || "Material"}
                    value={nuevo.rhodeMaterial}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, rhodeMaterial: e.target.value })
                    }
                    /* disabled={nuevo.categoria !== "Case"} */
                  />
                  <input
                    type="text"
                    placeholder={rhode.perks || "Perfect for..."}
                    value={nuevo.rhodePerks}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, rhodePerks: e.target.value })
                    }
                    /*  disabled={nuevo.categoria !== "Case"} */
                  />
                  <input
                    type="text"
                    placeholder={rhode.fyi || "FYI"}
                    value={nuevo.rhodeFYI}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, rhodeFYI: e.target.value })
                    }
                    /*  disabled={nuevo.categoria !== "Case"} */
                  />
                  <input
                    type="text"
                    placeholder="URL Imagen Rhode"
                    value={nuevo.rhodeImage}
                    onChange={(e) =>
                      setNuevo({ ...nuevo, rhodeImage: e.target.value })
                    }
                    /*  disabled={nuevo.categoria !== "Case"} */
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn-save" disabled={loading}>
                    {loading ? "Subiendo..." : "Publicar Producto"}
                  </button>
                </div>
              </form>
            </section>

            {/* TABLA DE PRODUCTOS */}
            <section className="card table-card">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {productos.map((p) => (
                    <tr key={p.id}>
                      <td className="product-info">
                        <img src={p.imagen} alt="" /> {p.nombre}
                      </td>
                      <td>
                        <span className="badge">{p.categoria}</span>
                      </td>
                      <td>S/ {Number(p.precio).toFixed(2)}</td>
                      <td>{p.stock}</td>
                      <td>
                        <button
                          onClick={() => eliminarItem("productos", p.id)}
                          className="btn-delete-row"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {/* SI LA TAB ES HOME-CUSTOM, MUESTRA EL NUEVO CÓDIGO */}
        {tabActiva === "home-custom" && (
          <div className="home-custom-container">
            {/* BLOQUE DE DESTACADOS DEL HOME */}
            <section
              className="card management-card"
              style={{ marginBottom: "20px" }}
            >
              <h3>⭐ Productos Destacados del Home (Máx. 6)</h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "20px",
                  marginTop: "15px",
                }}
              >
                {/* IZQUIERDA: BUSCAR Y ELEGIR DEL CATÁLOGO */}
                <div>
                  <input
                    type="text"
                    placeholder="Buscar producto por nombre..."
                    value={busquedaDestacado}
                    onChange={(e) => setBusquedaDestacado(e.target.value)}
                    style={{ width: "100%", marginBottom: "10px" }}
                  />
                  <div
                    style={{
                      maxHeight: "260px",
                      overflowY: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    {productos
                      .filter((p) =>
                        p.nombre
                          .toLowerCase()
                          .includes(busquedaDestacado.toLowerCase()),
                      )
                      .map((p) => {
                        const yaEsta = destacadosIds.includes(p.id);
                        return (
                          <div
                            key={p.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "6px",
                              border: "1px solid #eee",
                              borderRadius: "8px",
                            }}
                          >
                            <span
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                              }}
                            >
                              <img
                                src={p.imagen}
                                alt=""
                                style={{
                                  width: "32px",
                                  height: "32px",
                                  objectFit: "cover",
                                  borderRadius: "4px",
                                }}
                              />
                              {p.nombre}
                            </span>
                            <button
                              type="button"
                              disabled={yaEsta}
                              onClick={() => agregarADestacados(p.id)}
                            >
                              {yaEsta ? "Agregado" : "+ Añadir"}
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* DERECHA: ORDEN ACTUAL DEL CARRUSEL */}
                <div>
                  <p style={{ fontWeight: "600", marginBottom: "10px" }}>
                    Orden en el carrusel ({destacadosIds.length}/6):
                  </p>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    {destacadosIds.map((id, index) => {
                      const prod = productos.find((p) => p.id === id);
                      if (!prod) return null;
                      return (
                        <div
                          key={id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "6px 10px",
                            background: "#f8fafc",
                            borderRadius: "8px",
                          }}
                        >
                          <span>
                            <strong>#{index + 1}</strong> {prod.nombre}
                          </span>
                          <div style={{ display: "flex", gap: "4px" }}>
                            <button
                              type="button"
                              onClick={() => moverDestacado(index, -1)}
                              disabled={index === 0}
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              onClick={() => moverDestacado(index, 1)}
                              disabled={index === destacadosIds.length - 1}
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => quitarDeDestacados(id)}
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={guardarDestacados}
                    className="btn-save"
                    style={{ marginTop: "15px" }}
                  >
                    Guardar Destacados
                  </button>
                </div>
              </div>
            </section>

            {/* BLOQUE DE FAQ */}
            <section className="card management-card">
              <h3>📁 Gestionar FAQ</h3>
              <div className="mini-form">
                <input
                  type="text"
                  placeholder="Pregunta..."
                  id="faq-q"
                  value={nuevaPregunta}
                  onChange={(e) => setNuevaPregunta(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Respuesta..."
                  id="faq-a"
                  value={nuevaRespuesta}
                  onChange={(e) => setNuevaRespuesta(e.target.value)}
                />
                <button onClick={guardarFAQ}>Añadir</button>
              </div>
            </section>

            {/* BLOQUE DE LOOKBOOK */}
            <section
              className="card management-card"
              style={{ marginTop: "20px" }}
            >
              <h3>🖼️ Lookbook Pinterest (6 fotos + frase)</h3>
              <div className="lookbook-admin-grid">
                {/* Usamos el estado fotosLookbook que ya definiste arriba */}
                {fotosLookbook.map((url, index) => (
                  <div key={index} className="upload-box">
                    <span>Foto {index + 1}</span>
                    <input
                      type="text"
                      placeholder="URL Imagen..."
                      value={url}
                      onChange={(e) => manejarCambioFoto(index, e.target.value)}
                    />
                  </div>
                ))}
                <div
                  className="upload-box wide"
                  style={{ gridColumn: "span 3", marginTop: "10px" }}
                >
                  <span>Frase Rosa Principal</span>
                  <input
                    type="text"
                    placeholder="Feeling good is always a good look"
                    value={fraseLookbook}
                    onChange={(e) => setFraseLookbook(e.target.value)}
                  />
                </div>
                <button
                  className="btn-save-all"
                  onClick={guardarLookbook}
                  style={{
                    marginTop: "20px",
                    width: "100%",
                    background: "#ff5e99",
                    color: "white",
                    border: "none",
                    padding: "10px",
                    borderRadius: "8px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  Actualizar Lookbook en la Web
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
