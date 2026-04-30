import axios from "axios";

export async function checkBlacklist(url) {
  const details = {
    provider: "URLhaus",
    listed: false,
    queryStatus: "unavailable",
    threat: null
  };

  try {
    const body = new URLSearchParams({ url });

    const response = await axios.post("https://urlhaus-api.abuse.ch/v1/url/", body, {
      timeout: 7000,
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });

    const data = response.data;
    details.queryStatus = data.query_status || "unknown";
    details.listed = details.queryStatus === "ok";
    details.threat = data.threat || data.url_status || null;

    if (details.listed) {
      return {
        score: 70,
        reasons: ["URL appears on a malware blacklist"],
        listed: true,
        details
      };
    }

    return { score: 0, reasons: [], listed: false, details };
  } catch {
    details.queryStatus = "failed";
    return {
      score: 5,
      reasons: ["Blacklist check unavailable"],
      listed: false,
      details
    };
  }
}
