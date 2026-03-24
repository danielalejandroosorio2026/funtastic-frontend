// src/pages/POS.jsx
import { useState, useEffect } from "react";
import { api } from "../api/client";
import { hoy, formatPeso } from "../hooks/useToast";
import { Card, SectionTitle, Btn, Select, Input, Toast, Spinner } from "../components/UI";
import { useToast } from "../hooks/useToast";

const DESCUENTO_EFECTIVO = 10;

function ticketTxt(fecha, mesa, ocup, pedidos, medioPago, subtotal, descuento, total, ticketId) {
  const W = 42;
  const sep = (c = "─") => c.repeat(W);
  const ctr = (t) => t.padStart(Math.floor((W + t.length) / 2)).padEnd(W);
  const fila = (a, b, w = 26) => a.padEnd(w) + b.padStart(W - w);
  const lines = [
    sep("═"), ctr("★  F U N T A S T I C  ★"),
    ctr("Salón de Fiestas & Cafetería"), sep(),
    fila("Fecha:", fecha), fila("Mesa:", String(mesa)),
    fila("Turno:", `#${ocup}`), fila("Ticket ID:", ticketId.slice(-18)),
    sep(), `${"PRODUCTO".padEnd(24)}${"CANT".padStart(4)}${"P.U.".padStart(7)}${"TOTAL".padStart(7)}`, sep(),
  ];
  pedidos.forEach(p => {
    const nom = p.producto.slice(0, 23);
    lines.push(`${nom.padEnd(24)}${String(p.cantidad).padStart(4)}$${String(Math.round(p.precio_unitario)).padStart(6)}$${String(Math.round(p.subtotal)).padStart(6)}`);
  });
  lines.push(sep(), fila("SUBTOTAL:", `$${Math.round(subtotal).toLocaleString("es-AR")}`));
  if (descuento > 0) lines.push(fila(`Descuento ${DESCUENTO_EFECTIVO}%:`, `-$${Math.round(descuento).toLocaleString("es-AR")}`));
  lines.push(sep(), fila("TOTAL A PAGAR:", `$${Math.round(total).toLocaleString("es-AR")}`),
    fila("Medio de Pago:", medioPago), sep("═"),
    ctr("¡Gracias por su visita!"), ctr("🎉  ¡Volvé pronto!  🎉"), sep("═"));
  return lines.join("\n");
}

