import { Routes, Route, NavLink, Navigate } from "react-router-dom";
import ApplicationList from "./pages/ApplicationList";
import ApplicationForm from "./pages/ApplicationForm";
import ApplicationDetail from "./pages/ApplicationDetail";

const NAV_ITEMS = [
  { to: "/applications", label: "Applications", icon: "▤" },
  { to: "/review-queue", label: "Review Queue", icon: "◈" },
];

export default function App() {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f3f4f6" }}>
      {/* ── Sidebar ── */}
      <aside
        style={{
          width: 210,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          borderRight: "1px solid #e5e7eb",
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
        }}
      >
        {/* Brand */}
        <div
          style={{
            padding: "18px 18px 14px",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              marginBottom: 2,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 20 20"
              fill="none"
              style={{ flexShrink: 0 }}
            >
              <rect
                x="2"
                y="2"
                width="7"
                height="7"
                rx="1.5"
                fill="var(--accent)"
                opacity="0.9"
              />
              <rect
                x="11"
                y="2"
                width="7"
                height="7"
                rx="1.5"
                fill="var(--accent)"
                opacity="0.6"
              />
              <rect
                x="2"
                y="11"
                width="7"
                height="7"
                rx="1.5"
                fill="var(--accent)"
                opacity="0.6"
              />
              <rect
                x="11"
                y="11"
                width="7"
                height="7"
                rx="1.5"
                fill="var(--accent)"
                opacity="0.25"
              />
            </svg>
            <span
              style={{
                fontFamily: "var(--sans)",
                fontSize: 13,
                fontWeight: 700,
                color: "#111827",
                letterSpacing: "0.01em",
              }}
            >
              ApplicantTracker
            </span>
          </div>
          <p
            style={{
              fontFamily: "var(--sans)",
              fontSize: 10,
              fontWeight: 500,
              color: "#9ca3af",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              paddingLeft: 27,
            }}
          >
            Admin Console
          </p>
        </div>

        {/* New Application CTA */}
        <div style={{ padding: "14px 14px 8px" }}>
          <NavLink
            to="/applications/new"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "8px 12px",
              background: "var(--accent)",
              color: "#fff",
              fontFamily: "var(--sans)",
              fontSize: 13,
              fontWeight: 600,
              borderRadius: 8,
              textDecoration: "none",
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "var(--accent-hover)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "var(--accent)")
            }
          >
            + New Application
          </NavLink>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "4px 10px" }}>
          <p
            style={{
              fontFamily: "var(--sans)",
              fontSize: 10,
              fontWeight: 600,
              color: "#9ca3af",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              padding: "10px 8px 5px",
            }}
          >
            Navigation
          </p>
          {NAV_ITEMS.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: "flex",
                alignItems: "center",
                gap: 19,
                padding: "8px 10px",
                borderRadius: 7,
                marginBottom: 6,
                fontFamily: "var(--sans)",
                fontSize: 13,
                color: isActive ? "#fff" : "#374151",
                background: isActive ? "#2d49ea" : "transparent",
                fontWeight: isActive ? 800 : 500,
                textDecoration: "none",
                transition: "all 0.12s",
              })}
              
            >
              <span style={{ fontSize: 12, opacity: 0.7 }}>{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom links */}
        <div
          style={{ borderTop: "1px solid #e5e7eb", padding: "8px 10px 18px" }}
        >
          {[
            { href: "/api/docs", label: "Help Center", icon: "?" },
            { label: "Log Out", icon: "↩" },
          ].map(({ href, label, icon }) => {
            const s = {
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "7px 10px",
              borderRadius: 7,
              fontFamily: "var(--sans)",
              fontSize: 13,
              color: "#6b7280",
              textDecoration: "none",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              width: "100%",
              textAlign: "left",
              transition: "color 0.12s",
            };
            return href ? (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                style={s}
              >
                <span style={{ fontSize: 11 }}>{icon}</span>
                {label}
              </a>
            ) : (
              <button key={label} style={s}>
                <span style={{ fontSize: 11 }}>{icon}</span>
                {label}
              </button>
            );
          })}
        </div>
      </aside>

      {/* ── Right column ── */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        {/* Top bar */}
        <header
          style={{
            height: 52,
            background: "#fff",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            padding: "0 28px",
            gap: 16,
            position: "sticky",
            top: 0,
            zIndex: 100,
          }}
        >
          <input
            type="text"
            placeholder="Global search for records…"
            style={{
              flex: 1,
              maxWidth: 360,
              height: 34,
              fontFamily: "var(--sans)",
              fontSize: 13,
              background: "#f9fafb",
              border: "1.5px solid #e5e7eb",
              borderRadius: 8,
              padding: "0 14px",
              color: "#111827",
            }}
          />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              marginLeft: "auto",
            }}
          >
            <span style={{ fontSize: 17, color: "#9ca3af", cursor: "pointer" }}>
              🔔
            </span>
            <span style={{ fontSize: 17, color: "#9ca3af", cursor: "pointer" }}>
              ⚙
            </span>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "var(--accent)",
                color: "#fff",
                fontFamily: "var(--sans)",
                fontSize: 11,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              AC
            </div>
          </div>
        </header>

        <main style={{ flex: 1, padding: "28px 32px" }}>
          <Routes>
            <Route path="/" element={<Navigate to="/applications" replace />} />
            <Route path="/applications" element={<ApplicationList />} />
            <Route path="/applications/new" element={<ApplicationForm />} />
            <Route path="/applications/:id" element={<ApplicationDetail />} />
            <Route
              path="/applications/:id/edit"
              element={<ApplicationForm />}
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}
