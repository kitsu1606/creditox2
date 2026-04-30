import { useEffect, useState } from "react";

const API_BASE = "http://192.168.1.141:8001/api";
const LOGIN_URL = "/login";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      window.location.href = LOGIN_URL;
      return;
    }

    fetch(`${API_BASE}/dashboard`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Error al cargar el dashboard");
        return res.json();
      })
      .then((data) => {
        setDashboardData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError("No se pudo cargar la información financiera");
        setLoading(false);
      });
  }, []);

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
      // incluso si falla, limpiamos local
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
      margin: "2rem auto",
      padding: "0 1rem",
    },
    card: {
      backgroundColor: colors.white,
      border: `1px solid ${colors.black}`,
      padding: "2rem",
      marginBottom: "2rem",
    },
    label: {
      fontSize: "0.9rem",
      color: colors.grayMedium,
      marginBottom: "0.25rem",
    },
    creditRow: {
      display: "flex",
      alignItems: "baseline",
      gap: "0.4rem",
      flexWrap: "wrap", // por si pantallas muy pequeñas
    },
    creditLabel: {
      fontSize: "0.75rem",
      fontWeight: 400,
      color: colors.grayMedium,
      textTransform: "lowercase",
    },
    creditMaxAmount: {
      fontSize: "0.9rem",          // ~35% más pequeño que 1.4rem
      fontWeight: 300,
      color: colors.grayMedium,
    },
    creditSlash: {
      fontSize: "1.4rem",
      fontWeight: 300,
      color: colors.grayMedium,
      margin: "0 0.2rem",
    },
    creditDisponibleAmount: {
      fontSize: "1.4rem",
      fontWeight: 300,
      color: colors.black,
    },
    amountLarge: {
      fontSize: "2rem",
      fontWeight: 300,
      color: colors.black,
      lineHeight: 1.2,
    },
    calendarTitle: {
      fontSize: "1.2rem",
      fontWeight: 400,
      color: colors.black,
      marginBottom: "1.5rem",
    },
    paymentItem: {
      display: "flex",
      justifyContent: "space-between",
      padding: "0.75rem 0",
      borderBottom: `1px solid ${colors.grayLight}`,
      fontSize: "0.95rem",
    },
    date: {
      color: colors.black,
      fontWeight: 500,
    },
    monto: {
      color: colors.grayMedium,
      fontWeight: 600,
    },
  };

  if (loading) {
    return (
      <div style={styles.outer}>
        <div style={{ textAlign: "center", paddingTop: "5rem", color: colors.grayMedium }}>
          Cargando...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.outer}>
        <div style={{ textAlign: "center", paddingTop: "5rem", color: colors.black }}>{error}</div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    const options = { day: "2-digit", month: "short", year: "numeric" };
    return new Date(dateString + "T12:00:00").toLocaleDateString("es-ES", options);
  };

  return (
    <div style={styles.outer}>
      {/* Cabecera */}
      <div style={styles.header}>
        <h1 style={styles.brand}>CREDITOX</h1>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Cerrar sesión
        </button>
      </div>

      <div style={styles.content}>
        {/* Módulo de créditos con etiquetas */}
        <div style={styles.card}>
          <div style={styles.label}>Crédito</div>
          <div style={styles.creditRow}>
            <span style={styles.creditLabel}>Máx.</span>
            <span style={styles.creditMaxAmount}>
              ${dashboardData.credito_maximo.toFixed(2)}
            </span>
            <span style={styles.creditSlash}>/</span>
            <span style={styles.creditLabel}>Disponible</span>
            <span style={styles.creditDisponibleAmount}>
              ${dashboardData.credito_disponible.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Deuda total */}
        <div style={styles.card}>
          <div style={styles.label}>Deuda total acumulada</div>
          <div style={styles.amountLarge}>
            ${dashboardData.deuda_total.toFixed(2)}
          </div>
        </div>

        {/* Próximos pagos */}
        <div style={styles.card}>
          <div style={styles.calendarTitle}>Próximos pagos</div>
          {dashboardData.proximos_pagos.length === 0 ? (
            <div style={{ color: colors.grayMedium, fontSize: "0.9rem" }}>
              No tienes pagos pendientes para los próximos días.
            </div>
          ) : (
            dashboardData.proximos_pagos.map((pago) => (
              <div key={pago.id} style={styles.paymentItem}>
                <span style={styles.date}>{formatDate(pago.fecha_limite)}</span>
                <span style={styles.monto}>${parseFloat(pago.monto).toFixed(2)}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;