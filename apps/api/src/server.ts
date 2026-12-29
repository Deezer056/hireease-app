import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";

const env = loadEnv(process.env);

const server = createApp().listen(env.PORT, (error) => {
  if (error) {
    console.error(`API could not start on port ${env.PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`API running on http://localhost:${env.PORT}`);
});

// Hosts send SIGTERM before replacing a server. Finish open requests first.
process.on("SIGTERM", () => server.close());
