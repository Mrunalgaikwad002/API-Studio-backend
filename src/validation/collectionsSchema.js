const { z } = require("zod");

const keyValueRowSchema = z.object({
  id: z.string().optional(),
  key: z.string().optional(),
  value: z.string().optional(),
  enabled: z.boolean().optional(),
});

const requestPayloadSchema = z.object({
  url: z.string().url(),
  method: z
    .string()
    .min(1)
    .max(10)
    .transform((value) => value.toUpperCase()),
  headers: z.array(keyValueRowSchema).optional(),
  params: z.array(keyValueRowSchema).optional(),
  body: z.union([z.string(), z.null()]).optional(),
});

const createCollectionSchema = z.object({
  name: z
    .string({
      required_error: "Collection name is required",
    })
    .min(1)
    .max(120),
  userId: z.string().uuid().optional(),
});

const collectionIdParamSchema = z.object({
  collectionId: z.string().uuid({
    message: "collectionId must be a valid UUID",
  }),
});

const addCollectionItemSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  request: requestPayloadSchema,
  userId: z.string().uuid().optional(),
});

module.exports = {
  createCollectionSchema,
  collectionIdParamSchema,
  addCollectionItemSchema,
};


