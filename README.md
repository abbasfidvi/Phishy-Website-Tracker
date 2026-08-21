# Sentry — ML-Based Phishing Website Detection

Full-stack app that classifies URLs as phishing or legitimate using a
Scikit-Learn model trained on 20 engineered lexical/structural URL
features, served through a Node/Express API and a React frontend.

**Model performance:** Random Forest, 98.4% test accuracy, 0.995 ROC-AUC
(benchmarked against Logistic Regression, Gradient Boosting, SVM, KNN).

## Architecture

```
phishing-detector/
├── ml/                     # Python: feature engineering, training, inference
│   ├── feature_extraction.py
│   ├── preprocess.py       # builds the labeled feature dataset
│   ├── train.py            # trains + compares 5 algorithms, saves the best
│   ├── predict.py          # CLI inference, called by the Node backend
│   ├── data/                
│   └── models/              # trained model, scaler, metrics, chart
├── backend/                # Node.js + Express + MongoDB + JWT API
│   ├── src/
│   └── ml_bridge/           # spawns predict.py as a child process
├── frontend/                # React (Vite) SPA
│   └── src/
├── docker-compose.yml
└── postman_collection.json
```

## How it works

1. **Feature engineering** (`ml/feature_extraction.py`) — pulls 20 signals
   directly out of the URL string: length, hostname/path length, character
   counts (dots, hyphens, digits, special chars), subdomain count, query
   param count, IP-in-host, HTTPS presence, `@` symbol, `//` redirect
   pattern, known shortener domains, suspicious keyword hits, digit ratio,
   TLD length, and Shannon entropy. No live DNS/WHOIS calls, so scans
   resolve instantly both offline (training) and online (the API).
2. **Training** (`ml/train.py`) — trains Logistic Regression, Random
   Forest, Gradient Boosting, SVM, and KNN on an 80/20 split, evaluates
   accuracy/precision/recall/F1/ROC-AUC, and persists the best model.
3. **Inference bridge** — the Express API spawns `ml/predict.py` as a
   child process per request and returns its JSON result, so the ML
   stack stays pure Python while the API stays Node.

## Running locally (without Docker)

**1. Train the model**
```bash
cd ml
pip install -r requirements.txt
python preprocess.py   # builds ml/data/processed_features.csv
python train.py         # trains + saves ml/models/phishing_model.joblib
```

**2. Start MongoDB** (local install or `docker run -p 27017:27017 mongo:7`)

**3. Start the backend**
```bash
cd backend
cp .env.example .env    # edit JWT_SECRET
npm install
npm run dev              # http://localhost:5000
```

**4. Start the frontend**
```bash
cd frontend
npm install
npm run dev               # http://localhost:5173 (proxies /api to :5000)
```

## Running with Docker Compose

```bash
docker compose up --build
```
- Frontend: http://localhost:8080
- Backend API: http://localhost:5000/api
- MongoDB: localhost:27017

Set a real `JWT_SECRET` in a `.env` file at the project root before
running in anything beyond local dev.

## API reference

See `postman_collection.json` for a ready-to-import collection covering
every endpoint. Summary:

| Method | Path                       | Auth | Description                    |
|--------|----------------------------|------|---------------------------------|
| GET    | `/api/health`              | no   | Liveness check                  |
| POST   | `/api/auth/register`       | no   | Create account, returns JWT     |
| POST   | `/api/auth/login`          | no   | Log in, returns JWT             |
| GET    | `/api/auth/me`             | yes  | Current user                    |
| POST   | `/api/predictions/classify`| yes  | Classify a URL, logs the scan   |
| GET    | `/api/predictions/history` | yes  | Recent scans for the user       |
| GET    | `/api/predictions/stats`   | yes  | Total / phishing / legitimate   |

## Retraining on new data

Drop a new labeled CSV (columns: `url,label`) at `ml/data/raw_urldata.csv`
and re-run `python preprocess.py && python train.py`. The backend picks up
the new model automatically on the next prediction (no restart needed,
since it's loaded fresh by `predict.py` each call).

## Tech stack

- **AI/ML:** Python, Scikit-Learn, Pandas, NumPy, Matplotlib
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT, bcrypt
- **Frontend:** React, React Router, Vite
- **Tooling:** Docker, Docker Compose, Postman, Git
