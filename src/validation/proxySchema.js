const { z } = require("zod");

const headerParamSchema = z.object({
  id: z.string().optional(),
  key: z.string().trim(),
  value: z.string(),
  enabled: z.boolean().optional().default(true),
});

const requestSchema = z.object({
  url: z.string().url({ message: "Valid URL is required" }),
  method: z
    .enum(["GET", "POST", "PUT", "DELETE", "PATCH"])
    .default("GET"),
  headers: z.array(headerParamSchema).default([]),
  params: z.array(headerParamSchema).default([]),
  body: z
    .union([z.string(), z.record(z.any())])
    .optional()
    .transform((val) => (typeof val === "string" ? val : JSON.stringify(val))),
  timeout: z.number().min(1000).max(30000).default(10000),
});

module.exports = {
  requestSchema,
};

