// src/pages/Productos.jsx
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { formatPeso } from "../hooks/useToast";
import { Card, SectionTitle, Btn, Input, Select, Toast, Spinner } from "../components/UI";
import { useToast } from "../hooks/useToast";

const CATEGORIAS = ["Bebidas","Panadería","Salón","Otros"];

export default function Productos() {
  const { toasts, success, error } = useToast();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [form, setForm]           = useState({ nombre: "", precio: "", categoria: "Bebidas" });
  const [editando, setEditando]   = useState(null);

  const cargar = () => api.getProductos(false).then(setProductos).finally(() => setLoading(false));
  useEffect(() => { cargar(); }, []);

  async function guardar() {
    if (!form.nombre || !form.precio) return error("Completá nombre y precio.");
    try {
      if (editando) {
        await api.actualizarProducto(editando, { ...form, precio: parseFloat(form.precio) });
        success("Producto actualizado."); setEditando(null);
      } else {
        await api.crearProducto({ ...form, precio: parseFloat(form.precio) });
        success("Producto creado.");
      }
      setForm({ nombre: "", precio: "", categoria: "Bebidas" });
      cargar();
    } catch (e) { error(e.message); }
  }

  function iniciarEdicion(p) {
    setEditando(p.id);
    setForm({ nombre: p.nombre, precio: String(p.precio), categoria: p.categoria });
  }

  if (loading) return <Spinner />;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 20 }} className="prod-grid">
      <Card>
        <SectionTitle>{editando ? "✏️ Editar Producto" : "➕ Nuevo Producto"}</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Input label="Nombre" value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))} placeholder="Ej: Café con leche" />
          <Input label="Precio ($)" type="number" value={form.precio} onChange={e => setForm(f => ({ ...f, precio: e.target.value }))} placeholder="1500" />
          <Select label="Categoría" value={form.categoria} onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}>
            {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
          </Select>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn onClick={guardar} full>{editando ? "💾 Actualizar" : "✅ Guardar"}</Btn>
            {editando && <Btn variant="secondary" onClick={() => { setEditando(null); setForm({ nombre: "", precio: "", categoria: "Bebidas" }); }}>✖</Btn>}
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>📦 Catálogo de Precios</SectionTitle>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ background: "#f8f4ff" }}>
                {["Producto","Categoría","Precio","Estado",""].map(h => (
                  <th key={h} style={{ padding: "9px 12px", textAlign: "left", fontWeight: 700, color: "#4c1d95", borderBottom: "2px solid #e5e7eb" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {productos.map((p, i) => (
                <tr key={p.id} style={{ background: i % 2 === 0 ? "white" : "#fafafa", opacity: p.activo ? 1 : 0.5 }}>
                  <td style={{ padding: "9px 12px", fontWeight: 600 }}>{p.nombre}</td>
                  <td style={{ padding: "9px 12px", color: "#666" }}>{p.categoria}</td>
                  <td style={{ padding: "9px 12px", color: "#4f46e5", fontWeight: 700 }}>{formatPeso(p.precio)}</td>
                  <td style={{ padding: "9px 12px" }}>
                    <span style={{ background: p.activo ? "#dcfce7" : "#fee2e2", color: p.activo ? "#166534" : "#991b1b", borderRadius: 6, padding: "2px 8px", fontSize: "0.78rem", fontWeight: 700 }}>
                      {p.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td style={{ padding: "9px 12px", display: "flex", gap: 6 }}>
                    <Btn variant="secondary" style={{ padding: "4px 10px", fontSize: "0.8rem" }} onClick={() => iniciarEdicion(p)}>✏️</Btn>
                    <Btn variant={p.activo ? "danger" : "success"} style={{ padding: "4px 10px", fontSize: "0.8rem" }}
                      onClick={() => api.actualizarProducto(p.id, { activo: !p.activo }).then(cargar)}>
                      {p.activo ? "🔴" : "🟢"}
                    </Btn>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Toast toasts={toasts} />
      <style>{`@media(max-width:768px){.prod-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
