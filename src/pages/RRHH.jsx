// src/pages/RRHH.jsx
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { Card, SectionTitle, Btn, Input, Select, Toast, Spinner, Badge } from "../components/UI";
import { useToast } from "../hooks/useToast";

export default function RRHH() {
  const { toasts, success, error } = useToast();
  const [empleados, setEmpleados] = useState([]);
  const [metricas, setMetricas]   = useState([]);
  const [tab, setTab]             = useState("empleados");
  const [loading, setLoading]     = useState(true);
  const [form, setForm]           = useState({ nombre:"", telefono:"", email:"", rol:"Staff" });

  const cargar = () => Promise.all([
    api.getEmpleados().then(setEmpleados),
    api.getMetricasPersonal().then(setMetricas),
  ]).finally(() => setLoading(false));

  useEffect(() => { cargar(); }, []);

  async function guardar() {
    if (!form.nombre) return error("Ingresá el nombre.");
    try {
      await api.crearEmpleado(form);
      success("Empleado agregado."); setForm({ nombre:"", telefono:"", email:"", rol:"Staff" }); cargar();
    } catch(e) { error(e.message); }
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <SectionTitle>👥 Personal</SectionTitle>
      <div style={{ display:"flex", gap:8 }}>
        {[{id:"empleados",label:"👤 Empleados"},{id:"nuevo",label:"➕ Nuevo"},{id:"metricas",label:"📊 Métricas"}].map(t=>(
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            background: tab===t.id?"#4f46e5":"white", color: tab===t.id?"white":"#374151",
            border:"1.5px solid "+(tab===t.id?"#4f46e5":"#d1d5db"),
            borderRadius:8, padding:"7px 16px", cursor:"pointer", fontFamily:"inherit", fontWeight:700, fontSize:"0.88rem",
          }}>{t.label}</button>
        ))}
      </div>

      {tab === "empleados" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:14 }}>
          {empleados.map(emp => (
            <Card key={emp.id} style={{ padding:16 }}>
              <div style={{ fontWeight:800, fontSize:"1rem", marginBottom:4 }}>{emp.nombre}</div>
              <div style={{ color:"#666", fontSize:"0.85rem", marginBottom:8 }}>
                {emp.rol} {emp.telefono && `· 📱 ${emp.telefono}`}
              </div>
              <Badge color={emp.activo?"#10b981":"#ef4444"}>{emp.activo?"Activo":"Inactivo"}</Badge>
              <Btn variant="secondary" style={{ marginLeft:8, padding:"3px 10px", fontSize:"0.78rem" }}
                onClick={() => api.actualizarEmpleado(emp.id, { activo: !emp.activo }).then(cargar)}>
                {emp.activo ? "Desactivar" : "Activar"}
              </Btn>
            </Card>
          ))}
        </div>
      )}

      {tab === "nuevo" && (
        <Card style={{ maxWidth:440 }}>
          <SectionTitle>➕ Nuevo Empleado</SectionTitle>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Input label="Nombre *" value={form.nombre} onChange={e=>setForm(f=>({...f,nombre:e.target.value}))} />
            <Input label="Teléfono" value={form.telefono} onChange={e=>setForm(f=>({...f,telefono:e.target.value}))} />
            <Input label="Email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} />
            <Select label="Rol" value={form.rol} onChange={e=>setForm(f=>({...f,rol:e.target.value}))}>
              {["Staff","Animador","Cocinero","Cajero","Supervisor"].map(r=><option key={r}>{r}</option>)}
            </Select>
            <Btn onClick={guardar} full>✅ Guardar Empleado</Btn>
          </div>
        </Card>
      )}

      {tab === "metricas" && (
        <Card>
          <SectionTitle>📊 Métricas de Participación</SectionTitle>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.9rem" }}>
              <thead>
                <tr style={{ background:"#f8f4ff" }}>
                  {["Nombre","Rol","Asignados","Confirmados","No Disp.","Pendientes","Tasa %"].map(h=>(
                    <th key={h} style={{ padding:"9px 12px", textAlign:"left", fontWeight:700, color:"#4c1d95", borderBottom:"2px solid #e5e7eb" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metricas.map((m,i) => (
                  <tr key={m.id} style={{ background: i%2===0?"white":"#fafafa" }}>
                    <td style={{ padding:"9px 12px", fontWeight:600 }}>{m.nombre}</td>
                    <td style={{ padding:"9px 12px", color:"#666" }}>{m.rol}</td>
                    <td style={{ padding:"9px 12px", textAlign:"center" }}>{m.eventos_asignados}</td>
                    <td style={{ padding:"9px 12px", textAlign:"center", color:"#10b981", fontWeight:700 }}>{m.confirmados}</td>
                    <td style={{ padding:"9px 12px", textAlign:"center", color:"#ef4444" }}>{m.no_disponibles}</td>
                    <td style={{ padding:"9px 12px", textAlign:"center", color:"#f59e0b" }}>{m.pendientes}</td>
                    <td style={{ padding:"9px 12px", textAlign:"center" }}>
                      <span style={{
                        background: (m.tasa_confirmacion||0) >= 80 ? "#dcfce7" : "#fef3c7",
                        color: (m.tasa_confirmacion||0) >= 80 ? "#166534" : "#92400e",
                        borderRadius:6, padding:"2px 8px", fontWeight:700,
                      }}>
                        {m.tasa_confirmacion ?? "—"}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <Toast toasts={toasts} />
    </div>
  );
}
