// src/pages/Stock.jsx
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { formatFecha } from "../hooks/useToast";
import { Card, SectionTitle, Btn, Input, Select, Toast, Spinner, Badge } from "../components/UI";
import { useToast } from "../hooks/useToast";

const CATEGORIAS = ["Secos","Lácteos/Fríos","Bebidas Envasadas","Descartables","Otros"];
const UNIDADES   = ["kg","g","litros","ml","unidades","paquetes","cajas"];

export default function Stock() {
  const { toasts, success, error } = useToast();
  const [insumos, setInsumos]     = useState([]);
  const [alertas, setAlertas]     = useState(null);
  const [tab, setTab]             = useState("insumos");
  const [loading, setLoading]     = useState(true);
  const [diasAlerta, setDiasAlerta] = useState(7);

  // Formulario insumo
  const emptyInsumo = { nombre:"", categoria:"Secos", unidad:"kg", stock_actual:"0", stock_minimo:"0", fecha_vencimiento:"", tipo:"cafeteria" };
  const [formI, setFormI] = useState(emptyInsumo);

  // Formulario movimiento
  const [formMov, setFormMov] = useState({ insumo_id:"", tipo:"entrada", cantidad:"", motivo:"" });

  const cargarInsumos = () => api.getInsumos().then(setInsumos).catch(()=>{});
  const cargarAlertas = () => api.getAlertas(diasAlerta).then(setAlertas).catch(()=>{});

  useEffect(() => {
    Promise.all([cargarInsumos(), cargarAlertas()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => { cargarAlertas(); }, [diasAlerta]);

  async function guardarInsumo() {
    if (!formI.nombre) return error("Ingresá un nombre.");
    try {
      await api.crearInsumo({
        ...formI,
        stock_actual: parseFloat(formI.stock_actual)||0,
        stock_minimo: parseFloat(formI.stock_minimo)||0,
        fecha_vencimiento: formI.fecha_vencimiento || null,
      });
      success("Insumo guardado."); setFormI(emptyInsumo); cargarInsumos();
    } catch(e) { error(e.message); }
  }

  async function registrarMovimiento() {
    if (!formMov.insumo_id || !formMov.cantidad) return error("Completá los campos.");
    try {
      await api.registrarMovimiento({
        insumo_id: parseInt(formMov.insumo_id),
        tipo: formMov.tipo,
        cantidad: parseFloat(formMov.cantidad),
        motivo: formMov.motivo || null,
      });
      success("Movimiento registrado."); setFormMov({ insumo_id:"", tipo:"entrada", cantidad:"", motivo:"" });
      cargarInsumos();
    } catch(e) { error(e.message); }
  }

  if (loading) return <Spinner />;

  const tabs = [
    { id:"insumos",    label:"📦 Insumos" },
    { id:"nuevo",      label:"➕ Nuevo Insumo" },
    { id:"movimiento", label:"📋 Movimiento" },
    { id:"alertas",    label:`⚠️ Alertas ${alertas ? `(${alertas.total_alertas})` : ""}` },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <SectionTitle>🏪 Stock e Inventario</SectionTitle>

      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: tab===t.id ? "#4f46e5" : "white",
            color: tab===t.id ? "white" : "#374151",
            border: "1.5px solid " + (tab===t.id ? "#4f46e5" : "#d1d5db"),
            borderRadius:8, padding:"7px 16px", cursor:"pointer",
            fontFamily:"inherit", fontWeight:700, fontSize:"0.88rem",
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "insumos" && (
        <Card>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.88rem" }}>
              <thead>
                <tr style={{ background:"#f8f4ff" }}>
                  {["Nombre","Cat.","Unidad","Stock","Mínimo","Vencimiento","Tipo",""].map(h=>(
                    <th key={h} style={{ padding:"9px 10px", textAlign:"left", fontWeight:700, color:"#4c1d95", borderBottom:"2px solid #e5e7eb" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {insumos.map((ins,i) => {
                  const bajominimo = parseFloat(ins.stock_actual) <= parseFloat(ins.stock_minimo) && parseFloat(ins.stock_minimo) > 0;
                  return (
                    <tr key={ins.id} style={{ background: i%2===0?"white":"#fafafa" }}>
                      <td style={{ padding:"8px 10px", fontWeight:600 }}>{ins.nombre}</td>
                      <td style={{ padding:"8px 10px", color:"#666" }}>{ins.categoria}</td>
                      <td style={{ padding:"8px 10px" }}>{ins.unidad}</td>
                      <td style={{ padding:"8px 10px", color: bajominimo?"#dc2626":"#059669", fontWeight:700 }}>
                        {ins.stock_actual}
                      </td>
                      <td style={{ padding:"8px 10px", color:"#888" }}>{ins.stock_minimo}</td>
                      <td style={{ padding:"8px 10px", color:"#888", fontSize:"0.82rem" }}>
                        {ins.fecha_vencimiento ? formatFecha(ins.fecha_vencimiento) : "—"}
                      </td>
                      <td style={{ padding:"8px 10px" }}>
                        <Badge color={ins.tipo==="cafeteria"?"#4f46e5":"#f59e0b"}>
                          {ins.tipo==="cafeteria"?"☕ Café":"🎉 Evento"}
                        </Badge>
                      </td>
                      <td style={{ padding:"8px 10px" }}>
                        {bajominimo && <Badge color="#dc2626">⚠️ Bajo</Badge>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "nuevo" && (
        <Card style={{ maxWidth:500 }}>
          <SectionTitle>➕ Nuevo Insumo</SectionTitle>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Input label="Nombre" value={formI.nombre} onChange={e=>setFormI(f=>({...f,nombre:e.target.value}))} />
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <Select label="Categoría" value={formI.categoria} onChange={e=>setFormI(f=>({...f,categoria:e.target.value}))}>
                {CATEGORIAS.map(c=><option key={c}>{c}</option>)}
              </Select>
              <Select label="Unidad" value={formI.unidad} onChange={e=>setFormI(f=>({...f,unidad:e.target.value}))}>
                {UNIDADES.map(u=><option key={u}>{u}</option>)}
              </Select>
              <Input label="Stock inicial" type="number" value={formI.stock_actual} onChange={e=>setFormI(f=>({...f,stock_actual:e.target.value}))} />
              <Input label="Stock mínimo" type="number" value={formI.stock_minimo} onChange={e=>setFormI(f=>({...f,stock_minimo:e.target.value}))} />
            </div>
            <Input label="Fecha de vencimiento (opcional)" type="date" value={formI.fecha_vencimiento} onChange={e=>setFormI(f=>({...f,fecha_vencimiento:e.target.value}))} />
            <Select label="Tipo" value={formI.tipo} onChange={e=>setFormI(f=>({...f,tipo:e.target.value}))}>
              <option value="cafeteria">☕ Cafetería</option>
              <option value="eventos">🎉 Eventos</option>
            </Select>
            <Btn onClick={guardarInsumo} full>✅ Guardar Insumo</Btn>
          </div>
        </Card>
      )}

      {tab === "movimiento" && (
        <Card style={{ maxWidth:500 }}>
          <SectionTitle>📋 Registrar Movimiento Manual</SectionTitle>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Select label="Insumo" value={formMov.insumo_id} onChange={e=>setFormMov(f=>({...f,insumo_id:e.target.value}))}>
              <option value="">— Seleccioná —</option>
              {insumos.map(i=><option key={i.id} value={i.id}>{i.nombre} (stock: {i.stock_actual} {i.unidad})</option>)}
            </Select>
            <Select label="Tipo" value={formMov.tipo} onChange={e=>setFormMov(f=>({...f,tipo:e.target.value}))}>
              <option value="entrada">📥 Entrada (compra)</option>
              <option value="salida">📤 Salida (rotura / vencido)</option>
            </Select>
            <Input label="Cantidad" type="number" value={formMov.cantidad} onChange={e=>setFormMov(f=>({...f,cantidad:e.target.value}))} />
            <Input label="Motivo (opcional)" value={formMov.motivo} onChange={e=>setFormMov(f=>({...f,motivo:e.target.value}))} placeholder="Ej: Compra semanal, rotura, etc." />
            <Btn onClick={registrarMovimiento} full>✅ Registrar</Btn>
          </div>
        </Card>
      )}

      {tab === "alertas" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Card style={{ maxWidth:300 }}>
            <Input label="Alertar con X días de anticipación" type="number" min="1" max="30"
              value={diasAlerta} onChange={e=>setDiasAlerta(parseInt(e.target.value)||7)} />
          </Card>
          {alertas?.stock_bajo.length > 0 && (
            <Card>
              <SectionTitle>📉 Stock Bajo Mínimo</SectionTitle>
              {alertas.stock_bajo.map(i => (
                <div key={i.id} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid #fee2e2" }}>
                  <span style={{ fontWeight:600 }}>{i.nombre}</span>
                  <span style={{ color:"#dc2626", fontWeight:700 }}>{i.stock_actual} {i.unidad} (mín: {i.stock_minimo})</span>
                </div>
              ))}
            </Card>
          )}
          {alertas?.por_vencer.length > 0 && (
            <Card>
              <SectionTitle>📅 Por Vencer</SectionTitle>
              {alertas.por_vencer.map(i => (
                <div key={i.id} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid #fef3c7" }}>
                  <span style={{ fontWeight:600 }}>{i.nombre}</span>
                  <span style={{ color:"#b45309", fontWeight:700 }}>Vence: {formatFecha(i.fecha_vencimiento)}</span>
                </div>
              ))}
            </Card>
          )}
          {alertas?.total_alertas === 0 && (
            <Card><p style={{ textAlign:"center", color:"#10b981", fontWeight:700 }}>✅ Todo el stock está en orden.</p></Card>
          )}
        </div>
      )}
      <Toast toasts={toasts} />
    </div>
  );
}
