import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../api/client";
import { StatusBadge } from "../components/StatusBadge";

function fmt(dt) {
  if (!dt) return "—";
  return new Date(dt).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtShort(dt) {
  if (!dt) return "—";
  return new Date(dt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

const LIFECYCLE_STEPS = ["Draft", "Submitted", "Under Review", "Decision"];

function getStepIndex(status) {
  if (status === "Draft") return 0;
  if (status === "Submitted") return 1;
  if (status === "Under Review") return 2;
  if (
    status === "Approved" ||
    status === "Rejected" ||
    status === "Need More Information"
  )
    return 3;
  return 0;
}

function LifecycleStep({ label, index, currentIndex }) {
  const done = index < currentIndex;
  const active = index === currentIndex;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        flex: 1,
        position: "relative",
      }}
    >
      {/* Connector line left */}
      {index > 0 && (
        <div
          style={{
            position: "absolute",
            top: 14,
            right: "50%",
            left: "-50%",
            height: 2,
            background: done || active ? "var(--accent)" : "#e5e7eb",
            zIndex: 0,
          }}
        />
      )}
      {/* Circle */}
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: done ? "var(--accent)" : active ? "#fff" : "#f3f4f6",
          border: active
            ? "2.5px solid var(--accent)"
            : done
              ? "none"
              : "2px solid #e5e7eb",
          fontSize: 12,
          fontWeight: 700,
          color: done ? "#fff" : active ? "var(--accent)" : "#9ca3af",
          marginBottom: 6,
        }}
      >
        {done ? "✓" : index + 1}
      </div>
      <span
        style={{
          fontSize: 11,
          fontWeight: active ? 600 : 400,
          color: active
            ? "var(--accent)"
            : done
              ? "var(--text)"
              : "var(--text-faint)",
          textAlign: "center",
        }}
      >
        {label}
      </span>
    </div>
  );
}

const DECISIONS = [
  {
    label: "Approve",
    value: "Approved",
    color: "#fff",
    bg: "#1a5c2a",
    border: "#1a5c2a",
    icon: "✓",
  },
  {
    label: "Reject",
    value: "Rejected",
    color: "#fff",
    bg: "#8a1a1a",
    border: "#8a1a1a",
    icon: "✕",
  },
  {
    label: "Request Info",
    value: "Need More Information",
    color: "#7a4f00",
    bg: "#fff",
    border: "#e5e7eb",
    icon: "?",
  },
];

