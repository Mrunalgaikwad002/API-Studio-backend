const path = require("path");
const dotenv = require("dotenv");

const ENV_PATH = path.resolve(__dirname, "../../.env");

dotenv.config({ path: ENV_PATH, override: true });

const requiredKeys = ["SUPABASE_URL", "SUPABASE_SERVICE_KEY"];

const missing = requiredKeys.filter((key) => !process.env[key]);

if (missing.length) {
  // eslint-disable-next-line no-console
  console.warn(
    `Missing environment variables: ${missing.join(
      ", ",
    )}. Supabase features might not work as expected.`,
  );
}

module.exports = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 5000),
  supabaseUrl: process.env.SUPABASE_URL ?? "",
  supabaseKey: process.env.SUPABASE_SERVICE_KEY ?? "",
  frontendUrl: process.env.FRONTEND_ORIGIN ?? "http://localhost:3000",
};

