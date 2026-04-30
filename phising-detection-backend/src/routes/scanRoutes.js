import express from "express";
import { getScanHistory, getScans, scanURL } from "../controllers/scanControllers.js";

const router = express.Router();

// POST /api/scan scans one URL and saves the result.
router.post("/scan", scanURL);

// GET /api/scans returns the last 10 scans for the dashboard.
router.get("/scans", getScans);

// GET /api/history keeps older extension/dashboard code working.
router.get("/history", getScanHistory);

export default router;
