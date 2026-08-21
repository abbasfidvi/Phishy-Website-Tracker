import React from "react";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span className="footer__left">
          sentry — phishing URL classifier
        </span>
        <span className="footer__stack">
          react · node.js · python · scikit-learn · mongodb
        </span>
        <a
          href="https://github.com"
          className="footer__gh"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View source on GitHub"
        >
          source ↗
        </a>
      </div>
    </footer>
  );
}
