import axios from "axios";
import * as cheerio from "cheerio";

export async function fetchHTML(url) {
  try {
    const response = await axios.get(url, {
      timeout: 7000,
      maxRedirects: 5,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"
      }
    });

    return response.data;
  } catch (error) {
    console.log("Fetch failed:", error.message);
    return null;
  }
}

export function analyzeHTML(html, scannedURL) {
  let score = 0;
  const reasons = [];

  if (!html) {
    return {
      score: 15,
      reasons: ["Could not analyze HTML"]
    };
  }

  const $ = cheerio.load(html);
  const scannedHost = new URL(scannedURL).hostname;

  if ($("input[type='password']").length > 0) {
    score += 15;
    reasons.push("Login form detected");
  }

  $("form").each((i, el) => {
    const action = $(el).attr("action");

    if (!action) {
      score += 10;
      reasons.push("Empty form action");
      return;
    }

    try {
      const actionURL = new URL(action, scannedURL);
      if (actionURL.hostname !== scannedHost) {
        score += 15;
        reasons.push("Form submits to another domain");
      }
    } catch {
      score += 10;
      reasons.push("Invalid form action");
    }
  });

  const hiddenCount = $("input[type='hidden']").length;
  if (hiddenCount > 3) {
    score += 10;
    reasons.push("Many hidden inputs");
  }

  if ($("iframe").length > 0) {
    score += 10;
    reasons.push("Uses iframe");
  }

  let externalScriptCount = 0;
  $("script").each((i, el) => {
    const src = $(el).attr("src");
    if (src && src.startsWith("http")) {
      externalScriptCount += 1;
    }
  });

  if (externalScriptCount > 4) {
    score += 10;
    reasons.push("Many external scripts");
  }

  return { score, reasons };
}
