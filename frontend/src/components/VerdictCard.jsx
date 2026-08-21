import React from "react";
import "./VerdictCard.css";

export default function VerdictCard({ result }) {
  if (!result) return null;
  const { url, prediction, isPhishing, confidence, probabilityPhishing, probabilityLegitimate } = result;

  const pct = Math.round(confidence * 100);

  return (
    <div className={`verdict ${isPhishing ? "verdict--danger" : "verdict--safe"}`}>
      <div className="verdict__scanline" aria-hidden="true" />

      <div className="verdict__top">
        <span className="verdict__label">
          {isPhishing ? "THREAT DETECTED" : "NO THREAT DETECTED"}
        </span>
        <span className="verdict__code">{isPhishing ? "CODE:PH-01" : "CODE:OK-00"}</span>
      </div>

      <div className="verdict__url" title={url}>
        {url}
      </div>

      <div className="verdict__row">
        <div className="verdict__verdictWord">{prediction}</div>
        <div className="verdict__confidence">
          <span className="verdict__confidenceNum">{pct}%</span>
          <span className="verdict__confidenceLabel">confidence</span>
        </div>
      </div>

      <div className="verdict__gauge" role="img" aria-label={`${pct}% confidence`}>
        <div
          className="verdict__gaugeFill"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="verdict__probs">
        <div className="verdict__prob">
          <span className="verdict__probDot verdict__probDot--safe" />
          legitimate &nbsp;{Math.round(probabilityLegitimate * 100)}%
        </div>
        <div className="verdict__prob">
          <span className="verdict__probDot verdict__probDot--danger" />
          phishing &nbsp;{Math.round(probabilityPhishing * 100)}%
        </div>
      </div>
    </div>
  );
}
