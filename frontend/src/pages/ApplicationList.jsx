import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api/client";
import { StatusBadge } from "../components/StatusBadge";

const STATUSES = [
  { key: "All", label: "All Applications" },
  { key: "Draft", label: "Drafts" },
  { key: "Submitted", label: "Submitted" },
  { key: "Under Review", label: "Under Review" },
  { key: "Need More Information", label: "Needs Info" },
  { key: "Approved", label: "Approved" },
  { key: "Rejected", label: "Rejected" },
];

const TABLE_COLS = [
  "Tracking Number",
  "Applicant Name",
  "Company",
  "Type",
  "Status",
  "Created Date",
];

function fmt(dt) {
  if (!dt) return "—";
  return new Date(dt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatCard({ label, value, chip, chipGood }) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1.5px solid var(--border)",
        borderRadius: 16,
        padding: "16px 20px",
        flex: 1,
      }}
    >
      <p
        style={{
          fontFamily: "var(--sans)",
          fontSize: 11,
          fontWeight: 500,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "var(--text-muted)",
          marginBottom: 10,
        }}
      >
        {label}
      </p>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span
          style={{
            fontSize: 26,
            fontWeight: 700,
            color: "var(--text)",
            fontFamily: "var(--sans)",
            letterSpacing: "-0.02em",
          }}
        >
          {value}
        </span>
        {chip && (
          <span
            style={{
              fontSize: 11,
              fontFamily: "var(--sans)",
              fontWeight: 600,
              padding: "2px 7px",
              borderRadius: 20,
              background: chipGood
                ? "var(--s-approved-bg)"
                : "var(--s-rejected-bg)",
              color: chipGood ? "var(--s-approved)" : "var(--s-rejected)",
            }}
          >
            {chip}
          </span>
        )}
      </div>
    </div>
  );
}

