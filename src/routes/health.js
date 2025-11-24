const express = require("express");
const { nodeEnv } = require("../config/env");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    status: "ok",
    environment: nodeEnv,
    timestamp: Date.now(),
  });
});

module.exports = router;

