import React from "react";
import { createRoot } from "react-dom/client";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import DashboardCaja from "./components/DashboardCaja";

const App = () => {
  const path = window.location.pathname;

  // Rutas protegidas: dashboard de cliente y de caja
  if (path === "/dashboard" || path === "/dashboard-caja") {
    const token = localStorage.getItem("authToken");
    if (!token) {
      // Si no hay token, redirigimos al login
      window.location.href = "/login";
      return null;
    }
    return path === "/dashboard" ? <Dashboard /> : <DashboardCaja />;
  }

  // Por defecto, mostramos el Login (también para /login o cualquier otra ruta)
  return <Login />;
};

const container = document.getElementById("app");
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}