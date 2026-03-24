// src/App.jsx
import { useState } from "react";
import POS        from "./pages/POS";
import Caja       from "./pages/Caja";
import Productos  from "./pages/Productos";
import Stock      from "./pages/Stock";
import Eventos    from "./pages/Eventos";
import RRHH       from "./pages/RRHH";
import Reportes   from "./pages/Reportes";
import AlertaBanner from "./components/AlertaBanner";

const MENU = [
  { id: "pos",       label: "Comanda",   icon: "🛒" },
  { id: "caja",      label: "Caja",      icon: "💰" },
  { id: "productos", label: "Productos", icon: "📦" },
  { id: "stock",     label: "Stock",     icon: "🏪" },
  { id: "eventos",   label: "Eventos",   icon: "🎉" },
  { id: "rrhh",      label: "Personal",  icon: "👥" },
  { id: "reportes",  label: "Reportes",  icon: "📈" },
];

export default function App() {
  const [page, setPage] = useState("pos");
  const [menuOpen, setMenuOpen] = useState(false);

  const Page = {
    pos: POS, caja: Caja, productos: Productos,
    stock: Stock, eventos: Eventos, rrhh: RRHH, reportes: Reportes,
  }[page];

  return (
    <div style={{ minHeight: "100vh", background: "#f0f4ff", fontFamily: "'Nunito', sans-serif" }}>

      {/* ── Top Nav ── */}
      <nav style={{
        background: "linear-gradient(90deg,#4f46e5,#7c3aed)",
        padding: "0 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 56, boxShadow: "0 2px 12px rgba(79,70,229,0.35)",
        position: "sticky", top: 0, zIndex: 100,
      }}>
        <span style={{ color: "white", fontFamily: "'Fredoka One',cursive", fontSize: "1.4rem", letterSpacing: 1 }}>
          🎉 FUNTASTIC
        </span>

        {/* Desktop nav */}
        <div style={{ display: "flex", gap: 4 }} className="desktop-nav">
          {MENU.map(m => (
            <button key={m.id} onClick={() => setPage(m.id)} style={{
              background: page === m.id ? "rgba(255,255,255,0.2)" : "transparent",
              border: "none", color: "white", padding: "6px 14px",
              borderRadius: 8, cursor: "pointer", fontSize: "0.88rem",
              fontWeight: 600, fontFamily: "inherit",
              transition: "background 0.15s",
            }}>
              {m.icon} {m.label}
            </button>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setMenuOpen(o => !o)} style={{
          display: "none", background: "none", border: "none",
          color: "white", fontSize: "1.5rem", cursor: "pointer",
        }} className="mobile-menu-btn">☰</button>
      </nav>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div style={{
          background: "#4f46e5", position: "fixed", top: 56, left: 0,
          right: 0, zIndex: 99, padding: "8px 0",
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        }}>
          {MENU.map(m => (
            <button key={m.id} onClick={() => { setPage(m.id); setMenuOpen(false); }} style={{
              display: "block", width: "100%", textAlign: "left",
              background: page === m.id ? "rgba(255,255,255,0.15)" : "transparent",
              border: "none", color: "white", padding: "12px 24px",
              fontSize: "1rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
            }}>
              {m.icon} {m.label}
            </button>
          ))}
        </div>
      )}

      {/* Alertas globales */}
      <AlertaBanner />

      {/* Contenido */}
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 16px" }}>
        <Page />
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; }
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </div>
  );
}
