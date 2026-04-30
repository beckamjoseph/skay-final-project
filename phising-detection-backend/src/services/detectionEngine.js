import { checkBlacklist } from "./blacklistChecker.js";
import { analyzeDomain } from "./domainAnalyzer.js";
import { fetchHTML, analyzeHTML } from "./htmlAnalyzer.js";
import { analyzeURL, normalizeURL } from "./urlAnalyzer.js";

export async function detectPhishing(url) {
  const normalizedURL = normalizeURL(url);

  const [html, domainResult, blacklistResult] = await Promise.all([
    fetchHTML(normalizedURL),
    analyzeDomain(normalizedURL),
    checkBlacklist(normalizedURL)
  ]);

  const urlResult = analyzeURL(normalizedURL);
  const htmlResult = analyzeHTML(html, normalizedURL);

  // Keep each category from overpowering the final result.
  const urlScore = Math.min(urlResult.score, 50);
  const htmlScore = Math.min(htmlResult.score, 35);
  const domainScore = Math.min(domainResult.score, 25);
  const blacklistScore = blacklistResult.listed ? 70 : Math.min(blacklistResult.score, 15);

  const totalScore = Math.min(urlScore + htmlScore + domainScore + blacklistScore, 100);

  let status;
  if (totalScore >= 60) status = "phishing";
  else if (totalScore >= 30) status = "suspicious";
  else status = "safe";

  const trustScore = Math.max(0, 100 - totalScore);
  const confidence = totalScore >= 70 || totalScore <= 15 ? "high" : totalScore >= 35 ? "medium" : "low";

  return {
    normalizedURL,
    riskScore: totalScore,
    trustScore,
    status,
    confidence,
    breakdown: {
      urlScore,
      htmlScore,
      domainScore,
      blacklistScore
    },
    domain: domainResult.details,
    blacklist: blacklistResult.details,
    reasons: [
      ...new Set([
        ...urlResult.reasons,
        ...htmlResult.reasons,
        ...domainResult.reasons,
        ...blacklistResult.reasons
      ])
    ]
  };
}
