// src/components/UI.jsx — Componentes reutilizables

export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: "white", borderRadius: 16, padding: 24,
      boxShadow: "0 2px 12px rgba(0,0,0,0.07)", ...style,
    }}>
      {children}
    </div>
  );
}

export function KpiCard({ label, value, color = "#4f46e5", icon }) {
  return (
    <div style={{
      background: "white", borderRadius: 14, padding: "18px 20px",
      boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
      borderTop: `4px solid ${color}`, textAlign: "center",
    }}>
      <div style={{ fontSize: "0.75rem", color: "#888", textTransform: "uppercase", letterSpacing: 1, fontWeight: 700 }}>
        {icon} {label}
      </div>
      <div style={{ fontSize: "1.7rem", fontFamily: "'Fredoka One',cursive", color: "#1e1b4b", marginTop: 4 }}>
        {value}
      </div>
    </div>
  );
}

export function SectionTitle({ children }) {
  return (
    <h2 style={{
      fontFamily: "'Fredoka One',cursive", fontSize: "1.25rem",
      color: "#4c1d95", margin: "0 0 16px 0",
    }}>
      {children}
    </h2>
  );
}

export function Btn({ children, onClick, variant = "primary", disabled = false, style = {}, full = false }) {
  const styles = {
    primary:   { background: "#4f46e5", color: "white" },
    success:   { background: "#10b981", color: "white" },
    danger:    { background: "#ef4444", color: "white" },
    secondary: { background: "#e5e7eb", color: "#374151" },
    warning:   { background: "#f59e0b", color: "white" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...styles[variant],
      border: "none", borderRadius: 10, padding: "9px 18px",
      fontFamily: "'Nunito',sans-serif", fontWeight: 700, fontSize: "0.9rem",
      cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.6 : 1,
      width: full ? "100%" : "auto", transition: "opacity 0.15s, transform 0.15s",
      ...style,
    }}
      onMouseEnter={e => { if (!disabled) e.target.style.opacity = "0.88"; }}
      onMouseLeave={e => { if (!disabled) e.target.style.opacity = "1"; }}
    >
      {children}
    </button>
  );
}

export function Input({ label, ...props }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "#555" }}>{label}</label>}
      <input {...props} style={{
        border: "1.5px solid #d1d5db", borderRadius: 8, padding: "8px 12px",
        fontSize: "0.95rem", fontFamily: "inherit", outline: "none",
        transition: "border-color 0.15s",
        ...props.style,
      }}
        onFocus={e => e.target.style.borderColor = "#4f46e5"}
        onBlur={e => e.target.style.borderColor = "#d1d5db"}
      />
    </div>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {label && <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "#555" }}>{label}</label>}
      <select {...props} style={{
        border: "1.5px solid #d1d5db", borderRadius: 8, padding: "8px 12px",
        fontSize: "0.95rem", fontFamily: "inherit", background: "white",
        outline: "none", cursor: "pointer",
        ...props.style,
      }}>
        {children}
      </select>
    </div>
  );
}

export function Badge({ children, color = "#4f46e5" }) {
  return (
    <span style={{
      background: color + "20", color, borderRadius: 6,
      padding: "2px 8px", fontSize: "0.78rem", fontWeight: 700,
    }}>
      {children}
    </span>
  );
}

export function Toast({ toasts }) {
  return (
    <div style={{ position: "fixed", bottom: 20, right: 20, zIndex: 999, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: t.type === "error" ? "#fee2e2" : t.type === "info" ? "#e0f2fe" : "#dcfce7",
          color: t.type === "error" ? "#991b1b" : t.type === "info" ? "#075985" : "#166534",
          border: `1.5px solid ${t.type === "error" ? "#fca5a5" : t.type === "info" ? "#7dd3fc" : "#86efac"}`,
          borderRadius: 10, padding: "10px 16px", fontWeight: 600,
          fontSize: "0.9rem", boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          animation: "slideIn 0.2s ease",
        }}>
          {t.type === "error" ? "❌" : t.type === "info" ? "ℹ️" : "✅"} {t.message}
        </div>
      ))}
      <style>{`@keyframes slideIn { from { transform: translateX(40px); opacity:0 } to { transform: translateX(0); opacity:1 } }`}</style>
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{ textAlign: "center", padding: 40, color: "#888" }}>
      <div style={{
        width: 36, height: 36, border: "4px solid #e5e7eb",
        borderTop: "4px solid #4f46e5", borderRadius: "50%",
        animation: "spin 0.7s linear infinite", margin: "0 auto 12px",
      }} />
      Cargando...
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );
}

export function Grid({ cols = 2, gap = 16, children, style = {} }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap, ...style,
    }}>
      {children}
    </div>
  );
}
