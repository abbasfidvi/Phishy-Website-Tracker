import React from "react";
import "./FeatureBars.css";

// Features treated as binary "signal present" flags — shown as chips.
const FLAG_FEATURES = [
  { key: "has_ip", label: "IP address in host" },
  { key: "has_at_symbol", label: "@ symbol in URL" },
  { key: "has_double_slash_redirect", label: "// redirect pattern" },
  { key: "is_shortened", label: "URL shortener" },
  { key: "has_https", label: "HTTPS", invert: true }, // absence is the signal
];

// Numeric features shown as scaled bars, with a rough "normal" ceiling
// used purely for visual scale (not a model threshold).
const BAR_FEATURES = [
  { key: "url_length", label: "URL length", max: 150, unit: "chars" },
  { key: "hostname_length", label: "Hostname length", max: 60, unit: "chars" },
  { key: "num_subdomains", label: "Subdomains", max: 5, unit: "" },
  { key: "num_hyphens", label: "Hyphens", max: 10, unit: "" },
  { key: "num_digits", label: "Digits", max: 20, unit: "" },
  { key: "suspicious_word_count", label: "Suspicious keywords", max: 6, unit: "" },
  { key: "num_params", label: "Query parameters", max: 10, unit: "" },
  { key: "url_entropy", label: "Entropy", max: 6, unit: "bits" },
];

export default function FeatureBars({ features, isPhishing }) {
  if (!features) return null;

  const activeFlags = FLAG_FEATURES.filter((f) => {
    const val = features[f.key];
    return f.invert ? val === 0 : val === 1;
  });

  return (
    <div className="fbars">
      <div className="fbars__heading">
        <span>Extracted feature readout</span>
        <span className="fbars__count">{Object.keys(features).length} signals</span>
      </div>

      {activeFlags.length > 0 && (
        <div className="fbars__chips">
          {activeFlags.map((f) => (
            <span key={f.key} className="fbars__chip">
              {f.label}
            </span>
          ))}
        </div>
      )}

      <div className="fbars__list">
        {BAR_FEATURES.map((f) => {
          const raw = features[f.key] ?? 0;
          const pct = Math.min(100, (raw / f.max) * 100);
          return (
            <div className="fbars__row" key={f.key}>
              <div className="fbars__label">{f.label}</div>
              <div className="fbars__track">
                <div
                  className={`fbars__fill ${isPhishing ? "fbars__fill--danger" : "fbars__fill--safe"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="fbars__value">
                {typeof raw === "number" ? (Number.isInteger(raw) ? raw : raw.toFixed(2)) : raw}
                {f.unit ? ` ${f.unit}` : ""}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
