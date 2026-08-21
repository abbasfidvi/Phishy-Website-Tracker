import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api/client.js";
import "./History.css";

export default function History() {
  const { token } = useAuth();
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    Promise.all([api.history(token), api.stats(token)])
      .then(([h, s]) => {
        setRecords(h.history);
        setStats(s);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!token) {
    return (
      <div className="container history__empty">
        Sign in to view your scan history.
      </div>
    );
  }

  return (
    <div className="container history">
      <div className="history__header">
        <p className="history__label">scan log</p>
        <h1 className="history__title">Your history</h1>
      </div>

      {stats && (
        <div className="history__stats">
          <div className="history__stat">
            <span className="history__statNum">{stats.total}</span>
            <span className="history__statLabel">total scans</span>
          </div>
          <div className="history__stat history__stat--danger">
            <span className="history__statNum">{stats.phishing}</span>
            <span className="history__statLabel">phishing</span>
          </div>
          <div className="history__stat history__stat--safe">
            <span className="history__statNum">{stats.legitimate}</span>
            <span className="history__statLabel">legitimate</span>
          </div>
        </div>
      )}

      {error && <div className="history__error">{error}</div>}
      {loading && <div className="history__loading">Loading…</div>}

      {!loading && records.length === 0 && (
        <div className="history__empty">
          No scans yet — try one from the home page.
        </div>
      )}

      <div className="history__list">
        {records.map((r) => (
          <div key={r._id} className="history__row">
            <span
              className={`history__badge ${
                r.isPhishing ? "history__badge--danger" : "history__badge--safe"
              }`}
            >
              {r.prediction}
            </span>
            <span className="history__url" title={r.url}>
              {r.url}
            </span>
            <span className="history__confidence">
              {Math.round(r.confidence * 100)}%
            </span>
            <span className="history__date">
              {new Date(r.createdAt).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
