import axios from "axios";
import net from "node:net";

function getRegisteredDomain(hostname) {
  const parts = hostname.toLowerCase().split(".").filter(Boolean);

  if (parts.length <= 2) {
    return parts.join(".");
  }

  // Handles common second-level country domains such as example.co.uk.
  const secondLevelTLDs = ["co", "com", "org", "net", "edu", "gov"];
  const lastThree = parts.slice(-3);
  if (lastThree[2].length === 2 && secondLevelTLDs.includes(lastThree[1])) {
    return lastThree.join(".");
  }

  return parts.slice(-2).join(".");
}

function findEventDate(events, actions) {
  const event = events?.find((item) =>
    item.eventAction && actions.includes(item.eventAction.toLowerCase())
  );

  return event?.eventDate || null;
}

export async function analyzeDomain(url) {
  let score = 0;
  const reasons = [];
  const parsedURL = new URL(url);
  const hostname = parsedURL.hostname;
  const domainName = getRegisteredDomain(hostname);

  const details = {
    domain: domainName,
    createdAt: null,
    ageDays: null,
    registrar: null,
    source: "rdap"
  };

  if (hostname === "localhost" || net.isIP(hostname)) {
    details.domain = hostname;
    details.source = "skipped";
    return { score, reasons, details };
  }

  try {
    const response = await axios.get(`https://rdap.org/domain/${domainName}`, {
      timeout: 7000,
      headers: { Accept: "application/rdap+json, application/json" }
    });

    const data = response.data;
    const createdAt = findEventDate(data.events, ["registration", "domain registration"]);

    details.createdAt = createdAt;
    details.registrar = data.entities?.[0]?.vcardArray?.[1]?.find((row) => row[0] === "fn")?.[3] || null;

    if (createdAt) {
      const ageMs = Date.now() - new Date(createdAt).getTime();
      details.ageDays = Math.max(0, Math.floor(ageMs / 86400000));

      if (details.ageDays < 30) {
        score += 20;
        reasons.push("Domain is less than 30 days old");
      } else if (details.ageDays < 180) {
        score += 10;
        reasons.push("Domain is newer than 6 months");
      }
    } else {
      score += 5;
      reasons.push("Domain age unavailable");
    }
  } catch {
    score += 5;
    reasons.push("Domain age check unavailable");
    details.source = "unavailable";
  }

  return { score, reasons, details };
}
