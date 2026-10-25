import { useState } from "react";

const API_BASE = "/api";
const LOGIN_URL = "/login";

const DashboardCaja = () => {
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const [usuario] = useState(userData);

  const [cajaNumero, setCajaNumero] = useState(
    localStorage.getItem("cajaNumero") || ""
  );

  const [searchCI, setSearchCI] = useState("");
  const [cliente, setCliente] = useState(null);
  const [searchError, setSearchError] = useState("");

  const [mostrarFormularioTarjeta, setMostrarFormularioTarjeta] = useState(false);
  const [tipoTarjeta, setTipoTarjeta] = useState("");
  const [mensajeTarjeta, setMensajeTarjeta] = useState("");

  const [mostrarFormularioOrden, setMostrarFormularioOrden] = useState(false);
  const [montoCompra, setMontoCompra] = useState("");
  const [plan, setPlan] = useState(null);
  const [mensajeOrden, setMensajeOrden] = useState("");
  const [cargandoOrden, setCargandoOrden] = useState(false);

  // --- Pago inicial ---
  const [mostrarPagoInicial, setMostrarPagoInicial] = useState(false);
  const [ordenPendiente, setOrdenPendiente] = useState(null);
  const [pagoRef, setPagoRef] = useState("");
  const [pagoMonto, setPagoMonto] = useState("");
  const [pagoBanco, setPagoBanco] = useState("");
  const [pagoTelefono, setPagoTelefono] = useState("");
  const [errorPago, setErrorPago] = useState("");
  const [exitoPago, setExitoPago] = useState("");
  const [cargandoPago, setCargandoPago] = useState(false);

  const equipo = navigator.userAgent.includes("Windows") ? "Windows" : "Linux/Mac";
  const navegador = navigator.userAgent.split(" ").pop().split("/")[0];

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
    setMensajeTarjeta(`Tarjeta "${tipoTarjeta}" registrada para ${cliente.nombre} (pendiente de implementación).`);
    setTimeout(() => {
      setMostrarFormularioTarjeta(false);
      setTipoTarjeta("");
      setMensajeTarjeta("");
    }, 3000);
  };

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
        setMensajeOrden("");
        setPlan(null);
        setMontoCompra("");
        setMostrarFormularioOrden(false);

        // Abrir modal de pago inicial
        setOrdenPendiente(data.orden);
        setPagoMonto(String(data.orden.monto_inicial));
        setPagoRef("");
        setPagoBanco("");
        setPagoTelefono("");
        setErrorPago("");
        setExitoPago("");
        setMostrarPagoInicial(true);
      }
    } catch {
      setMensajeOrden("Error de conexión al crear la orden.");
    } finally {
      setCargandoOrden(false);
    }
  };

  const enviarPagoInicial = async () => {
    setErrorPago("");
    setExitoPago("");

    if (!pagoRef.trim()) return setErrorPago("Ingresa la referencia bancaria");
    if (!pagoMonto || isNaN(pagoMonto) || parseFloat(pagoMonto) <= 0) {
      return setErrorPago("Monto inválido");
    }

    setCargandoPago(true);
    const token = localStorage.getItem("authToken");
    try {
      const res = await fetch(`${API_BASE}/caja/confirmar-pago-inicial`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          id_orden: ordenPendiente.id_orden,
          referencia: pagoRef.trim(),
          monto: parseFloat(pagoMonto),
          banco: pagoBanco.trim() || undefined,
          telefono: pagoTelefono.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorPago(data.error || "No se pudo confirmar el pago");
      } else {
        setExitoPago(
          `Pago inicial confirmado. Orden #${ordenPendiente.id_orden} activada.`
        );
        setTimeout(() => {
          setMostrarPagoInicial(false);
          setOrdenPendiente(null);
          setPagoRef("");
          setPagoMonto("");
          setPagoBanco("");
          setPagoTelefono("");
          setExitoPago("");
        }, 2500);
      }
    } catch {
      setErrorPago("Error de conexión");
    } finally {
      setCargandoPago(false);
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

  const colors = {
    white: "#ffffff",
    black: "#000000",
    grayLight: "#e9ecef",
    grayMedium: "#6c757d",
    green: "#198754",
    red: "#dc3545",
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
      color: colors.red,
      fontSize: "0.85rem",
      marginBottom: "1rem",
    },
    successText: {
      color: colors.green,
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

          {mensajeTarjeta && !mostrarFormularioTarjeta && (
            <div style={styles.errorText}>{mensajeTarjeta}</div>
          )}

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

          {/* --- Modal de Pago Inicial --- */}
          {mostrarPagoInicial && ordenPendiente && (
            <div style={styles.planDetails}>
              <div style={{ ...styles.label, marginBottom: "1rem", fontWeight: 600, fontSize: "1rem", color: colors.black }}>
                Confirmar pago inicial — Orden #{ordenPendiente.id_orden}
              </div>
              <div style={{ fontSize: "0.9rem", marginBottom: "1rem" }}>
                Inicial requerida: <strong>${Number(ordenPendiente.monto_inicial).toFixed(2)}</strong>
                <br />
                <span style={{ color: colors.grayMedium, fontSize: "0.8rem" }}>
                  El monto debe coincidir exactamente con la referencia bancaria.
                </span>
              </div>

              <div style={styles.inputGroup}>
                <input
                  style={styles.input}
                  placeholder="Referencia bancaria (obligatorio)"
                  value={pagoRef}
                  onChange={(e) => setPagoRef(e.target.value)}
                />
              </div>
              <div style={styles.inputGroup}>
                <input
                  type="number"
                  style={styles.input}
                  placeholder="Monto (obligatorio)"
                  value={pagoMonto}
                  onChange={(e) => setPagoMonto(e.target.value)}
                />
              </div>
              <div style={styles.inputGroup}>
                <input
                  style={styles.input}
                  placeholder="Banco (opcional)"
                  value={pagoBanco}
                  onChange={(e) => setPagoBanco(e.target.value)}
                />
                <input
                  style={styles.input}
                  placeholder="Teléfono (opcional)"
                  value={pagoTelefono}
                  onChange={(e) => setPagoTelefono(e.target.value)}
                />
              </div>

              {errorPago && <div style={styles.errorText}>{errorPago}</div>}
              {exitoPago && <div style={styles.successText}>{exitoPago}</div>}

              <div style={styles.inputGroup}>
                <button
                  style={styles.button}
                  onClick={enviarPagoInicial}
                  disabled={cargandoPago}
                >
                  {cargandoPago ? "Confirmando..." : "Confirmar pago"}
                </button>
                <button
                  style={styles.buttonSecondary}
                  onClick={() => {
                    setMostrarPagoInicial(false);
                    setOrdenPendiente(null);
                    setErrorPago("");
                    setExitoPago("");
                  }}
                  disabled={cargandoPago}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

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