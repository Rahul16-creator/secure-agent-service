import express from "express";
import helmet from "helmet";

import { seedUsers } from "./repositories/users.repository.js";
import authRoutes from "./routes/auth.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import healthRoutes from "./routes/health.routes.js";
import { errorHandler } from "./middleware/error-handler.js";
import { httpLogger } from "./utils/http-logger.js";

const app = express();
await seedUsers();

app.use((helmet as unknown as () => express.RequestHandler)());
app.use(express.json({ limit: "10kb" }));
app.use(httpLogger);

app.use("/api", healthRoutes, authRoutes, chatRoutes);
app.use(errorHandler);
export default app;
