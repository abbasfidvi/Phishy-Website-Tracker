/**
 * featureExtractor.js
 * --------------------
 * JavaScript mirror of ml/feature_extraction.py.
 *
 * This is NOT used for the actual prediction (predictions call the
 * Python model directly via pythonBridge.js, which guarantees the
 * exact same feature values the model was trained on). It's provided
 * so the Node API can show live feature values in the UI instantly,
 * and so the feature logic is documented/testable on the JS side too.
 */

const SUSPICIOUS_WORDS = [
  "login", "verify", "account", "update", "secure", "banking",
  "confirm", "password", "signin", "security", "webscr", "ebayisapi",
  "paypal", "suspend", "billing", "invoice", "wallet", "urgent",
  "click", "alert",
];

const SHORTENING_SERVICES = [
  "bit.ly", "goo.gl", "tinyurl.com", "ow.ly", "t.co", "is.gd",
  "buff.ly", "adf.ly", "bit.do", "cutt.ly", "shorte.st", "rebrand.ly",
];

const IP_PATTERN = /^(?:(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d?\d)$/;

function shannonEntropy(s) {
  if (!s) return 0;
  const counts = {};
  for (const ch of s) counts[ch] = (counts[ch] || 0) + 1;
  const len = s.length;
  return -Object.values(counts).reduce((sum, c) => {
    const p = c / len;
    return sum + p * Math.log2(p);
  }, 0);
}

function extractFeatures(rawUrl) {
  const url = (rawUrl || "").trim();
  const parsable = /^\w+:\/\//.test(url) ? url : `http://${url}`;

  let parsed;
  try {
    parsed = new URL(parsable);
  } catch {
    parsed = new URL("http://invalid-url.local");
  }

  const hostname = parsed.hostname.toLowerCase();
  const path = parsed.pathname || "";
  const subdomainParts = hostname.split(".");
  const numSubdomains = Math.max(subdomainParts.length - 2, 0);
  const tld = subdomainParts.length > 1 ? subdomainParts[subdomainParts.length - 1] : "";

  const specialCharMatches = url.match(/[!*'();:@&=+$,%#]/g) || [];
  const digitCount = (url.match(/\d/g) || []).length;

  return {
    url_length: url.length,
    hostname_length: hostname.length,
    path_length: path.length,
    num_dots: (url.match(/\./g) || []).length,
    num_hyphens: (url.match(/-/g) || []).length,
    num_underscores: (url.match(/_/g) || []).length,
    num_slashes: (url.match(/\//g) || []).length,
    num_digits: digitCount,
    num_special_chars: specialCharMatches.length,
    num_subdomains: numSubdomains,
    num_params: (url.match(/=/g) || []).length + (url.match(/&/g) || []).length,
    has_ip: IP_PATTERN.test(hostname) ? 1 : 0,
    has_https: parsed.protocol === "https:" ? 1 : 0,
    has_at_symbol: url.includes("@") ? 1 : 0,
    has_double_slash_redirect: url.lastIndexOf("//") > 7 ? 1 : 0,
    is_shortened: SHORTENING_SERVICES.some((s) => hostname.includes(s)) ? 1 : 0,
    suspicious_word_count: SUSPICIOUS_WORDS.filter((w) => url.toLowerCase().includes(w)).length,
    digit_ratio: url.length ? digitCount / url.length : 0,
    tld_length: tld.length,
    url_entropy: Math.round(shannonEntropy(url) * 10000) / 10000,
  };
}

module.exports = { extractFeatures };
