const express = require("express");
const {
  listHistory,
  clearHistory,
} = require("../services/historyService");

const router = express.Router();

function ensureUserId(req, res) {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    res.status(401).json({
      message: "Authentication required",
    });
    return null;
  }
  return userId;
}

function decorateSupabaseError(error) {
  if (error.message?.includes("Supabase credentials are missing")) {
    error.status = 503;
  }
  return error;
}

router.get("/", async (req, res, next) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  try {
    const history = await listHistory({ userId });
    return res.json({ history });
  } catch (error) {
    return next(decorateSupabaseError(error));
  }
});

router.delete("/", async (req, res, next) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  try {
    const deleted = await clearHistory({ userId });
    return res.json({ deleted });
  } catch (error) {
    return next(decorateSupabaseError(error));
  }
});

module.exports = router;


