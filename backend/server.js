const express = require("express");
const cors = require("cors");
const path = require("path");
const credentialRoutes = require("./routes/credentialRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve uploaded PDFs statically if needed for inline preview
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Academic Credential Backend", port: PORT });
});

app.use("/api/credentials", credentialRoutes);

// Global error handler (including Multer file filter/size errors)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(400).json({ error: err.message || "Unexpected server error" });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://127.0.0.1:${PORT}`);
});