export default function ApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedDecision, setSelectedDecision] = useState(null);
  const [comment, setComment] = useState("");
  const [commentError, setCommentError] = useState(null);

  useEffect(() => {
    api
      .getApplication(id)
      .then(setApp)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const doAction = async (action) => {
    setActionLoading(true);
    setError(null);
    try {
      const updated = await action();
      setApp(updated);
      setSelectedDecision(null);
      setComment("");
    } catch (e) {
      setError(e.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmit = () => doAction(() => api.submitApplication(id));
  const handleStartReview = () => doAction(() => api.startReview(id));
  const handleDecision = () => {
    const needsComment = ["Rejected", "Need More Information"].includes(
      selectedDecision,
    );
    if (needsComment && !comment.trim()) {
      setCommentError("A comment is required for this decision.");
      return;
    }
    setCommentError(null);
    doAction(() => api.recordDecision(id, selectedDecision, comment));
  };

  if (loading)
    return (
      <div className="loading-state">
        <span className="spinner" /> Loading…
      </div>
    );
  if (error && !app) return <div className="alert alert-error">{error}</div>;
  if (!app) return null;

  const stepIndex = getStepIndex(app.status);
  const needsComment = ["Rejected", "Need More Information"].includes(
    selectedDecision,
  );

  const inputStyle = {
    fontFamily: "var(--sans)",
    fontSize: 13,
    color: "var(--text)",
    background: "#fff",
    border: "1.5px solid var(--border)",
    borderRadius: 8,
    padding: "8px 12px",
    width: "100%",
    transition: "border-color 0.15s",
    outline: "none",
  };

  return (
    <div>
      {/* ── Back link ── */}
      <Link
        to="/applications"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontSize: 13,
          color: "var(--text-muted)",
          marginBottom: 16,
          textDecoration: "none",
        }}
      >
        ← Back to Dashboard
      </Link>

      {/* ── Page header ── */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 6,
            }}
          >
            <span
              style={{
                fontFamily: "var(--mono)",
                fontSize: 12,
                color: "var(--text-muted)",
                fontWeight: 500,
              }}
            >
              {app.tracking_number}
            </span>
            <StatusBadge status={app.status} />
          </div>
          <h1
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: "var(--text)",
              letterSpacing: "-0.02em",
              marginBottom: 4,
            }}
          >
            {app.applicant_name}
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)" }}>
            {app.application_type} at {app.company_name}
          </p>
        </div>

        {/* Action buttons */}
        <div
          style={{
            display: "flex",
            gap: 8,
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          {app.can_edit && (
            <Link
              to={`/applications/${id}/edit`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                fontSize: 13,
                fontWeight: 500,
                fontFamily: "var(--sans)",
                color: "var(--text)",
                background: "#fff",
                border: "1.5px solid var(--border)",
                borderRadius: 8,
                textDecoration: "none",
              }}
            >
              ✎ Edit
            </Link>
          )}
          {app.can_submit && (
            <button
              onClick={handleSubmit}
              disabled={actionLoading}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                fontSize: 13,
                fontWeight: 600,
                fontFamily: "var(--sans)",
                color: "#fff",
                background: "var(--accent)",
                border: "1.5px solid var(--accent)",
                borderRadius: 8,
                cursor: "pointer",
                opacity: actionLoading ? 0.6 : 1,
              }}
            >
              {actionLoading ? "Submitting…" : "↑ Submit Application"}
            </button>
          )}
          {app.can_start_review && (
            <button
              onClick={handleStartReview}
              disabled={actionLoading}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                fontSize: 13,
                fontWeight: 600,
                fontFamily: "var(--sans)",
                color: "#fff",
                background: "var(--accent)",
                border: "1.5px solid var(--accent)",
                borderRadius: 8,
                cursor: "pointer",
                opacity: actionLoading ? 0.6 : 1,
              }}
            >
              {actionLoading ? "Starting…" : "▶ Start Review"}
            </button>
          )}
          {app.can_decide &&
            DECISIONS.map((d) => (
              <button
                key={d.value}
                onClick={() => {
                  setSelectedDecision(
                    selectedDecision === d.value ? null : d.value,
                  );
                  setComment("");
                  setCommentError(null);
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 16px",
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: "var(--sans)",
                  color: selectedDecision === d.value ? "#fff" : d.color,
                  background: selectedDecision === d.value ? d.bg : d.bg,
                  border: `1.5px solid ${d.border}`,
                  borderRadius: 8,
                  cursor: "pointer",
                  transition: "all 0.15s",
                  opacity: actionLoading ? 0.6 : 1,
                }}
              >
                {d.icon} {d.label}
              </button>
            ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* ── Lifecycle stepper ── */}
      <div
        style={{
          background: "#fff",
          border: "1.5px solid var(--border)",
          borderRadius: 12,
          padding: "20px 32px",
          marginBottom: 20,
        }}
      >
        <p
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
            marginBottom: 16,
          }}
        >
          Application Lifecycle
        </p>
        <div style={{ display: "flex", alignItems: "flex-start" }}>
          {LIFECYCLE_STEPS.map((step, i) => (
            <LifecycleStep
              key={step}
              label={step}
              index={i}
              currentIndex={stepIndex}
            />
          ))}
        </div>
      </div>

      {/* ── Decision comment panel (shown when a decision is selected) ── */}
      {selectedDecision && (
        <div
          style={{
            background: "#fff",
            border: "1.5px solid var(--border)",
            borderRadius: 12,
            padding: "20px 24px",
            marginBottom: 20,
          }}
        >
          <p
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: "var(--text)",
              marginBottom: 12,
            }}
          >
            Confirm: {selectedDecision}
          </p>
          <div style={{ marginBottom: 12 }}>
            <label
              style={{
                display: "block",
                fontSize: 13,
                fontWeight: 500,
                color: "var(--text)",
                marginBottom: 6,
              }}
            >
              Reviewer Comment{" "}
              {needsComment && <span style={{ color: "#dc2626" }}>*</span>}
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                needsComment
                  ? "Required — explain the decision…"
                  : "Optional note for the applicant…"
              }
              rows={3}
              style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
              onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
            />
            {commentError && (
              <p style={{ fontSize: 12, color: "#8a1a1a", marginTop: 4 }}>
                {commentError}
              </p>
            )}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={handleDecision}
              disabled={actionLoading}
              style={{
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 600,
                fontFamily: "var(--sans)",
                color: "#fff",
                background: DECISIONS.find((d) => d.value === selectedDecision)
                  ?.bg,
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                opacity: actionLoading ? 0.6 : 1,
              }}
            >
              {actionLoading ? "Saving…" : `Confirm ${selectedDecision}`}
            </button>
            <button
              onClick={() => {
                setSelectedDecision(null);
                setComment("");
                setCommentError(null);
              }}
              style={{
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 500,
                fontFamily: "var(--sans)",
                color: "var(--text-muted)",
                background: "#fff",
                border: "1.5px solid var(--border)",
                borderRadius: 8,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Two-column body ── */}
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}
      >
        {/* Left — Application Summary */}
        <div
          style={{
            background: "#fff",
            border: "1.5px solid var(--border)",
            borderRadius: 12,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "18px 24px 14px",
              borderBottom: "1px solid var(--border)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "var(--text)" }}>
              Application Summary
            </h2>
          </div>
          <div style={{ padding: "20px 24px" }}>
            {/* Fields grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0 32px",
              }}
            >
              {[
                ["Applicant Name", app.applicant_name],
                ["Application Type", app.application_type],
                ["Applicant Email", app.applicant_email],
                ["Company Name", app.company_name],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    borderBottom: "1px solid var(--border)",
                    padding: "12px 0",
                  }}
                >
                  <p
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: "var(--text-muted)",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: 4,
                    }}
                  >
                    {label}
                  </p>
                  <p
                    style={{
                      fontSize: 14,
                      color: "var(--text)",
                      fontWeight: 500,
                    }}
                  >
                    {value || "—"}
                  </p>
                </div>
              ))}
            </div>

            {/* Description */}
            {app.description && (
              <div style={{ marginTop: 20 }}>
                <p
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.07em",
                    marginBottom: 10,
                  }}
                >
                  Description &amp; Statement
                </p>
                <p
                  style={{
                    fontSize: 14,
                    color: "var(--text)",
                    lineHeight: 1.7,
                  }}
                >
                  {app.description}
                </p>
              </div>
            )}

            {/* Reviewer comment */}
            {app.reviewer_comment && (
              <div
                style={{
                  marginTop: 20,
                  background: "#fffef0",
                  border: "1.5px solid #e6d97a",
                  borderRadius: 8,
                  padding: "14px 16px",
                }}
              >
                <p
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#7a6a00",
                    textTransform: "uppercase",
                    letterSpacing: "0.07em",
                    marginBottom: 6,
                  }}
                >
                  Reviewer Comment
                </p>
                <p style={{ fontSize: 14, color: "#5a4a00", lineHeight: 1.6 }}>
                  {app.reviewer_comment}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right — sidebar cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Tracking Details */}
          <div
            style={{
              background: "#fff",
              border: "1.5px solid var(--border)",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "14px 18px 10px",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <h3
                style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}
              >
                Tracking Details
              </h3>
            </div>
            <div style={{ padding: "12px 18px" }}>
              {[
                ["Tracking Number", app.tracking_number],
                ["Created", fmtShort(app.created_at)],
                ["Submitted On", fmtShort(app.submitted_at)],
                ["Last Updated", fmtShort(app.updated_at)],
                ["Reviewed", fmtShort(app.reviewed_at)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    padding: "8px 0",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <span
                    style={{
                      fontSize: 12,
                      color: "var(--text-muted)",
                      fontWeight: 500,
                    }}
                  >
                    {label}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      color: "var(--text)",
                      fontWeight: 600,
                      fontFamily:
                        label === "Tracking Number"
                          ? "var(--mono)"
                          : "var(--sans)",
                      textAlign: "right",
                      maxWidth: "55%",
                    }}
                  >
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Status history */}
          <div
            style={{
              background: "#fff",
              border: "1.5px solid var(--border)",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "14px 18px 10px",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <h3
                style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}
              >
                Current Status
              </h3>
            </div>
            <div
              style={{
                padding: "16px 18px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <StatusBadge status={app.status} />
              <p
                style={{
                  fontSize: 12,
                  color: "var(--text-muted)",
                  lineHeight: 1.6,
                }}
              >
                {app.status === "Draft" &&
                  "This application has not been submitted yet."}
                {app.status === "Submitted" && "Awaiting review by the team."}
                {app.status === "Under Review" &&
                  "Currently being reviewed by the team."}
                {app.status === "Approved" &&
                  "This application has been approved."}
                {app.status === "Rejected" &&
                  "This application was not approved."}
                {app.status === "Need More Information" &&
                  "Additional information has been requested."}
              </p>
            </div>
          </div>

          {/* Terminal status alerts */}
          {app.status === "Approved" && (
            <div
              style={{
                background: "#f0faf2",
                border: "1.5px solid #a3d9aa",
                borderRadius: 10,
                padding: "12px 16px",
              }}
            >
              <p
                style={{
                  fontSize: 13,
                  color: "#1a5c2a",
                  fontWeight: 600,
                  marginBottom: 2,
                }}
              >
                ✓ Approved
              </p>
              <p style={{ fontSize: 12, color: "#2e7d32" }}>
                No further actions are available.
              </p>
            </div>
          )}
          {app.status === "Rejected" && (
            <div
              style={{
                background: "#fef2f2",
                border: "1.5px solid #f5c6c6",
                borderRadius: 10,
                padding: "12px 16px",
              }}
            >
              <p
                style={{
                  fontSize: 13,
                  color: "#8a1a1a",
                  fontWeight: 600,
                  marginBottom: 2,
                }}
              >
                ✕ Rejected
              </p>
              <p style={{ fontSize: 12, color: "#9b1c1c" }}>
                No further actions are available.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
