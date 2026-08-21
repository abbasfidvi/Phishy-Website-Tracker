"""
preprocess.py
-------------
Loads the raw URL dataset, applies feature engineering to every URL,
cleans/deduplicates, balances the classes, and writes a model-ready
CSV to data/processed_features.csv.

Usage:
    python preprocess.py
"""

import pandas as pd
from feature_extraction import extract_features, FEATURE_NAMES

RAW_PATH = "data/raw_urldata.csv"
OUT_PATH = "data/processed_features.csv"

# Cap per-class rows so training stays fast on a laptop while still
# being a meaningfully large, balanced dataset.
MAX_PER_CLASS = 8000


def load_raw(path: str) -> pd.DataFrame:
    df = pd.read_csv(path)
    df = df[["url", "label"]].dropna()
    df["label"] = df["label"].str.strip().str.lower()
    df = df[df["label"].isin(["benign", "malicious"])]
    df["target"] = (df["label"] == "malicious").astype(int)
    return df


def balance_classes(df: pd.DataFrame, max_per_class: int) -> pd.DataFrame:
    benign = df[df["target"] == 0]
    malicious = df[df["target"] == 1]

    n = min(max_per_class, len(benign), len(malicious))
    benign_sample = benign.sample(n=n, random_state=42)
    malicious_sample = malicious.sample(n=n, random_state=42)

    balanced = pd.concat([benign_sample, malicious_sample]).sample(
        frac=1, random_state=42
    )
    return balanced.reset_index(drop=True)


def build_feature_matrix(df: pd.DataFrame) -> pd.DataFrame:
    rows = []
    for url in df["url"]:
        rows.append(extract_features(url))
    feat_df = pd.DataFrame(rows, columns=FEATURE_NAMES)
    feat_df["target"] = df["target"].values
    feat_df["url"] = df["url"].values
    return feat_df


def main():
    print("Loading raw dataset...")
    df = load_raw(RAW_PATH)
    print(f"  {len(df):,} labeled URLs ({df['target'].mean():.1%} malicious)")

    print(f"Balancing classes (max {MAX_PER_CLASS:,} per class)...")
    df = balance_classes(df, MAX_PER_CLASS)
    print(f"  Balanced set: {len(df):,} rows")

    print("Extracting features from every URL (this takes a minute)...")
    feat_df = build_feature_matrix(df)

    feat_df = feat_df.drop_duplicates(subset=FEATURE_NAMES + ["target"])
    print(f"  After de-dup: {len(feat_df):,} rows")

    feat_df.to_csv(OUT_PATH, index=False)
    print(f"Saved processed features -> {OUT_PATH}")
    print(feat_df["target"].value_counts())


if __name__ == "__main__":
    main()