export default function POS() {
  const { toasts, success, error } = useToast();
  const [cajaAbierta, setCajaAbierta]   = useState(null);
  const [saldoIni, setSaldoIni]         = useState("");
  const [mesa, setMesa]                 = useState("1");
  const [ocupacion, setOcupacion]       = useState(1);
  const [productos, setProductos]       = useState([]);
  const [pedidos, setPedidos]           = useState([]);
  const [prodSel, setProdSel]           = useState(0);
  const [cantidad, setCantidad]         = useState(1);
  const [medioPago, setMedioPago]       = useState("Efectivo");
  const [ultimoTicket, setUltimoTicket] = useState(null);
  const [loading, setLoading]           = useState(false);
  const fecha = hoy();

  useEffect(() => {
    api.estadoCaja(fecha).then(setCajaAbierta).catch(() => setCajaAbierta(null));
    api.getProductos().then(ps => { setProductos(ps); }).catch(() => {});
  }, []);

  useEffect(() => {
    api.getPedidos(fecha, mesa, ocupacion).then(setPedidos).catch(() => setPedidos([]));
  }, [mesa, ocupacion]);

  const subtotal  = pedidos.reduce((s, p) => s + parseFloat(p.subtotal), 0);
  const descuento = medioPago === "Efectivo" ? subtotal * DESCUENTO_EFECTIVO / 100 : 0;
  const total     = subtotal - descuento;

  async function handleAbrirCaja() {
    if (!saldoIni && saldoIni !== 0) return error("Ingresá el saldo inicial.");
    try {
      const res = await api.abrirCaja({ fecha, saldo_inicial: parseFloat(saldoIni) || 0 });
      setCajaAbierta(res); success("✅ Caja abierta.");
    } catch (e) { error(e.message); }
  }

  async function handleAgregar() {
    if (!productos[prodSel]) return;
    const p = productos[prodSel];
    try {
      await api.agregarPedido({ fecha, mesa, ocupacion, producto: p.nombre, cantidad, precio_unitario: p.precio });
      const updated = await api.getPedidos(fecha, mesa, ocupacion);
      setPedidos(updated); setCantidad(1);
    } catch (e) { error(e.message); }
  }

  async function handleEliminar(id) {
    await api.eliminarPedido(id);
    setPedidos(prev => prev.filter(p => p.id !== id));
  }

  async function handleCerrar() {
    if (pedidos.length === 0) return error("No hay productos en la mesa.");
    setLoading(true);
    try {
      const res = await api.cerrarMesa({ fecha, mesa, ocupacion, medio_pago: medioPago });
      const txt = ticketTxt(fecha, mesa, ocupacion, pedidos, medioPago, subtotal, descuento, total, res.ticket_id);
      setUltimoTicket({ ...res, texto: txt });
      setPedidos([]);
      setOcupacion(o => o + 1);
      success(`✅ Ticket ${res.ticket_id} guardado.`);
    } catch (e) { error(e.message); }
    setLoading(false);
  }

  if (!cajaAbierta) return (
    <Card style={{ maxWidth: 420, margin: "60px auto" }}>
      <SectionTitle>💰 Apertura de Caja</SectionTitle>
      <p style={{ color: "#666", marginTop: 0 }}>
        Ingresá el efectivo disponible para cambio al iniciar el día.
      </p>
      <Input label="Saldo inicial ($)" type="number" min="0" step="500"
        value={saldoIni} onChange={e => setSaldoIni(e.target.value)} style={{ marginBottom: 16 }} />
      <Btn onClick={handleAbrirCaja} full>✅ Abrir Caja y Comenzar</Btn>
      <Toast toasts={toasts} />
    </Card>
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}
         className="pos-grid">
      {/* Columna izquierda */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Card>
          <SectionTitle>🪑 Mesa y Turno</SectionTitle>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Select label="Mesa" value={mesa} onChange={e => setMesa(e.target.value)} style={{ flex: 1 }}>
              {Array.from({ length: 20 }, (_, i) => (
                <option key={i+1} value={String(i+1)}>Mesa {i+1}</option>
              ))}
            </Select>
            <Input label="Turno #" type="number" min="1" max="99" value={ocupacion}
              onChange={e => setOcupacion(parseInt(e.target.value) || 1)} style={{ flex: 1 }} />
            <div style={{ display: "flex", alignItems: "flex-end" }}>
              <Btn variant="secondary" onClick={() => { setOcupacion(o => o + 1); setUltimoTicket(null); }}>
                🔄 Nueva Mesa
              </Btn>
            </div>
          </div>
        </Card>

        <Card>
          <SectionTitle>➕ Agregar Producto</SectionTitle>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Select label="Producto" value={prodSel} onChange={e => setProdSel(parseInt(e.target.value))}
              style={{ flex: 2 }}>
              {productos.map((p, i) => (
                <option key={p.id} value={i}>{p.categoria} — {p.nombre}  ({formatPeso(p.precio)})</option>
              ))}
            </Select>
            <Input label="Cant." type="number" min="1" max="99" value={cantidad}
              onChange={e => setCantidad(parseInt(e.target.value) || 1)} style={{ flex: 0.5 }} />
            <div style={{ display: "flex", alignItems: "flex-end" }}>
              <Btn onClick={handleAgregar}>➕ Agregar</Btn>
            </div>
          </div>
        </Card>

        <Card>
          <SectionTitle>🧾 Comanda — Mesa {mesa} · Turno #{ocupacion}</SectionTitle>
          {pedidos.length === 0
            ? <p style={{ color: "#aaa", textAlign: "center", padding: 20 }}>Mesa vacía</p>
            : <>
              {pedidos.map(p => (
                <div key={p.id} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "8px 0", borderBottom: "1px solid #f3f4f6",
                }}>
                  <span style={{ flex: 3, fontWeight: 600 }}>{p.producto}</span>
                  <span style={{ color: "#888" }}>x{p.cantidad}</span>
                  <span style={{ flex: 1, textAlign: "right", color: "#4f46e5", fontWeight: 700 }}>
                    {formatPeso(p.subtotal)}
                  </span>
                  <button onClick={() => handleEliminar(p.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.1rem" }}>
                    🗑️
                  </button>
                </div>
              ))}
              <div style={{ marginTop: 16, padding: "12px 0 0", borderTop: "2px solid #e5e7eb" }}>
                <div style={{ display: "flex", gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
                  {["Efectivo", "Transferencia"].map(mp => (
                    <label key={mp} style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontWeight: 600 }}>
                      <input type="radio" value={mp} checked={medioPago === mp}
                        onChange={() => setMedioPago(mp)} />
                      {mp === "Efectivo" ? "💵" : "📲"} {mp}
                    </label>
                  ))}
                </div>
                <div style={{ fontSize: "0.9rem", color: "#666", marginBottom: 4 }}>
                  Subtotal: {formatPeso(subtotal)}
                </div>
                {descuento > 0 && (
                  <div style={{ fontSize: "0.9rem", color: "#10b981", marginBottom: 4 }}>
                    Descuento 10%: -{formatPeso(descuento)}
                  </div>
                )}
                <div style={{ fontSize: "1.4rem", fontFamily: "'Fredoka One',cursive", color: "#1e1b4b", marginBottom: 14 }}>
                  Total: {formatPeso(total)}
                </div>
                <Btn onClick={handleCerrar} variant="success" full disabled={loading}>
                  {loading ? "Procesando..." : "✅ COBRAR Y CERRAR MESA"}
                </Btn>
              </div>
            </>
          }
        </Card>
      </div>

      {/* Columna derecha: ticket */}
      <div>
        {ultimoTicket && (
          <Card>
            <SectionTitle>🖨️ Último Ticket</SectionTitle>
            <div style={{
              background: "#fffbf0", border: "2px dashed #d1d5db", borderRadius: 10,
              padding: 16, fontFamily: "'Courier New',monospace", fontSize: 12,
              whiteSpace: "pre", overflowX: "auto", lineHeight: 1.7,
            }}>
              {ultimoTicket.texto}
            </div>
          </Card>
        )}
        {!ultimoTicket && (
          <Card style={{ textAlign: "center", padding: 40, color: "#ccc" }}>
            <div style={{ fontSize: "3rem" }}>🖨️</div>
            <p>El ticket del último cobro aparecerá acá</p>
          </Card>
        )}
      </div>

      <Toast toasts={toasts} />
      <style>{`
        @media (max-width: 768px) {
          .pos-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
