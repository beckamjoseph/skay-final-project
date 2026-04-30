import express from "express";
import cors from "cors";
import scanRoutes from "./routes/scanRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", scanRoutes);

app.get("/", (req, res) => {
  res.send("Phishing Detection API running...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
