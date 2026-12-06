
import type { Request, Response } from "express";
import { z } from "zod";

import { runAgent } from "../agent/chat.service.js";
import { logger } from "../utils/logger.js";
import { consumeConfirmation } from "../security/confirmations.js";
import {
  findWorkspace,
  softDeleteWorkspace,
} from "../repositories/workspaces.repository.js";

const workspaceIdSchema = z
  .string()
  .trim()
  .regex(/^WS-\d{3,}$/, "Invalid workspace ID format");

const chatRequestSchema = z.object({
  message: z.string().trim().max(4000).default(""),

  confirmation: z
    .object({
      token: z.string().min(32).max(200),
      workspaceId: workspaceIdSchema,
    })
    .optional(),
});

export async function chatController(
  req: Request,
  res: Response,
): Promise<void> {
  const parsed = chatRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      error: "INVALID_REQUEST",
      message: "Please provide a valid message and confirmation.",
    });
    return;
  }

  if (!req.user) {
    res.status(401).json({
      error: "UNAUTHORIZED",
      message: "Authentication is required.",
    });
    return;
  }

  if (parsed.data.confirmation) {
    const { token, workspaceId } = parsed.data.confirmation;
    const user = req.user;

    if (user.role !== "admin") {
      res.status(403).json({
        error: "FORBIDDEN",
        message: "Only administrators can delete workspaces.",
      });
      return;
    }

    const valid = consumeConfirmation(token, user.userId, workspaceId);

    if (!valid || findWorkspace(workspaceId)?.status !== "active") {
      res.status(400).json({
        error: "INVALID_CONFIRMATION",
        message:
          "Confirmation is invalid, expired, already used, or does not match an active workspace.",
      });
      return;
    }

    softDeleteWorkspace(workspaceId);

    res.status(200).json({
      answer: `Workspace ${workspaceId} was marked as deleted successfully.`,
      toolCalls: [
        {
          toolName: "delete_workspace",
          status: "executed",
          output: JSON.stringify({
            success: true,
            workspaceId,
          }),
        },
      ],
    });

    return;
  }

  if (!parsed.data.message) {
    res.status(400).json({
      error: "INVALID_REQUEST",
      message: "A message is required unless confirming a deletion.",
    });
    return;
  }

  try {
    const result = await runAgent({
      message: parsed.data.message,
      user: req.user,
    });

    res.status(200).json({
      answer: result.answer,
      toolCalls: result.toolCalls,
    });
  } catch (error) {
    const errorCode =
      error instanceof Error ? error.message : "UNKNOWN_ERROR";

    if (errorCode === "LLM_PROVIDER_NOT_CONFIGURED") {
      res.status(503).json({
        error: "LLM_UNAVAILABLE",
        message: "The AI service is not configured.",
      });
      return;
    }

    if (errorCode === "LLM_TIMEOUT") {
      res.status(504).json({
        error: "AGENT_TIMEOUT",
        message: "The assistant took too long to respond.",
      });
      return;
    }

    logger.error(
      {
        userId: req.user.userId,
        errorName: error instanceof Error ? error.name : "UnknownError",
      },
      "Chat request failed",
    );

    res.status(502).json({
      error: "AGENT_EXECUTION_FAILED",
      message: "The assistant could not complete your request.",
    });
  }
}
