"""
train.py
--------
Trains and evaluates several classification algorithms on the
engineered URL feature set, then persists the best-performing model
(plus its scaler) for use by the inference bridge.

Algorithms compared:
    - Logistic Regression
    - Random Forest
    - Gradient Boosting
    - Support Vector Machine (RBF kernel)
    - K-Nearest Neighbors

Usage:
    python train.py
"""

import json
import joblib
import numpy as np
import pandas as pd
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    roc_auc_score,
    classification_report,
)

from feature_extraction import FEATURE_NAMES

DATA_PATH = "data/processed_features.csv"
MODELS_DIR = "models"


def load_data():
    df = pd.read_csv(DATA_PATH)
    X = df[FEATURE_NAMES]
    y = df["target"]
    return X, y


def get_models():
    return {
        "logistic_regression": LogisticRegression(max_iter=1000, random_state=42),
        "random_forest": RandomForestClassifier(
            n_estimators=200, max_depth=20, random_state=42, n_jobs=-1
        ),
        "gradient_boosting": GradientBoostingClassifier(random_state=42),
        "svm_rbf": SVC(kernel="rbf", probability=True, random_state=42),
        "knn": KNeighborsClassifier(n_neighbors=7),
    }


def evaluate(name, model, X_test, y_test):
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1] if hasattr(model, "predict_proba") else None

    metrics = {
        "accuracy": accuracy_score(y_test, y_pred),
        "precision": precision_score(y_test, y_pred),
        "recall": recall_score(y_test, y_pred),
        "f1": f1_score(y_test, y_pred),
        "roc_auc": roc_auc_score(y_test, y_proba) if y_proba is not None else None,
    }
    cm = confusion_matrix(y_test, y_pred).tolist()

    print(f"\n=== {name} ===")
    print(classification_report(y_test, y_pred, target_names=["legitimate", "phishing"]))
    print(f"Confusion matrix: {cm}")

    return metrics, cm


def plot_comparison(results):
    names = list(results.keys())
    accs = [results[n]["metrics"]["accuracy"] for n in names]
    f1s = [results[n]["metrics"]["f1"] for n in names]

    x = np.arange(len(names))
    width = 0.35

    fig, ax = plt.subplots(figsize=(9, 5))
    ax.bar(x - width / 2, accs, width, label="Accuracy")
    ax.bar(x + width / 2, f1s, width, label="F1 Score")
    ax.set_xticks(x)
    ax.set_xticklabels(names, rotation=20, ha="right")
    ax.set_ylim(0, 1)
    ax.set_title("Model comparison: phishing URL classification")
    ax.legend()
    fig.tight_layout()
    fig.savefig(f"{MODELS_DIR}/model_comparison.png", dpi=150)
    print(f"\nSaved comparison chart -> {MODELS_DIR}/model_comparison.png")


def main():
    X, y = load_data()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    models = get_models()
    results = {}
    best_name, best_model, best_f1 = None, None, -1

    for name, model in models.items():
        model.fit(X_train_scaled, y_train)
        metrics, cm = evaluate(name, model, X_test_scaled, y_test)
        results[name] = {"metrics": metrics, "confusion_matrix": cm}

        if metrics["f1"] > best_f1:
            best_f1 = metrics["f1"]
            best_name = name
            best_model = model

    print("\n" + "=" * 50)
    print("SUMMARY")
    print("=" * 50)
    summary_df = pd.DataFrame(
        {name: r["metrics"] for name, r in results.items()}
    ).T.sort_values("f1", ascending=False)
    print(summary_df.round(4))

    print(f"\nBest model: {best_name} (F1 = {best_f1:.4f})")

    # Persist best model + scaler + metadata
    joblib.dump(best_model, f"{MODELS_DIR}/phishing_model.joblib")
    joblib.dump(scaler, f"{MODELS_DIR}/scaler.joblib")

    metadata = {
        "best_model": best_name,
        "feature_names": FEATURE_NAMES,
        "results": results,
        "train_size": len(X_train),
        "test_size": len(X_test),
    }
    with open(f"{MODELS_DIR}/metadata.json", "w") as f:
        json.dump(metadata, f, indent=2)

    plot_comparison(results)
    print(f"\nSaved model -> {MODELS_DIR}/phishing_model.joblib")
    print(f"Saved scaler -> {MODELS_DIR}/scaler.joblib")
    print(f"Saved metadata -> {MODELS_DIR}/metadata.json")


if __name__ == "__main__":
    main()
