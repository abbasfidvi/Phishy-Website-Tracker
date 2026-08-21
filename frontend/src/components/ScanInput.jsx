import React, { useState } from "react";
import "./ScanInput.css";

export default function ScanInput({ onScan, loading }) {
  const [value, setValue] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!value.trim() || loading) return;
    onScan(value.trim());
  }

  return (
    <form className="scanInput" onSubmit={handleSubmit}>
      <span className="scanInput__prompt" aria-hidden="true">
        &gt;
      </span>
      <input
        className="scanInput__field"
        type="text"
        inputMode="url"
        autoComplete="off"
        spellCheck="false"
        placeholder="paste a url to inspect, e.g. http://secure-login.example-bank.tk"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="URL to scan"
      />
      <button className="scanInput__btn" type="submit" disabled={loading}>
        {loading ? "Scanning…" : "Scan"}
      </button>
    </form>
  );
}
