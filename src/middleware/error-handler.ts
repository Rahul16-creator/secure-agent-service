import type { ErrorRequestHandler } from "express";

import { logger } from "../utils/logger.js";

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  void next;

  const isMalformedJson = error instanceof SyntaxError && "body" in error;
  const statusCode = isMalformedJson ? 400 : 500;

  logger.error(
    {
      requestId: req.id,
      statusCode,
      errorName: error instanceof Error ? error.name : "UnknownError",
    },
    "Request failed",
  );

  res.status(statusCode).json({
    error: statusCode === 400 ? "INVALID_REQUEST" : "INTERNAL_SERVER_ERROR",
    message: statusCode === 400 ? "The request is invalid." : "An unexpected error occurred.",
  });
};
