import { useState } from "react";

const API_URL = "http://192.168.1.141:8001/api/login";

const Login = () => {
  const [form, setForm] = useState({ correo: "", contrasena: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.correo.trim()) {
      newErrors.correo = "El correo es obligatorio";
    } else if (!/\S+@\S+\.\S+/.test(form.correo)) {
      newErrors.correo = "Formato de correo inválido";
    }
    if (!form.contrasena.trim()) {
      newErrors.contrasena = "La contraseña es obligatoria";
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setIsLoading(true);

    // Timeout para evitar esperas infinitas
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 422) {
          setErrors(data.errors || {});
        } else {
          setServerError(data.message || "Credenciales incorrectas");
        }
        return;
      }

      // Guardar token y datos del usuario
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirigir según el rol (tipo_cuenta)
      const role = data.role_id;
      if (role === 3) {
        window.location.href = "/dashboard-caja";
      } else if (role === 4) {
        window.location.href = "/dashboard";
      } else {
        window.location.href = "/login";
      }
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === "AbortError") {
        setServerError("Tiempo de conexión agotado. Verifica tu red.");
      } else {
        setServerError("No se pudo conectar con el servidor");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const colors = {
    white: "#ffffff",
    black: "#000000",
    grayLight: "#e9ecef",
    grayMedium: "#6c757d",
  };

  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.grayLight,
      padding: "1rem",
    },
    card: {
      width: "100%",
      maxWidth: "400px",
      backgroundColor: colors.white,
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      padding: "2rem",
      border: `1px solid ${colors.black}`,
    },
    title: {
      fontSize: "2.5rem",
      fontWeight: 300,
      textAlign: "center",
      color: colors.black,
      marginBottom: "0.5rem",
      letterSpacing: "2px",
    },
    subtitle: {
      textAlign: "center",
      color: colors.grayMedium,
      fontSize: "0.9rem",
      marginBottom: "1.5rem",
    },
    label: {
      display: "block",
      fontSize: "0.85rem",
      fontWeight: 500,
      color: colors.black,
      marginBottom: "0.25rem",
    },
    input: {
      width: "100%",
      padding: "0.6rem 0.8rem",
      fontSize: "0.95rem",
      border: `1px solid ${colors.grayMedium}`,
      backgroundColor: colors.white,
      color: colors.black,
      boxSizing: "border-box",
      outline: "none",
    },
    button: {
      width: "100%",
      padding: "0.7rem",
      fontSize: "0.9rem",
      fontWeight: 600,
      backgroundColor: colors.black,
      color: colors.white,
      border: "none",
      cursor: "pointer",
      letterSpacing: "1px",
    },
    buttonDisabled: {
      backgroundColor: colors.grayMedium,
      cursor: "not-allowed",
    },
    errorText: {
      color: colors.black,
      fontSize: "0.8rem",
      marginTop: "0.25rem",
    },
    alertBox: {
      backgroundColor: colors.grayLight,
      border: `1px solid ${colors.black}`,
      padding: "0.75rem 1rem",
      color: colors.black,
      fontSize: "0.85rem",
      marginBottom: "1.5rem",
    },
    link: {
      color: colors.black,
      fontWeight: 500,
      textDecoration: "underline",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>CREDITOX</h1>
        <p style={styles.subtitle}>Inicia sesión en tu cuenta</p>

        {serverError && <div style={styles.alertBox}>{serverError}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1.2rem" }}>
            <label style={styles.label}>Correo electrónico</label>
            <input
              type="email"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              style={{
                ...styles.input,
                borderColor: errors.correo ? colors.black : colors.grayMedium,
              }}
              placeholder="ejemplo@correo.com"
            />
            {errors.correo && <div style={styles.errorText}>{errors.correo}</div>}
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label style={styles.label}>Contraseña</label>
            <input
              type="password"
              value={form.contrasena}
              onChange={(e) => setForm({ ...form, contrasena: e.target.value })}
              style={{
                ...styles.input,
                borderColor: errors.contrasena ? colors.black : colors.grayMedium,
              }}
              placeholder="••••••••"
            />
            {errors.contrasena && <div style={styles.errorText}>{errors.contrasena}</div>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              ...styles.button,
              ...(isLoading ? styles.buttonDisabled : {}),
            }}
          >
            {isLoading ? "INGRESANDO..." : "ENTRAR"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;