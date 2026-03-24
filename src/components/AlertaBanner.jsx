// src/components/AlertaBanner.jsx
import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function AlertaBanner() {
  const [alertas, setAlertas] = useState(null);

  useEffect(() => {
    api.getAlertas(7).then(setAlertas).catch(() => {});
  }, []);

  if (!alertas || alertas.total_alertas === 0) return null;

  return (
    <div style={{
      background: "#fef3c7", borderBottom: "2px solid #f59e0b",
      padding: "8px 20px", display: "flex", gap: 16, flexWrap: "wrap",
      alignItems: "center", fontSize: "0.88rem", fontWeight: 600,
    }}>
      <span>⚠️ Alertas de stock:</span>
      {alertas.stock_bajo.length > 0 && (
        <span style={{ color: "#b45309" }}>
          📉 {alertas.stock_bajo.length} insumo{alertas.stock_bajo.length > 1 ? "s" : ""} bajo mínimo
        </span>
      )}
      {alertas.por_vencer.length > 0 && (
        <span style={{ color: "#dc2626" }}>
          📅 {alertas.por_vencer.length} insumo{alertas.por_vencer.length > 1 ? "s" : ""} por vencer en 7 días
        </span>
      )}
    </div>
  );
}
