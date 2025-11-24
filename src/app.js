const express = require("express");
const cors = require("cors");
const { frontendUrl } = require("./config/env");
const proxyRouter = require("./routes/proxy");
const healthRouter = require("./routes/health");
const collectionsRouter = require("./routes/collections");
const historyRouter = require("./routes/history");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  }),
);
app.use(express.json({ limit: "2mb" }));

app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    message: "API Studio backend is running. Try /health or POST /proxy.",
  });
});

app.use("/health", healthRouter);
app.use("/proxy", proxyRouter);
app.use("/collections", collectionsRouter);
app.use("/history", historyRouter);

app.use(errorHandler);

module.exports = app;

