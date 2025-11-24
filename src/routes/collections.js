const express = require("express");
const {
  listCollections,
  createCollection,
  addCollectionItem,
} = require("../services/collectionsService");
const {
  createCollectionSchema,
  collectionIdParamSchema,
  addCollectionItemSchema,
} = require("../validation/collectionsSchema");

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

function respondWithValidationError(res, error) {
  return res.status(400).json({
    message: "Invalid request payload",
    issues: error.flatten(),
  });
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
    const collections = await listCollections({
      userId,
    });
    return res.json({ collections });
  } catch (error) {
    return next(decorateSupabaseError(error));
  }
});

router.post("/", async (req, res, next) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  const parsedBody = createCollectionSchema.safeParse(req.body);
  if (!parsedBody.success) {
    return respondWithValidationError(res, parsedBody.error);
  }

  try {
    const collection = await createCollection({
      ...parsedBody.data,
      userId: parsedBody.data.userId ?? userId,
    });
    return res.status(201).json({ collection });
  } catch (error) {
    return next(decorateSupabaseError(error));
  }
});

router.post("/:collectionId/items", async (req, res, next) => {
  const userId = ensureUserId(req, res);
  if (!userId) return;

  const parsedParams = collectionIdParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    return respondWithValidationError(res, parsedParams.error);
  }

  const parsedBody = addCollectionItemSchema.safeParse(req.body);
  if (!parsedBody.success) {
    return respondWithValidationError(res, parsedBody.error);
  }

  try {
    const item = await addCollectionItem(parsedParams.data.collectionId, {
      ...parsedBody.data,
      userId: parsedBody.data.userId ?? userId,
    });
    return res.status(201).json({ item });
  } catch (error) {
    return next(decorateSupabaseError(error));
  }
});

module.exports = router;


