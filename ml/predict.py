"""
predict.py
----------
CLI inference script. Takes a URL as argv[1], loads the trained
model + scaler, and prints a single-line JSON result to stdout.

Called by the Node.js backend via child_process for real-time
predictions:

    python predict.py "http://example.com"

Output:
    {"url": "...", "prediction": "phishing", "confidence": 0.97,
     "is_phishing": true, "features": {...}}
"""

import sys
import json
import joblib
import pandas as pd

from feature_extraction import extract_features, FEATURE_NAMES

MODEL_PATH = "models/phishing_model.joblib"
SCALER_PATH = "models/scaler.joblib"


def predict(url: str) -> dict:
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)

    features = extract_features(url)
    vector_df = pd.DataFrame([[features[name] for name in FEATURE_NAMES]], columns=FEATURE_NAMES)
    scaled = scaler.transform(vector_df)

    pred = int(model.predict(scaled)[0])
    proba = model.predict_proba(scaled)[0]
    confidence = float(proba[pred])

    return {
        "url": url,
        "is_phishing": bool(pred),
        "prediction": "phishing" if pred else "legitimate",
        "confidence": round(confidence, 4),
        "probability_phishing": round(float(proba[1]), 4),
        "probability_legitimate": round(float(proba[0]), 4),
        "features": features,
    }


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No URL provided"}))
        sys.exit(1)

    url = sys.argv[1]
    try:
        result = predict(url)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
