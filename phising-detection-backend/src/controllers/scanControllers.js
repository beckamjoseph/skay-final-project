import { detectPhishing } from "../services/detectionEngine.js";
import { getRecentScans, saveScan } from "../services/historyStore.js";

export const scanURL = async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  try {
    const result = await detectPhishing(url);
    const savedScan = saveScan(url, result);

    res.json({ url, timestamp: savedScan.timestamp, ...result });
  } catch (error) {
    res.status(500).json({
      error: "Detection failed",
      details: error.message
    });
  }
};

export const getScans = (req, res) => {
  res.json({ scans: getRecentScans(10) });
};

export const getScanHistory = (req, res) => {
  const limit = Number(req.query.limit) || 10;
  res.json({ history: getRecentScans(limit) });
};
