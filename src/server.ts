import { env } from "./config/env.js";
import app from "./app.js";
import { logger } from "./utils/logger.js";

const server = app.listen(env.PORT, () => {
  logger.info(
    {
      event: "server_started",
      port: env.PORT,
    },
    "Server started successfully"
  );
});

function shutdown(signal: string): void {
  logger.info({ event: "server_shutdown_started", signal });

  server.close((error) => {
    if (error) {
      logger.error(
        { err: error, event: "server_shutdown_error" },
        "Error during server shutdown"
      );
      process.exitCode = 1;
      return;
    }

    logger.info({ event: "server_shutdown_complete" });
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
