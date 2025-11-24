const app = require("./app");
const { port } = require("./config/env");
const { verifySupabaseConnection } = require("./libs/supabase");

async function bootstrap() {
  const supabaseHealthy = await verifySupabaseConnection();
  if (!supabaseHealthy) {
    // eslint-disable-next-line no-console
    console.warn("Supabase connection skipped or failed. Proceeding without DB.");
  }

  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`API Studio backend running on http://localhost:${port}`);
  });
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start backend:", err);
  process.exit(1);
});

