export function normalizeURL(input) {
  const trimmedURL = String(input || "").trim();

  if (!trimmedURL) {
    throw new Error("URL is required");
  }

  // Users often type domains without a protocol. HTTPS is the safest default.
  if (!/^https?:\/\//i.test(trimmedURL)) {
    return `https://${trimmedURL}`;
  }

  return trimmedURL;
}

export function analyzeURL(url) {
  let score = 0;
  const reasons = [];

  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();

    if (url.length > 75) {
      score += 10;
      reasons.push("Long URL");
    }

    if (/^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
      score += 25;
      reasons.push("Uses IP address");
    }

    const subdomainCount = hostname.split(".").length - 2;
    if (subdomainCount > 2) {
      score += 10;
      reasons.push("Too many subdomains");
    }

    const keywords = ["login", "verify", "secure", "account", "update", "bank", "wallet"];
    keywords.forEach((keyword) => {
      if (url.toLowerCase().includes(keyword)) {
        score += 5;
        reasons.push(`Keyword: ${keyword}`);
      }
    });

    if (hostname.includes("-")) {
      score += 5;
      reasons.push("Hyphen in domain");
    }

    if (parsed.protocol !== "https:") {
      score += 15;
      reasons.push("Not HTTPS");
    }

    const suspiciousTLDs = [".xyz", ".top", ".tk", ".ml", ".gq", ".cf"];
    if (suspiciousTLDs.some((tld) => hostname.endsWith(tld))) {
      score += 10;
      reasons.push("Suspicious domain extension");
    }

    if (/@/.test(parsed.href.replace(`${parsed.protocol}//`, ""))) {
      score += 20;
      reasons.push("URL contains @ symbol");
    }
  } catch {
    score += 20;
    reasons.push("Invalid URL format");
  }

  return { score, reasons };
}
