import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { api } from "../api/client";

const APPLICATION_TYPES = [
  "Recordation",
  "Renewal",
  "Change of Ownership",
  "Change of Name",
  "Discontinuation",
];

const EMPTY = {
  applicant_name: "",
  applicant_email: "",
  company_name: "",
  application_type: "",
  description: "",
};

export default function ApplicationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api
      .getApplication(id)
      .then((app) => {
        if (!app.can_edit) {
          navigate(`/applications/${id}`);
          return;
        }
        setForm({
          applicant_name: app.applicant_name,
          applicant_email: app.applicant_email,
          company_name: app.company_name,
          application_type: app.application_type,
          description: app.description,
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSave = async (e, submitAfter = false) => {
    e?.preventDefault();
    setError(null);
    submitAfter ? setSubmitting(true) : setSaving(true);
    try {
      const app = isEdit
        ? await api.updateApplication(id, form)
        : await api.createApplication(form);
      navigate(`/applications/${app.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <span className="spinner" /> Loading…
      </div>
    );
  }

  const inputStyle = {
    fontFamily: "var(--sans)",
    fontSize: 14,
    color: "var(--text)",
    background: "#fff",
    border: "1.5px solid var(--border)",
    borderRadius: 8,
    padding: "9px 12px",
    width: "100%",
    transition: "border-color 0.15s",
    outline: "none",
  };

  return (
    <div>
      {/* ── Breadcrumb + title ── */}
      <div style={{ marginBottom: 20 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 10,
          }}
        >
          <Link
            to="/applications"
            style={{
              fontSize: 13,
              color: "var(--text-muted)",
              textDecoration: "none",
            }}
          >
            Applications
          </Link>
          <span style={{ color: "var(--text-faint)", fontSize: 13 }}>›</span>
          <span style={{ fontSize: 13, color: "var(--text)", fontWeight: 500 }}>
            {isEdit ? "Edit Application" : "New Application"}
          </span>
        </div>
        <h1
          style={{
            fontSize: 22,
            fontWeight: 700,
            color: "var(--text)",
            letterSpacing: "-0.02em",
          }}
        >
          {isEdit ? "Edit Application" : "Create New Application"}
        </h1>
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

      {/* ── Form card ── */}
      <div
        style={{
          background: "#fff",
          border: "1.5px solid var(--border)",
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        {/* Card header */}
        <div
          style={{
            padding: "20px 24px 16px",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <h2
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: "var(--text)",
              marginBottom: 3,
            }}
          >
            Application Details
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
            Please provide accurate information to ensure timely processing of
            your request.
          </p>
        </div>

        {/* Form body */}
        <form onSubmit={handleSave}>
          <div style={{ padding: "20px 24px" }}>
            {/* Row 1 */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 16,
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--text)",
                    marginBottom: 6,
                  }}
                >
                  Applicant Name <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <input
                  style={inputStyle}
                  value={form.applicant_name}
                  onChange={set("applicant_name")}
                  required
                  placeholder="Johnathan Doe"
                  onFocus={(e) =>
                    (e.target.style.borderColor = "var(--accent)")
                  }
                  onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--text)",
                    marginBottom: 6,
                  }}
                >
                  Applicant Email <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <input
                  style={inputStyle}
                  type="email"
                  value={form.applicant_email}
                  onChange={set("applicant_email")}
                  required
                  placeholder="j.doe@example.com"
                  onFocus={(e) =>
                    (e.target.style.borderColor = "var(--accent)")
                  }
                  onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                />
              </div>
            </div>

            {/* Row 2 */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 16,
                marginBottom: 16,
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--text)",
                    marginBottom: 6,
                  }}
                >
                  Company Name <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <input
                  style={inputStyle}
                  value={form.company_name}
                  onChange={set("company_name")}
                  required
                  placeholder="Acme Corporation"
                  onFocus={(e) =>
                    (e.target.style.borderColor = "var(--accent)")
                  }
                  onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--text)",
                    marginBottom: 6,
                  }}
                >
                  Application Type <span style={{ color: "#dc2626" }}>*</span>
                </label>
                <select
                  style={inputStyle}
                  value={form.application_type}
                  onChange={set("application_type")}
                  required
                  onFocus={(e) =>
                    (e.target.style.borderColor = "var(--accent)")
                  }
                  onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                >
                  <option value="">Select application type</option>
                  {APPLICATION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 20 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 500,
                  color: "var(--text)",
                  marginBottom: 6,
                }}
              >
                Description
              </label>
              <textarea
                style={{ ...inputStyle, minHeight: 96, resize: "vertical" }}
                value={form.description}
                onChange={set("description")}
                placeholder="Provide a brief summary of the application purpose…"
                onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
              />
            </div>

           
          </div>

          {/* Card footer — actions */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              padding: "16px 24px",
              borderTop: "1px solid var(--border)",
              background: "#fafafa",
            }}
          >
            <Link
              to={isEdit ? `/applications/${id}` : "/applications"}
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 500,
                fontFamily: "var(--sans)",
                color: "var(--text-muted)",
                background: "#fff",
                border: "1.5px solid var(--border)",
                borderRadius: 8,
                textDecoration: "none",
                transition: "all 0.15s",
              }}
            >
              Cancel
            </Link>
            <button
              type="button"
              onClick={(e) => handleSave(e, false)}
              disabled={saving}
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 500,
                fontFamily: "var(--sans)",
                color: "var(--text)",
                background: "#fff",
                border: "1.5px solid var(--border)",
                borderRadius: 8,
                cursor: "pointer",
                transition: "all 0.15s",
                opacity: saving ? 0.5 : 1,
              }}
            >
              {saving ? "Saving…" : "Save Draft"}
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 600,
                fontFamily: "var(--sans)",
                color: "#fff",
                background: "var(--accent)",
                border: "1.5px solid var(--accent)",
                borderRadius: 8,
                cursor: "pointer",
                transition: "all 0.15s",
                opacity: submitting ? 0.5 : 1,
              }}
            >
              {submitting
                ? "Submitting…"
                : isEdit
                  ? "Save Changes"
                  : "Submit Application"}
            </button>
          </div>
        </form>
      </div>

      {/* ── Info panels ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
          marginTop: 16,
        }}
      >
        <div
          style={{
            background: "#fff",
            border: "1.5px solid var(--border)",
            borderRadius: 10,
            padding: "16px 18px",
            display: "flex",
            gap: 12,
            alignItems: "flex-start",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--accent-light)",
              color: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15,
              flexShrink: 0,
            }}
          >
            ℹ
          </div>
          <div>
            <p
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "var(--text)",
                marginBottom: 4,
              }}
            >
              Drafting Tip
            </p>
            <p
              style={{
                fontSize: 12,
                color: "var(--text-muted)",
                lineHeight: 1.6,
              }}
            >
              Applications saved as drafts are visible only to you and can be
              resumed at any time from the 'Applications' tab.
            </p>
          </div>
        </div>
        <div
          style={{
            background: "#fff",
            border: "1.5px solid var(--border)",
            borderRadius: 10,
            padding: "16px 18px",
          }}
        >
          <p
            style={{
              fontSize: 12,
              color: "var(--text-muted)",
              marginBottom: 4,
              fontWeight: 500,
            }}
          >
            Estimated Review
          </p>
          <p
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "var(--accent)",
              letterSpacing: "-0.02em",
              marginBottom: 2,
            }}
          >
            3-5 Days
          </p>
          <p style={{ fontSize: 12, color: "var(--text-faint)" }}>
            Average processing time
          </p>
        </div>
      </div>
    </div>
  );
}
