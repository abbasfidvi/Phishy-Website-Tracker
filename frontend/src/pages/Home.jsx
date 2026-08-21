import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api/client.js";
import ScanInput from "../components/ScanInput.jsx";
import VerdictCard from "../components/VerdictCard.jsx";
import FeatureBars from "../components/FeatureBars.jsx";
import "./Home.css";

export default function Home() {
  const { token, user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleScan(url) {
    setError("");
    setResult(null);

    if (!token) {
      setError("You need to be signed in to scan — results get saved to your history.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.classify(url, token);
      setResult(res);
    } catch (err) {
      setError(err.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="home">
      <section className="home__hero container">
        <div className="home__rule" aria-hidden="true" />
        <div className="home__eyebrow">
          random forest · 20 features · trained on 80k+ URLs
        </div>
        <h1 className="home__title">
          Know if a URL is phishing{" "}
          <span className="home__titleAccent">before you click it.</span>
        </h1>
        <p className="home__sub">
          Paste any URL and get a verdict in under 100ms. The classifier extracts
          lexical signals — hostname length, entropy, subdomain depth, suspicious
          keyword hits — and scores them through a Random Forest model I trained
          on a labeled dataset of 80,000 URLs.
        </p>

        <ScanInput onScan={handleScan} loading={loading} />

        {!user && (
          <p className="home__hint">
            <Link to="/register" className="home__hintLink">Create an account</Link>
            {" "}to save your scan history. It's free.
          </p>
        )}

        {error && <div className="home__error">{error}</div>}

        {result && (
          <>
            <VerdictCard result={result} />
            <FeatureBars features={result.features} isPhishing={result.isPhishing} />
          </>
        )}
      </section>

      <section className="home__how">
        <div className="container">
          <p className="home__howLabel">under the hood</p>
          <h2 className="home__howTitle">How it works</h2>
          <div className="home__steps">
            <div className="home__step">
              <span className="home__stepNum">01 — feature extraction</span>
              <h3>No DNS lookups</h3>
              <p>
                Everything is parsed from the URL string itself — length, TLD,
                hyphen count, digit density, path depth, entropy. No network
                calls, so results are instant.
              </p>
            </div>
            <div className="home__step">
              <span className="home__stepNum">02 — model inference</span>
              <h3>Random Forest</h3>
              <p>
                I benchmarked Random Forest against Logistic Regression,
                Gradient Boosting, SVM, and KNN. RF won on both accuracy
                and inference speed, so that's what runs in production.
              </p>
            </div>
            <div className="home__step">
              <span className="home__stepNum">03 — verdict</span>
              <h3>Label + confidence</h3>
              <p>
                You get a prediction, a confidence score, and the full feature
                breakdown so you can see exactly what the model flagged.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
