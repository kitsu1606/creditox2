import { useState } from "react";

const API_BASE = "http://192.168.1.141:8001/api";
const LOGIN_URL = "/login";

const DashboardCaja = () => {
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const [usuario] = useState(userData);

  // Número de caja (persiste en localStorage)
  const [cajaNumero, setCajaNumero] = useState(
    localStorage.getItem("cajaNumero") || ""
  );

  // Búsqueda de cliente
  const [searchCI, setSearchCI] = useState("");
  const [cliente, setCliente] = useState(null);
  const [searchError, setSearchError] = useState("");

  // Compra de tarjeta
  const [mostrarFormularioTarjeta, setMostrarFormularioTarjeta] = useState(false);
  const [tipoTarjeta, setTipoTarjeta] = useState("");
  const [mensajeTarjeta, setMensajeTarjeta] = useState("");

  // Crear orden
  const [mostrarFormularioOrden, setMostrarFormularioOrden] = useState(false);
  const [montoCompra, setMontoCompra] = useState("");
  const [plan, setPlan] = useState(null);           // resultado del cálculo
  const [mensajeOrden, setMensajeOrden] = useState("");
  const [cargandoOrden, setCargandoOrden] = useState(false);

  // Información del equipo (informativo)
  const equipo = navigator.userAgent.includes("Windows") ? "Windows" : "Linux/Mac";
  const navegador = navigator.userAgent.split(" ").pop().split("/")[0];

  // --- Handlers ---

  const handleCajaChange = (e) => {
    const valor = e.target.value;
    setCajaNumero(valor);
    localStorage.setItem("cajaNumero", valor);
  };

  const handleBuscarCliente = async () => {
    const token = localStorage.getItem("authToken");
    setSearchError("");
    setCliente(null);
    setMostrarFormularioTarjeta(false);
    setMostrarFormularioOrden(false);
    setPlan(null);

    if (!searchCI.trim()) {
      setSearchError("Ingresa una cédula");
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE}/caja/buscar-cliente?ci=${encodeURIComponent(searchCI.trim())}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setSearchError(data.error || "Cliente no encontrado");
      } else {
        setCliente(data.cliente);
      }
    } catch {
      setSearchError("Error de conexión");
    }
  };

  // Alternar formulario de tarjeta (solo si hay cliente)
  const toggleFormularioTarjeta = () => {
    if (!cliente) {
      setMensajeTarjeta("Primero busca un cliente.");
      setTimeout(() => setMensajeTarjeta(""), 2500);
      return;
    }
    setMostrarFormularioTarjeta(!mostrarFormularioTarjeta);
    setMensajeTarjeta("");
  };

  const handleComprarTarjeta = () => {
    if (!tipoTarjeta.trim()) {
      setMensajeTarjeta("Selecciona un tipo de tarjeta");
      return;
    }
    // Simulación (futuro endpoint)
    setMensajeTarjeta(`Tarjeta "${tipoTarjeta}" registrada para ${cliente.nombre} (pendiente de implementación).`);
    setTimeout(() => {
      setMostrarFormularioTarjeta(false);
      setTipoTarjeta("");
      setMensajeTarjeta("");
    }, 3000);
  };

  // Mostrar/ocultar formulario de orden
  const toggleFormularioOrden = () => {
    if (!cliente) {
      setMensajeOrden("Primero busca un cliente.");
      setTimeout(() => setMensajeOrden(""), 2500);
      return;
    }
    setMostrarFormularioOrden(!mostrarFormularioOrden);
    setMontoCompra("");
    setPlan(null);
    setMensajeOrden("");
  };

  // Calcular plan (sin guardar)
  const calcularPlan = async () => {
    if (!montoCompra || isNaN(montoCompra) || parseFloat(montoCompra) <= 0) {
      setMensajeOrden("Ingresa un monto de compra válido.");
      return;
    }
    setCargandoOrden(true);
    setMensajeOrden("");
    const token = localStorage.getItem("authToken");
    try {
      const res = await fetch(`${API_BASE}/caja/calcular-plan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          monto_compra: parseFloat(montoCompra),
          ci_cliente: cliente.ci,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensajeOrden(data.error || "Error al calcular el plan.");
        setPlan(null);
      } else {
        setPlan(data);
        setMensajeOrden("");
      }
    } catch {
      setMensajeOrden("Error de conexión al calcular el plan.");
      setPlan(null);
    } finally {
      setCargandoOrden(false);
    }
  };

  // Confirmar orden (guardar en BD)
  const confirmarOrden = async () => {
    setCargandoOrden(true);
    setMensajeOrden("");
    const token = localStorage.getItem("authToken");
    try {
      const res = await fetch(`${API_BASE}/caja/crear-orden`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          monto_compra: parseFloat(montoCompra),
          ci_cliente: cliente.ci,
          caja: cajaNumero || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensajeOrden(data.error || "Error al crear la orden.");
      } else {
        setMensajeOrden("✅ Orden creada exitosamente.");
        setPlan(null);
        setMontoCompra("");
        setMostrarFormularioOrden(false);
      }
    } catch {
      setMensajeOrden("Error de conexión al crear la orden.");
    } finally {
      setCargandoOrden(false);
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem("authToken");
    try {
      await fetch(`${API_BASE}/logout`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (e) {
      // Incluso si falla, limpiamos
    } finally {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      window.location.href = LOGIN_URL;
    }
  };

  // --- Estilos ---
  const colors = {
    white: "#ffffff",
    black: "#000000",
    grayLight: "#e9ecef",
    grayMedium: "#6c757d",
  };

  const styles = {
    outer: {
      minHeight: "100vh",
      backgroundColor: colors.grayLight,
      fontFamily: "sans-serif",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "1rem 2rem",
      backgroundColor: colors.white,
      borderBottom: `1px solid ${colors.black}`,
    },
    brand: {
      fontSize: "1.8rem",
      fontWeight: 300,
      color: colors.black,
      letterSpacing: "2px",
      margin: 0,
    },
    logoutBtn: {
      border: `1px solid ${colors.black}`,
      backgroundColor: colors.white,
      color: colors.black,
      padding: "0.3rem 0.8rem",
      fontSize: "0.7rem",
      fontWeight: 600,
      cursor: "pointer",
      textTransform: "uppercase",
      letterSpacing: "1px",
      whiteSpace: "nowrap",
    },
    content: {
      maxWidth: "800px",
      marginLeft: "0",
      marginRight: "auto",
      padding: "0 1rem",
      marginTop: "2rem",
      marginBottom: "2rem",
    },
    card: {
      backgroundColor: colors.white,
      border: `1px solid ${colors.black}`,
      padding: "2rem",
      marginBottom: "2rem",
      width: "100%",
      boxSizing: "border-box",
    },
    label: {
      fontSize: "0.9rem",
      color: colors.grayMedium,
      marginBottom: "0.25rem",
    },
    amount: {
      fontSize: "1.4rem",
      fontWeight: 300,
      color: colors.black,
      lineHeight: 1.2,
    },
    inputGroup: {
      display: "flex",
      gap: "0.5rem",
      alignItems: "center",
      marginBottom: "1rem",
      flexWrap: "wrap",
    },
    input: {
      flex: 1,
      minWidth: "200px",
      padding: "0.5rem",
      border: `1px solid ${colors.grayMedium}`,
      backgroundColor: colors.white,
      color: colors.black,
      fontSize: "0.95rem",
      boxSizing: "border-box",
    },
    select: {
      flex: 1,
      minWidth: "200px",
      padding: "0.5rem",
      border: `1px solid ${colors.grayMedium}`,
      backgroundColor: colors.white,
      color: colors.black,
      fontSize: "0.95rem",
      boxSizing: "border-box",
      outline: "none",
    },
    button: {
      padding: "0.5rem 1rem",
      backgroundColor: colors.black,
      color: colors.white,
      border: "none",
      cursor: "pointer",
      fontWeight: 600,
      fontSize: "0.85rem",
      textTransform: "uppercase",
      letterSpacing: "1px",
    },
    buttonSecondary: {
      padding: "0.5rem 1rem",
      backgroundColor: colors.white,
      color: colors.black,
      border: `1px solid ${colors.black}`,
      cursor: "pointer",
      fontWeight: 600,
      fontSize: "0.85rem",
      textTransform: "uppercase",
      letterSpacing: "1px",
    },
    disabledBtn: {
      opacity: 0.4,
      cursor: "not-allowed",
    },
    errorText: {
      color: colors.black,
      fontSize: "0.85rem",
      marginBottom: "1rem",
    },
    successText: {
      color: colors.black,
      fontSize: "0.85rem",
      marginBottom: "1rem",
    },
    planDetails: {
      marginTop: "1rem",
      padding: "1rem",
      border: `1px solid ${colors.black}`,
      backgroundColor: colors.grayLight,
    },
  };

  return (
    <div style={styles.outer}>
      <div style={styles.header}>
        <h1 style={styles.brand}>CREDITOX – CAJA</h1>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Cerrar sesión
        </button>
      </div>

      <div style={styles.content}>
        {/* Número de Caja */}
        <div style={styles.card}>
          <div style={styles.label}>Número de Caja</div>
          <div style={styles.inputGroup}>
            <input
              type="text"
              style={styles.input}
              placeholder="Ej: Caja 1"
              value={cajaNumero}
              onChange={handleCajaChange}
            />
          </div>
          <div style={{ fontSize: "0.75rem", color: colors.grayMedium }}>
            Este valor identificará las operaciones realizadas en esta estación.
          </div>
        </div>

        {/* Buscar cliente */}
        <div style={styles.card}>
          <div style={styles.label}>Buscar cliente por cédula</div>
          <div style={styles.inputGroup}>
            <input
              type="text"
              style={styles.input}
              placeholder="Cédula (CI)"
              value={searchCI}
              onChange={(e) => setSearchCI(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleBuscarCliente()}
            />
            <button style={styles.button} onClick={handleBuscarCliente}>
              Buscar
            </button>
          </div>
          {searchError && <div style={styles.errorText}>{searchError}</div>}

          {cliente && (
            <div style={{ marginTop: "1.5rem" }}>
              <div style={styles.label}>Datos del cliente</div>
              <div style={{ fontSize: "1rem", color: colors.black }}>
                <strong>{cliente.nombre} {cliente.apellido}</strong><br />
                <span style={{ color: colors.grayMedium }}>{cliente.correo}</span><br />
                Crédito máximo: ${Number(cliente.credito_maximo).toFixed(2)}<br />
                Deuda total: ${Number(cliente.deuda_total).toFixed(2)}<br />
                Crédito disponible: ${Number(cliente.credito_disponible).toFixed(2)}
              </div>
            </div>
          )}

          {/* Botones de acción siempre visibles */}
          <div style={{ marginTop: "1.5rem" }}>
            <button
              style={{
                ...styles.button,
                width: "100%",
                marginBottom: "0.5rem",
                ...(cliente ? {} : styles.disabledBtn),
              }}
              disabled={!cliente}
              onClick={toggleFormularioOrden}
            >
              Crear orden
            </button>
            <button
              style={{
                ...styles.buttonSecondary,
                width: "100%",
                padding: "0.6rem",
                fontSize: "0.9rem",
              }}
              onClick={toggleFormularioTarjeta}
            >
              Comprar tarjeta
            </button>
          </div>

          {/* Mensaje si se pulsa "Comprar tarjeta" sin cliente */}
          {mensajeTarjeta && !mostrarFormularioTarjeta && (
            <div style={styles.errorText}>{mensajeTarjeta}</div>
          )}

          {/* Formulario Comprar Tarjeta */}
          {mostrarFormularioTarjeta && cliente && (
            <div style={styles.planDetails}>
              <div style={{ ...styles.label, marginBottom: "1rem" }}>
                Registrar compra de tarjeta
              </div>
              <div style={styles.inputGroup}>
                <select
                  style={styles.select}
                  value={tipoTarjeta}
                  onChange={(e) => setTipoTarjeta(e.target.value)}
                >
                  <option value="">Seleccionar tipo...</option>
                  <option value="credito">Crédito</option>
                  <option value="debito">Débito</option>
                  <option value="prepago">Prepago</option>
                </select>
                <button style={styles.button} onClick={handleComprarTarjeta}>
                  Registrar
                </button>
              </div>
              {mensajeTarjeta && (
                <div style={styles.successText}>{mensajeTarjeta}</div>
              )}
            </div>
          )}

          {/* Formulario Crear Orden */}
          {mostrarFormularioOrden && cliente && (
            <div style={styles.planDetails}>
              <div style={{ ...styles.label, marginBottom: "1rem" }}>
                Nueva orden para {cliente.nombre}
              </div>
              <div style={styles.inputGroup}>
                <input
                  type="number"
                  style={styles.input}
                  placeholder="Monto de compra"
                  value={montoCompra}
                  onChange={(e) => setMontoCompra(e.target.value)}
                />
                <button
                  style={styles.button}
                  onClick={calcularPlan}
                  disabled={cargandoOrden}
                >
                  {cargandoOrden ? "Calculando..." : "Calcular plan"}
                </button>
              </div>
              {mensajeOrden && (
                <div
                  style={
                    mensajeOrden.startsWith("✅")
                      ? styles.successText
                      : styles.errorText
                  }
                >
                  {mensajeOrden}
                </div>
              )}

              {/* Vista previa del plan */}
              {plan && (
                <div style={{ marginTop: "1rem" }}>
                  <div style={{ fontWeight: 600, marginBottom: "0.5rem" }}>
                    Vista previa de la orden
                  </div>
                  <div style={{ fontSize: "0.9rem", lineHeight: 1.6 }}>
                    <strong>Inicial:</strong> ${plan.inicial.toFixed(2)} ({plan.porcentaje_inicial}%)
                    <br />
                    <strong>Financiado:</strong> ${plan.monto_financiado.toFixed(2)}{" "}
                    en 3 cuotas
                  </div>
                  <ul style={{ marginTop: "0.5rem", paddingLeft: "1.2rem" }}>
                    {plan.cuotas.map((c) => (
                      <li key={c.numero} style={{ fontSize: "0.9rem" }}>
                        Cuota {c.numero}: ${c.monto.toFixed(2)} – Vence:{" "}
                        {new Date(c.fecha_vencimiento + "T12:00:00").toLocaleDateString("es-ES")}
                      </li>
                    ))}
                  </ul>
                  <div style={styles.inputGroup}>
                    <button
                      style={styles.button}
                      onClick={confirmarOrden}
                      disabled={cargandoOrden}
                    >
                      {cargandoOrden ? "Procesando..." : "Aceptar"}
                    </button>
                    <button
                      style={styles.buttonSecondary}
                      onClick={() => {
                        setPlan(null);
                        setMontoCompra("");
                        setMensajeOrden("");
                        setMostrarFormularioOrden(false);
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Información de sesión */}
        <div style={styles.card}>
          <div style={styles.label}>Sesión</div>
          <div style={styles.amount}>{usuario?.correo || "caja"}</div>
          <div style={{ marginTop: "1rem", fontSize: "0.8rem", color: colors.grayMedium }}>
            Equipo: {equipo} / {navegador}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardCaja;