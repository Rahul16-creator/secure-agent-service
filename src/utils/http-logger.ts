import { randomUUID } from "node:crypto";
import type { Request } from "express";
import { pinoHttp } from "pino-http";
import { logger } from "./logger.js";

export const httpLogger = pinoHttp({
  logger,
  genReqId: () => randomUUID(),
  serializers: {
    req(req) {
      return { id: req.id, method: req.method, url: req.url };
    },
  },
  customProps: (req: Request) => ({
    requestId: req.id,
  }),
});
