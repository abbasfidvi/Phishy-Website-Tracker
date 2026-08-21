"""
feature_extraction.py
----------------------
Extracts lexical & structural features from a raw URL string.

No live network calls (DNS/WHOIS/SSL) are used on purpose: this keeps
feature extraction fast, deterministic, and reproducible both offline
(training) and online (real-time prediction from the Node.js API).

The same 20 features are re-implemented in JavaScript in
backend/ml_bridge/featureExtractor.js so training and inference stay
in sync.
"""

import re
import math
from urllib.parse import urlparse
from collections import Counter

SUSPICIOUS_WORDS = [
    "login", "verify", "account", "update", "secure", "banking",
    "confirm", "password", "signin", "security", "webscr", "ebayisapi",
    "paypal", "suspend", "billing", "invoice", "wallet", "urgent",
    "click", "alert",
]

SHORTENING_SERVICES = [
    "bit.ly", "goo.gl", "tinyurl.com", "ow.ly", "t.co", "is.gd",
    "buff.ly", "adf.ly", "bit.do", "cutt.ly", "shorte.st", "rebrand.ly",
]

FEATURE_NAMES = [
    "url_length",
    "hostname_length",
    "path_length",
    "num_dots",
    "num_hyphens",
    "num_underscores",
    "num_slashes",
    "num_digits",
    "num_special_chars",
    "num_subdomains",
    "num_params",
    "has_ip",
    "has_https",
    "has_at_symbol",
    "has_double_slash_redirect",
    "is_shortened",
    "suspicious_word_count",
    "digit_ratio",
    "tld_length",
    "url_entropy",
]

IP_PATTERN = re.compile(
    r"^(?:(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d?\d)$"
)


def _shannon_entropy(s: str) -> float:
    if not s:
        return 0.0
    counts = Counter(s)
    length = len(s)
    return -sum((c / length) * math.log2(c / length) for c in counts.values())


def extract_features(url: str) -> dict:
    """Extract a fixed-order dict of numeric features from a raw URL string."""
    url = (url or "").strip()

    # Ensure a scheme so urlparse behaves consistently
    parsable = url if re.match(r"^\w+://", url) else "http://" + url

    parsed = urlparse(parsable)
    hostname = parsed.netloc.split("@")[-1].split(":")[0].lower()
    path = parsed.path or ""

    subdomain_parts = hostname.split(".")
    num_subdomains = max(len(subdomain_parts) - 2, 0)

    tld = subdomain_parts[-1] if len(subdomain_parts) > 1 else ""

    features = {
        "url_length": len(url),
        "hostname_length": len(hostname),
        "path_length": len(path),
        "num_dots": url.count("."),
        "num_hyphens": url.count("-"),
        "num_underscores": url.count("_"),
        "num_slashes": url.count("/"),
        "num_digits": sum(c.isdigit() for c in url),
        "num_special_chars": len(re.findall(r"[!*'();:@&=+$,%#]", url)),
        "num_subdomains": num_subdomains,
        "num_params": url.count("=") + url.count("&"),
        "has_ip": int(bool(IP_PATTERN.match(hostname))),
        "has_https": int(parsed.scheme == "https"),
        "has_at_symbol": int("@" in url),
        "has_double_slash_redirect": int(url.rfind("//") > 7),
        "is_shortened": int(any(s in hostname for s in SHORTENING_SERVICES)),
        "suspicious_word_count": sum(
            1 for w in SUSPICIOUS_WORDS if w in url.lower()
        ),
        "digit_ratio": (sum(c.isdigit() for c in url) / len(url)) if url else 0.0,
        "tld_length": len(tld),
        "url_entropy": round(_shannon_entropy(url), 4),
    }
    return features


def extract_features_vector(url: str) -> list:
    """Same as extract_features but returns values in FEATURE_NAMES order."""
    f = extract_features(url)
    return [f[name] for name in FEATURE_NAMES]


if __name__ == "__main__":
    samples = [
        "https://www.google.com",
        "http://paypal-secure-login.verify-account.tk/signin?user=1&redirect=//evil.com",
        "http://192.168.1.1/wp-admin/login.php",
        "https://bit.ly/3xYzAbc",
    ]
    for s in samples:
        print(s)
        print(extract_features(s))
        print()
