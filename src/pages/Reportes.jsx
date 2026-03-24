// src/pages/Reportes.jsx
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { formatFecha, formatPeso } from "../hooks/useToast";
import { Card, SectionTitle, KpiCard, Grid, Spinner } from "../components/UI";

export default function Reportes() {
  const [data, setData]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.reportes().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  if (data.length === 0) return (
    <Card><p style={{ textAlign:"center", color:"#aaa", padding:40 }}>No hay datos históricos aún.</p></Card>
  );

  const totalGeneral   = data.reduce((s,d) => s + parseFloat(d.total),         0);
  const totalEfectivo  = data.reduce((s,d) => s + parseFloat(d.efectivo),       0);
  const totalTransf    = data.reduce((s,d) => s + parseFloat(d.transferencia),  0);
  const totalTickets   = data.reduce((s,d) => s + parseInt(d.tickets),          0);
  const ticketProm     = totalTickets > 0 ? totalGeneral / totalTickets : 0;

  function exportCSV() {
    const headers = ["fecha","tickets","efectivo","transferencia","total","ticket_promedio"];
    const rows = data.map(d => headers.map(h => d[h]).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type:"text/csv" }));
    a.download = "funtastic_reportes.csv"; a.click();
  }

  // Mini bar chart with divs
  const maxTotal = Math.max(...data.map(d => parseFloat(d.total)));

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <SectionTitle>📈 Reportes Históricos</SectionTitle>

      <Grid cols={4} style={{ gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))" }}>
        <KpiCard label="Total Histórico"  value={formatPeso(totalGeneral)}  color="#7c3aed" icon="💰" />
        <KpiCard label="Total Efectivo"   value={formatPeso(totalEfectivo)} color="#10b981" icon="💵" />
        <KpiCard label="Transferencias"   value={formatPeso(totalTransf)}   color="#3b82f6" icon="📲" />
        <KpiCard label="Ticket Promedio"  value={formatPeso(ticketProm)}    color="#f59e0b" icon="🧾" />
      </Grid>

      {/* Mini gráfico de barras */}
      <Card>
        <SectionTitle>📊 Facturación por Día</SectionTitle>
        <div style={{ overflowX:"auto" }}>
          <div style={{ display:"flex", gap:6, alignItems:"flex-end", minWidth: data.length * 48, padding:"8px 0" }}>
            {[...data].reverse().slice(-30).map(d => {
              const pct = maxTotal > 0 ? (parseFloat(d.total) / maxTotal) * 140 : 0;
              return (
                <div key={d.fecha} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4, flex:1 }}>
                  <div style={{ fontSize:"0.7rem", color:"#4f46e5", fontWeight:700, whiteSpace:"nowrap" }}>
                    {formatPeso(d.total).replace("ARS","$")}
                  </div>
                  <div style={{
                    width:"100%", minWidth:32, height: Math.max(pct, 4),
                    background:"linear-gradient(180deg,#7c3aed,#4f46e5)",
                    borderRadius:"4px 4px 0 0",
                    transition:"height 0.3s",
                  }} title={formatFecha(d.fecha) + ": " + formatPeso(d.total)} />
                  <div style={{ fontSize:"0.65rem", color:"#888", transform:"rotate(-45deg)", transformOrigin:"top left", whiteSpace:"nowrap", marginTop:4 }}>
                    {formatFecha(d.fecha)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <Card>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16, flexWrap:"wrap", gap:8 }}>
          <SectionTitle>📋 Detalle por Fecha</SectionTitle>
          <button onClick={exportCSV} style={{
            background:"#4f46e5", color:"white", border:"none",
            borderRadius:8, padding:"7px 16px", cursor:"pointer",
            fontFamily:"inherit", fontWeight:700, fontSize:"0.88rem",
          }}>⬇️ Exportar CSV</button>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.9rem" }}>
            <thead>
              <tr style={{ background:"#f8f4ff" }}>
                {["Fecha","# Tickets","Efectivo","Transferencia","Total","Ticket Prom."].map(h=>(
                  <th key={h} style={{ padding:"9px 12px", textAlign:"left", fontWeight:700, color:"#4c1d95", borderBottom:"2px solid #e5e7eb" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((d,i) => (
                <tr key={d.fecha} style={{ background: i%2===0?"white":"#fafafa" }}>
                  <td style={{ padding:"9px 12px", fontWeight:600 }}>{formatFecha(d.fecha)}</td>
                  <td style={{ padding:"9px 12px", textAlign:"center" }}>{d.tickets}</td>
                  <td style={{ padding:"9px 12px", color:"#10b981" }}>{formatPeso(d.efectivo)}</td>
                  <td style={{ padding:"9px 12px", color:"#3b82f6" }}>{formatPeso(d.transferencia)}</td>
                  <td style={{ padding:"9px 12px", fontWeight:700, color:"#4f46e5" }}>{formatPeso(d.total)}</td>
                  <td style={{ padding:"9px 12px", color:"#888" }}>{formatPeso(d.ticket_promedio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