export default function ApplicationList() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api
      .listApplications(filter === "All" ? null : filter)
      .then(setApplications)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [filter]);

  const total = applications.length;
  const pending = applications.filter(
    (a) => a.status === "Under Review",
  ).length;
  const approved = applications.filter((a) => a.status === "Approved").length;
  const drafts = applications.filter((a) => a.status === "Draft").length;
  const approvalRate =
    total > 0 ? `${((approved / total) * 100).toFixed(1)}%` : "—";

  return (
    <div>
      {/* ── Page header ── */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 22,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "var(--text)",
              marginBottom: 4,
              letterSpacing: "-0.02em",
              fontFamily: "var(--sans)",
            }}
          >
            Application Dashboard
          </h1>
          <p
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              fontFamily: "var(--sans)",
            }}
          >
            Review and manage incoming applicant records for the current
            quarter.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              fontSize: 13,
              fontFamily: "var(--sans)",
              fontWeight: 500,
              background: "#fff",
              color: "var(--text-muted)",
              border: "1.5px solid var(--border)",
              borderRadius: 16,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
          >
            ↓ Export CSV
          </button>
          <Link
            to="/applications/new"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              fontSize: 13,
              fontFamily: "var(--sans)",
              fontWeight: 600,
              background: "var(--accent)",
              color: "#fff",
              border: "1.5px solid var(--accent)",
              borderRadius: 20,
              textDecoration: "none",
              transition: "all 0.15s",
            }}
          >
            + New Application
          </Link>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div style={{ display: "flex", gap: 14, marginBottom: 24 }}>
        <StatCard
          label="Total Applications"
          value={total.toLocaleString()}
          chip="+12%"
          chipGood
        />
        <StatCard label="Pending Review" value={pending} />
        <StatCard label="Approval Rate" value={approvalRate} />
        <StatCard label="Drafts" value={drafts} />
      </div>

      {error && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            fontSize: 13,
            marginBottom: 16,
            background: "#fef2f2",
            color: "#8a1a1a",
            borderLeft: "3px solid #8a1a1a",
          }}
        >
          {error}
        </div>
      )}

      {/* ── Table card ── */}
      <div
        style={{
          background: "#fff",
          border: "1.5px solid var(--border)",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        {/* Filter tabs */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            borderBottom: "1.5px solid var(--border)",
            padding: "0 6px",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", overflowX: "auto" }}>
            {STATUSES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                style={{
                  padding: "11px 14px",
                  fontFamily: "var(--sans)",
                  fontSize: 13,
                  fontWeight: filter === key ? 600 : 400,
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  borderBottom:
                    filter === key
                      ? "2px solid var(--accent)"
                      : "2px solid transparent",
                  color: filter === key ? "var(--accent)" : "var(--text-muted)",
                  transition: "all 0.12s",
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            style={{
              display: "flex",
              gap: 2,
              padding: "0 10px",
              color: "var(--text-faint)",
              fontSize: 16,
            }}
          >
            <button
              title="Filter"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "inherit",
                padding: "5px 7px",
                borderRadius: 6,
              }}
            >
              ⊟
            </button>
            <button
              title="Sort"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "inherit",
                padding: "5px 7px",
                borderRadius: 6,
              }}
            >
              ⇅
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              padding: "48px 24px",
              color: "var(--text-muted)",
              fontFamily: "var(--sans)",
              fontSize: 13,
            }}
          >
            <span
              style={{
                display: "inline-block",
                width: 18,
                height: 18,
                border: "2px solid var(--border)",
                borderTopColor: "var(--accent)",
                borderRadius: "50%",
                animation: "spin 0.7s linear infinite",
              }}
            />
            Loading applications…
          </div>
        ) : applications.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px 24px",
              color: "var(--text-muted)",
            }}
          >
            <p
              style={{
                fontSize: 15,
                marginBottom: 16,
                fontFamily: "var(--sans)",
              }}
            >
              No applications found
              {filter !== "All" ? ` with status "${filter}"` : ""}.
            </p>
            <Link
              to="/applications/new"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                fontSize: 13,
                fontFamily: "var(--sans)",
                fontWeight: 600,
                background: "var(--accent)",
                color: "#fff",
                borderRadius: 8,
                textDecoration: "none",
              }}
            >
              Create your first application
            </Link>
          </div>
        ) : (
          <>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--bg)" }}>
                  {TABLE_COLS.map((h) => (
                    <th
                      key={h}
                      style={{
                        fontFamily: "var(--sans)",
                        fontSize: 11,
                        fontWeight: 600,
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                        color: "var(--text-muted)",
                        padding: "10px 16px",
                        textAlign: "left",
                        borderBottom: "1.5px solid var(--border)",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr
                    key={app.id}
                    onClick={() => navigate(`/applications/${app.id}`)}
                    style={{
                      borderBottom: "1px solid var(--border)",
                      cursor: "pointer",
                      transition: "background 0.1s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "var(--accent-light)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          fontFamily: "var(--mono)",
                          fontSize: 12,
                          color: "var(--accent)",
                          fontWeight: 600,
                        }}
                      >
                        {app.tracking_number}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        fontFamily: "var(--sans)",
                        color: "var(--text)",
                      }}
                    >
                      {app.applicant_name}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        fontFamily: "var(--sans)",
                        color: "var(--text)",
                      }}
                    >
                      {app.company_name}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        fontFamily: "var(--sans)",
                        color: "var(--text-muted)",
                      }}
                    >
                      {app.application_type}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <StatusBadge status={app.status} />
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontFamily: "var(--mono)",
                        fontSize: 12,
                        color: "var(--text-muted)",
                      }}
                    >
                      {fmt(app.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 16px",
                borderTop: "1px solid var(--border)",
                background: "var(--bg)",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--sans)",
                  fontSize: 12,
                  color: "var(--text-muted)",
                }}
              >
                Showing 1 to {total} of {total} entries
              </p>
              <div style={{ display: "flex", gap: 4 }}>
                {["‹", "1", "›"].map((p, i) => (
                  <button
                    key={i}
                    style={{
                      width: 30,
                      height: 30,
                      fontSize: 13,
                      borderRadius: 7,
                      border: "1.5px solid",
                      borderColor:
                        p === "1" ? "var(--accent)" : "var(--border)",
                      background: p === "1" ? "var(--accent)" : "#fff",
                      color: p === "1" ? "#fff" : "var(--text-muted)",
                      cursor: "pointer",
                      fontFamily: "var(--sans)",
                      fontWeight: p === "1" ? 600 : 400,
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
