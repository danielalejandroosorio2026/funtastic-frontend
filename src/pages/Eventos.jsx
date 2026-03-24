// src/pages/Eventos.jsx
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { formatFecha, formatPeso } from "../hooks/useToast";
import { Card, SectionTitle, Btn, Input, Select, Toast, Spinner, Badge } from "../components/UI";
import { useToast } from "../hooks/useToast";

export default function Eventos() {
  const { toasts, success, error } = useToast();
  const [tab, setTab]             = useState("lista");
  const [eventos, setEventos]     = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [eventoDetalle, setEventoDetalle] = useState(null);

  const emptyForm = {
    cliente_nombre:"", cliente_telefono:"", cliente_email:"",
    fecha_evento:"", hora_inicio:"", hora_fin:"",
    salon:"Principal", monto_total:"0", notas:"", opciones_ids:[],
  };
  const [form, setForm] = useState(emptyForm);
  const [senaForm, setSenaForm] = useState({ evento_id:"", monto_sena:"" });

  const cargar = () => Promise.all([
    api.getEventos().then(setEventos),
    api.getCategorias().then(setCategorias),
  ]).finally(() => setLoading(false));

  useEffect(() => { cargar(); }, []);

  function toggleOpcion(id) {
    setForm(f => ({
      ...f,
      opciones_ids: f.opciones_ids.includes(id)
        ? f.opciones_ids.filter(x => x !== id)
        : [...f.opciones_ids, id],
    }));
  }

  async function crearEvento() {
    if (!form.cliente_nombre || !form.fecha_evento) return error("Completá nombre y fecha.");
    try {
      await api.crearEvento({ ...form, monto_total: parseFloat(form.monto_total)||0 });
      success("Evento creado."); setForm(emptyForm); cargar(); setTab("lista");
    } catch(e) { error(e.message); }
  }

  async function confirmarSena() {
    if (!senaForm.evento_id || !senaForm.monto_sena) return error("Completá los campos.");
    try {
      const res = await api.confirmarSena({ evento_id: parseInt(senaForm.evento_id), monto_sena: parseFloat(senaForm.monto_sena) });
      success(`✅ Seña confirmada. Token del cliente: ${res.ticket_token}`);
      setSenaForm({ evento_id:"", monto_sena:"" }); cargar();
    } catch(e) { error(e.message); }
  }

  async function verDetalle(id) {
    const det = await api.getEvento(id);
    setEventoDetalle(det); setTab("detalle");
  }

  const estadoColor = { presupuesto:"#f59e0b", confirmado:"#10b981", cancelado:"#ef4444", realizado:"#6b7280" };

  if (loading) return <Spinner />;

  const tabs = [
    { id:"lista",   label:"📋 Eventos" },
    { id:"nuevo",   label:"➕ Nuevo Evento" },
    { id:"sena",    label:"💳 Confirmar Seña" },
    { id:"config",  label:"⚙️ Paquetes" },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <SectionTitle>🎉 Gestión de Eventos</SectionTitle>
      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: tab===t.id?"#4f46e5":"white", color: tab===t.id?"white":"#374151",
            border:"1.5px solid "+(tab===t.id?"#4f46e5":"#d1d5db"),
            borderRadius:8, padding:"7px 16px", cursor:"pointer", fontFamily:"inherit", fontWeight:700, fontSize:"0.88rem",
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "lista" && (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {eventos.length === 0
            ? <Card><p style={{ textAlign:"center", color:"#aaa" }}>No hay eventos registrados.</p></Card>
            : eventos.map(ev => (
              <Card key={ev.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
                <div>
                  <div style={{ fontWeight:800, fontSize:"1rem" }}>{ev.cliente_nombre}</div>
                  <div style={{ color:"#666", fontSize:"0.88rem" }}>📅 {formatFecha(ev.fecha_evento)} · {ev.hora_inicio?.slice(0,5)} – {ev.hora_fin?.slice(0,5)} · Salón: {ev.salon}</div>
                  {ev.cliente_telefono && <div style={{ color:"#888", fontSize:"0.82rem" }}>📱 {ev.cliente_telefono}</div>}
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <Badge color={estadoColor[ev.estado]}>{ev.estado}</Badge>
                  <span style={{ fontWeight:700, color:"#4f46e5" }}>{formatPeso(ev.monto_total)}</span>
                  <Btn variant="secondary" style={{ fontSize:"0.82rem", padding:"5px 12px" }} onClick={() => verDetalle(ev.id)}>Ver detalle</Btn>
                </div>
              </Card>
            ))
          }
        </div>
      )}

      {tab === "detalle" && eventoDetalle && (
        <Card>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
            <SectionTitle>📋 {eventoDetalle.cliente_nombre}</SectionTitle>
            <Btn variant="secondary" onClick={() => setTab("lista")}>← Volver</Btn>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:16, fontSize:"0.9rem" }}>
            <div>📅 Fecha: <b>{formatFecha(eventoDetalle.fecha_evento)}</b></div>
            <div>🕐 Horario: <b>{eventoDetalle.hora_inicio?.slice(0,5)} – {eventoDetalle.hora_fin?.slice(0,5)}</b></div>
            <div>🏠 Salón: <b>{eventoDetalle.salon}</b></div>
            <div>📱 Tel: <b>{eventoDetalle.cliente_telefono || "—"}</b></div>
            <div>💰 Total: <b>{formatPeso(eventoDetalle.monto_total)}</b></div>
            <div>💳 Seña: <b>{formatPeso(eventoDetalle.monto_sena)}</b></div>
          </div>
          {eventoDetalle.selecciones?.length > 0 && (
            <>
              <div style={{ fontWeight:700, marginBottom:8 }}>Opciones elegidas:</div>
              {eventoDetalle.selecciones.map((s,i) => (
                <div key={i} style={{ padding:"6px 0", borderBottom:"1px solid #f3f4f6", fontSize:"0.9rem" }}>
                  <Badge color="#4f46e5">{s.categoria}</Badge> {s.opcion} {s.precio_adicional > 0 && <span style={{color:"#888"}}>+{formatPeso(s.precio_adicional)}</span>}
                </div>
              ))}
            </>
          )}
          {eventoDetalle.link_token && (
            <div style={{ marginTop:16, padding:12, background:"#f0f9ff", borderRadius:10, fontSize:"0.88rem" }}>
              🔗 Link para el cliente: <code style={{ background:"#e0f2fe", padding:"2px 6px", borderRadius:4 }}>
                /eventos/public/{eventoDetalle.link_token}
              </code>
            </div>
          )}
        </Card>
      )}

      {tab === "nuevo" && (
        <Card>
          <SectionTitle>➕ Nuevo Evento</SectionTitle>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <Input label="Nombre del cliente *" value={form.cliente_nombre} onChange={e=>setForm(f=>({...f,cliente_nombre:e.target.value}))} />
            <Input label="Teléfono" value={form.cliente_telefono} onChange={e=>setForm(f=>({...f,cliente_telefono:e.target.value}))} />
            <Input label="Email" value={form.cliente_email} onChange={e=>setForm(f=>({...f,cliente_email:e.target.value}))} />
            <Input label="Fecha del evento *" type="date" value={form.fecha_evento} onChange={e=>setForm(f=>({...f,fecha_evento:e.target.value}))} />
            <Input label="Hora inicio" type="time" value={form.hora_inicio} onChange={e=>setForm(f=>({...f,hora_inicio:e.target.value}))} />
            <Input label="Hora fin" type="time" value={form.hora_fin} onChange={e=>setForm(f=>({...f,hora_fin:e.target.value}))} />
            <Input label="Salón" value={form.salon} onChange={e=>setForm(f=>({...f,salon:e.target.value}))} />
            <Input label="Monto total ($)" type="number" value={form.monto_total} onChange={e=>setForm(f=>({...f,monto_total:e.target.value}))} />
          </div>

          {categorias.length > 0 && (
            <div style={{ marginTop:16 }}>
              <div style={{ fontWeight:700, marginBottom:10 }}>Opciones del paquete:</div>
              {categorias.map(cat => (
                <div key={cat.id} style={{ marginBottom:12 }}>
                  <div style={{ fontWeight:700, color:"#4c1d95", marginBottom:6 }}>{cat.nombre}</div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    {cat.opciones?.map(op => (
                      <label key={op.id} style={{
                        display:"flex", alignItems:"center", gap:6, cursor:"pointer",
                        background: form.opciones_ids.includes(op.id) ? "#ede9fe" : "#f9fafb",
                        border:"1.5px solid " + (form.opciones_ids.includes(op.id) ? "#7c3aed" : "#e5e7eb"),
                        borderRadius:8, padding:"6px 12px", fontSize:"0.88rem", fontWeight:600,
                      }}>
                        <input type="checkbox" checked={form.opciones_ids.includes(op.id)} onChange={() => toggleOpcion(op.id)} />
                        {op.nombre} {op.precio_adicional > 0 && <span style={{color:"#888"}}>+{formatPeso(op.precio_adicional)}</span>}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop:16 }}>
            <Input label="Notas internas" value={form.notas} onChange={e=>setForm(f=>({...f,notas:e.target.value}))} placeholder="Observaciones..." />
          </div>
          <Btn onClick={crearEvento} full style={{ marginTop:16 }}>✅ Crear Evento</Btn>
        </Card>
      )}

      {tab === "sena" && (
        <Card style={{ maxWidth:450 }}>
          <SectionTitle>💳 Confirmar Seña</SectionTitle>
          <p style={{ color:"#666", fontSize:"0.9rem", marginTop:0 }}>
            Al confirmar la seña el sistema notificará automáticamente al personal y programará el recordatorio a 10 días.
          </p>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Select label="Evento" value={senaForm.evento_id} onChange={e=>setSenaForm(f=>({...f,evento_id:e.target.value}))}>
              <option value="">— Seleccioná un evento —</option>
              {eventos.filter(e=>e.estado==="presupuesto").map(ev=>(
                <option key={ev.id} value={ev.id}>{ev.cliente_nombre} — {formatFecha(ev.fecha_evento)}</option>
              ))}
            </Select>
            <Input label="Monto de la seña ($)" type="number" value={senaForm.monto_sena} onChange={e=>setSenaForm(f=>({...f,monto_sena:e.target.value}))} />
            <Btn onClick={confirmarSena} variant="success" full>✅ Confirmar Seña y Evento</Btn>
          </div>
        </Card>
      )}

      {tab === "config" && <ConfigPaquetes categorias={categorias} onUpdate={cargar} toastFns={{success,error}} />}
      <Toast toasts={toasts} />
    </div>
  );
}

function ConfigPaquetes({ categorias, onUpdate, toastFns }) {
  const [formCat, setFormCat] = useState({ nombre:"", descripcion:"" });
  const [formOp, setFormOp]   = useState({ categoria_id:"", nombre:"", descripcion:"", precio_adicional:"0" });

  async function crearCat() {
    if (!formCat.nombre) return toastFns.error("Ingresá un nombre.");
    try {
      await api.crearCategoria(formCat);
      toastFns.success("Categoría creada."); setFormCat({ nombre:"", descripcion:"" }); onUpdate();
    } catch(e) { toastFns.error(e.message); }
  }

  async function crearOp() {
    if (!formOp.categoria_id || !formOp.nombre) return toastFns.error("Completá los campos.");
    try {
      await api.crearOpcion({ ...formOp, categoria_id: parseInt(formOp.categoria_id), precio_adicional: parseFloat(formOp.precio_adicional)||0 });
      toastFns.success("Opción creada."); setFormOp({ categoria_id:"", nombre:"", descripcion:"", precio_adicional:"0" }); onUpdate();
    } catch(e) { toastFns.error(e.message); }
  }

  return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
      <Card>
        <SectionTitle>📂 Nueva Categoría</SectionTitle>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <Input label="Nombre (ej: Animación, Comida)" value={formCat.nombre} onChange={e=>setFormCat(f=>({...f,nombre:e.target.value}))} />
          <Input label="Descripción" value={formCat.descripcion} onChange={e=>setFormCat(f=>({...f,descripcion:e.target.value}))} />
          <Btn onClick={crearCat} full>✅ Crear Categoría</Btn>
        </div>
      </Card>
      <Card>
        <SectionTitle>🏷️ Nueva Opción</SectionTitle>
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <Select label="Categoría" value={formOp.categoria_id} onChange={e=>setFormOp(f=>({...f,categoria_id:e.target.value}))}>
            <option value="">— Seleccioná —</option>
            {categorias.map(c=><option key={c.id} value={c.id}>{c.nombre}</option>)}
          </Select>
          <Input label="Nombre de la opción" value={formOp.nombre} onChange={e=>setFormOp(f=>({...f,nombre:e.target.value}))} />
          <Input label="Descripción" value={formOp.descripcion} onChange={e=>setFormOp(f=>({...f,descripcion:e.target.value}))} />
          <Input label="Precio adicional ($)" type="number" value={formOp.precio_adicional} onChange={e=>setFormOp(f=>({...f,precio_adicional:e.target.value}))} />
          <Btn onClick={crearOp} full>✅ Crear Opción</Btn>
        </div>
      </Card>
    </div>
  );
}
