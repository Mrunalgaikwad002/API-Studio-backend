const express = require("express");
const { requestSchema } = require("../validation/proxySchema");
const { forwardRequest } = require("../services/proxyService");
const { recordHistoryEntry } = require("../services/historyService");

const router = express.Router();

router.post("/", async (req, res, next) => {
  const startTime = Date.now();
  const userId = req.headers["x-user-id"];

  try {
    const parseResult = requestSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        message: "Invalid payload",
        issues: parseResult.error.flatten(),
      });
    }

    const response = await forwardRequest(parseResult.data);

    if (userId) {
      recordHistoryEntry({
        userId,
        request: parseResult.data,
        response,
        duration: Date.now() - startTime,
      }).catch((error) => {
        // eslint-disable-next-line no-console
        console.warn("Failed to record history entry", error.message);
      });
    }

    return res.json(response);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

