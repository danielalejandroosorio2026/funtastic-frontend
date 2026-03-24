// src/hooks/useToast.js
import { useState, useCallback } from "react";

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const success = (msg) => addToast(msg, "success");
  const error   = (msg) => addToast(msg, "error");
  const info    = (msg) => addToast(msg, "info");

  return { toasts, success, error, info };
}

// src/utils/fecha.js
export function hoy() {
  return new Date().toISOString().split("T")[0];
}

export function formatPeso(n) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency", currency: "ARS", maximumFractionDigits: 0,
  }).format(n);
}

export function formatFecha(str) {
  if (!str) return "";
  const [y, m, d] = str.split("-");
  return `${d}/${m}/${y}`;
}
