// src/api/client.js
// Cliente centralizado para llamadas al backend FastAPI

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Error desconocido");
  }
  return res.json();
}

// ── Productos ──────────────────────────────────────────────────────
export const api = {
  // Productos
  getProductos:       (soloActivos = true) => request(`/productos/?solo_activos=${soloActivos}`),
  crearProducto:      (data) => request("/productos/", { method: "POST", body: JSON.stringify(data) }),
  actualizarProducto: (id, data) => request(`/productos/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  desactivarProducto: (id) => request(`/productos/${id}`, { method: "DELETE" }),

  // Pedidos
  getPedidos:    (fecha, mesa, ocupacion) => request(`/pedidos/?fecha=${fecha}&mesa=${mesa}&ocupacion=${ocupacion}`),
  agregarPedido: (data) => request("/pedidos/", { method: "POST", body: JSON.stringify(data) }),
  eliminarPedido:(id)   => request(`/pedidos/${id}`, { method: "DELETE" }),

  // Tickets
  cerrarMesa:    (data) => request("/tickets/cerrar-mesa", { method: "POST", body: JSON.stringify(data) }),
  getTickets:    (fecha) => request(`/tickets/?fecha=${fecha}`),

  // Caja
  abrirCaja:     (data) => request("/caja/abrir", { method: "POST", body: JSON.stringify(data) }),
  estadoCaja:    (fecha) => request(`/caja/estado?fecha=${fecha}`),
  resumenDia:    (fecha) => request(`/caja/resumen?fecha=${fecha}`),
  reportes:      ()     => request("/caja/reportes"),

  // Stock
  getInsumos:    (tipo) => request(`/stock/insumos${tipo ? `?tipo=${tipo}` : ""}`),
  crearInsumo:   (data) => request("/stock/insumos", { method: "POST", body: JSON.stringify(data) }),
  actualizarInsumo: (id, data) => request(`/stock/insumos/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  getAlertas:    (dias = 7) => request(`/stock/alertas?dias_vencimiento=${dias}`),
  getReceta:     (prodId) => request(`/stock/recetas/${prodId}`),
  guardarReceta: (data)   => request("/stock/recetas", { method: "POST", body: JSON.stringify(data) }),
  registrarMovimiento: (data) => request("/stock/movimientos", { method: "POST", body: JSON.stringify(data) }),
  getMovimientos: (insumoId) => request(`/stock/movimientos${insumoId ? `?insumo_id=${insumoId}` : ""}`),

  // Eventos
  getCategorias:    () => request("/eventos/categorias"),
  crearCategoria:   (data) => request("/eventos/categorias", { method: "POST", body: JSON.stringify(data) }),
  crearOpcion:      (data) => request("/eventos/opciones", { method: "POST", body: JSON.stringify(data) }),
  actualizarOpcion: (id, data) => request(`/eventos/opciones/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  getEventos:       (estado) => request(`/eventos/${estado ? `?estado=${estado}` : ""}`),
  getCalendario:    (desde, hasta) => request(`/eventos/calendario?desde=${desde}&hasta=${hasta}`),
  crearEvento:      (data) => request("/eventos/", { method: "POST", body: JSON.stringify(data) }),
  getEvento:        (id)   => request(`/eventos/${id}`),
  actualizarEvento: (id, data) => request(`/eventos/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  confirmarSena:    (data) => request("/eventos/confirmar-sena", { method: "POST", body: JSON.stringify(data) }),
  getEventoPublico: (token) => request(`/eventos/public/${token}`),

  // RRHH
  getEmpleados:    ()     => request("/rrhh/empleados"),
  crearEmpleado:   (data) => request("/rrhh/empleados", { method: "POST", body: JSON.stringify(data) }),
  actualizarEmpleado: (id, data) => request(`/rrhh/empleados/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  getDisponibilidad: (eventoId) => request(`/rrhh/disponibilidad/${eventoId}`),
  responderDisponibilidad: (data) => request("/rrhh/disponibilidad/responder", { method: "POST", body: JSON.stringify(data) }),
  getMetricasPersonal: () => request("/rrhh/metricas"),
};
