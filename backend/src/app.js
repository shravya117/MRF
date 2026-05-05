const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/auth");
const gpRoutes = require("./routes/gp");
const mrfRoutes = require("./routes/mrf");
const zpRoutes = require("./routes/zp");
const complaintRoutes = require("./routes/complaints");
const { notFound, errorHandler } = require("./middleware/error-handler");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "wms-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/gp", gpRoutes);
app.use("/api/mrf", mrfRoutes);
app.use("/api/zp", zpRoutes);
app.use("/api/complaints", complaintRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = { app };
