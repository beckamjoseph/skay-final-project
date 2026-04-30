import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../../data");
const scansFile = path.join(dataDir, "scans.json");

function setupStorage() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(scansFile)) {
    fs.writeFileSync(scansFile, "[]", "utf8");
  }
}

function readScans() {
  setupStorage();

  try {
    const fileContent = fs.readFileSync(scansFile, "utf8");
    const scans = JSON.parse(fileContent);
    return Array.isArray(scans) ? scans : [];
  } catch {
    return [];
  }
}

function writeScans(scans) {
  setupStorage();
  fs.writeFileSync(scansFile, JSON.stringify(scans, null, 2), "utf8");
}

export function saveScan(url, result) {
  const scan = {
    url,
    riskScore: result.riskScore,
    status: result.status,
    confidence: result.confidence,
    timestamp: new Date().toISOString()
  };

  const scans = readScans();
  scans.push(scan);
  writeScans(scans);

  return scan;
}

export function getRecentScans(limit = 10) {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);

  return readScans()
    .slice()
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, safeLimit);
}
