// src/pages/Caja.jsx
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { hoy, formatPeso, formatFecha } from "../hooks/useToast";
import { Card, SectionTitle, KpiCard, Grid, Spinner } from "../components/UI";

export default function Caja() {
  const [resumen, setResumen]   = useState(null);
  const [tickets, setTickets]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const fecha = hoy();

  useEffect(() => {
    Promise.all([
      api.resumenDia(fecha),
      api.getTickets(fecha),
    ]).then(([r, t]) => { setResumen(r); setTickets(t); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function exportCSV() {
    const headers = ["ticket_id","fecha","mesa","ocupacion","medio_pago","subtotal","descuento","total"];
    const rows = tickets.map(t => headers.map(h => t[h]).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `funtastic_caja_${fecha}.csv`;
    a.click();
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <SectionTitle>💰 Caja del Día — {formatFecha(fecha)}</SectionTitle>

      {resumen ? (
        <Grid cols={4} style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))" }}>
          <KpiCard label="Efectivo"        value={formatPeso(resumen.efectivo)}      color="#10b981" icon="💵" />
          <KpiCard label="Transferencias"  value={formatPeso(resumen.transferencia)} color="#3b82f6" icon="📲" />
          <KpiCard label="Total Facturado" value={formatPeso(resumen.total)}         color="#7c3aed" icon="🧾" />
          <KpiCard label="Efectivo en Caja" value={formatPeso(resumen.caja_real)}   color="#f59e0b" icon="🏦" />
        </Grid>
      ) : (
        <Card><p style={{ color: "#888", textAlign: "center" }}>Caja no abierta hoy.</p></Card>
      )}

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
          <SectionTitle>🧾 Tickets del Día</SectionTitle>
          {tickets.length > 0 && (
            <button onClick={exportCSV} style={{
              background: "#4f46e5", color: "white", border: "none",
              borderRadius: 8, padding: "7px 16px", cursor: "pointer",
              fontFamily: "inherit", fontWeight: 700, fontSize: "0.88rem",
            }}>
              ⬇️ Exportar CSV
            </button>
          )}
        </div>

        {tickets.length === 0
          ? <p style={{ color: "#aaa", textAlign: "center", padding: 20 }}>No hay tickets registrados hoy.</p>
          : <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr style={{ background: "#f8f4ff" }}>
                  {["Ticket ID","Mesa","Turno","Pago","Subtotal","Descuento","TOTAL","Hora"].map(h => (
                    <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontWeight: 700, color: "#4c1d95", borderBottom: "2px solid #e5e7eb" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tickets.map((t, i) => (
                  <tr key={t.ticket_id} style={{ background: i % 2 === 0 ? "white" : "#fafafa" }}>
                    <td style={{ padding: "9px 12px", fontFamily: "monospace", fontSize: "0.8rem", color: "#555" }}>{t.ticket_id}</td>
                    <td style={{ padding: "9px 12px" }}>{t.mesa}</td>
                    <td style={{ padding: "9px 12px" }}>#{t.ocupacion}</td>
                    <td style={{ padding: "9px 12px" }}>
                      <span style={{
                        background: t.medio_pago === "Efectivo" ? "#dcfce7" : "#dbeafe",
                        color: t.medio_pago === "Efectivo" ? "#166534" : "#1e40af",
                        borderRadius: 6, padding: "2px 8px", fontSize: "0.8rem", fontWeight: 700,
                      }}>
                        {t.medio_pago === "Efectivo" ? "💵" : "📲"} {t.medio_pago}
                      </span>
                    </td>
                    <td style={{ padding: "9px 12px" }}>{formatPeso(t.subtotal)}</td>
                    <td style={{ padding: "9px 12px", color: "#10b981" }}>
                      {t.descuento > 0 ? `-${formatPeso(t.descuento)}` : "—"}
                    </td>
                    <td style={{ padding: "9px 12px", fontWeight: 700, color: "#4f46e5" }}>{formatPeso(t.total)}</td>
                    <td style={{ padding: "9px 12px", color: "#888", fontSize: "0.82rem" }}>
                      {t.timestamp ? new Date(t.timestamp).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      </Card>
    </div>
  );
}
