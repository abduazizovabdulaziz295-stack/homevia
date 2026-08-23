import app from "./app";
import { env } from "./config/env";
import { connectDB } from "./config/db";
import { initBot } from "./bot/bot";

async function main() {
  await connectDB();
  initBot();

  app.listen(env.port, () => {
    console.log(`[server] HOMEVIA API listening on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error("[server] Fatal startup error:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("[server] Unhandled rejection:", reason);
});
