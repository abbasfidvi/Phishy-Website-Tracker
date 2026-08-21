import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Link to="/" className="nav__brand">
          <span className="nav__mark" aria-hidden="true" />
          <span className="nav__wordmark">sentry</span>
          <span className="nav__tag">// url classifier</span>
        </Link>

        <nav className="nav__links">
          {user ? (
            <>
              <Link to="/history" className="nav__link">history</Link>
              <span className="nav__user">{user.name}</span>
              <button
                className="nav__btn"
                onClick={() => { logout(); navigate("/"); }}
              >
                sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav__link">sign in</Link>
              <Link to="/register" className="nav__btn nav__btn--solid">
                register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
