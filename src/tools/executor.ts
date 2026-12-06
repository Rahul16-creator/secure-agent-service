
import { logger } from "../utils/logger.js";

import { findWorkspace } from "../repositories/workspaces.repository.js";
import { createConfirmation } from "../security/confirmations.js";
import {
  deleteWorkspaceArgsSchema,
  searchWorkspacesArgsSchema,
  searchWorkspacesTool,
} from "./registry.js";

import type { AuthenticatedUser } from "../security/jwt.js";

interface ExecuteToolInput {
  toolName: string;
  args: Record<string, unknown>;
  user: AuthenticatedUser;
}

export interface ToolExecutionResult {
  toolName: string;
  status: "executed" | "denied" | "failed";
  output: string;
}

const MAX_ARGUMENT_LENGTH = 5000;

export async function executeTool({
  toolName,
  args,
  user,
}: ExecuteToolInput): Promise<ToolExecutionResult> {
  try {
    const argsLength = JSON.stringify(args).length;

    if (argsLength > MAX_ARGUMENT_LENGTH) {
      return {
        toolName,
        status: "denied",
        output: "Tool arguments are too large.",
      };
    }

    if (toolName === "delete_workspace") {
      if (user.role !== "admin") {
        logger.warn(
          {
            userId: user.userId,
            toolName,
            reason: "insufficient_role",
          },
          "Tool execution denied",
        );

        return {
          toolName,
          status: "denied",
          output: "Only administrators can delete workspaces.",
        };
      }

      const parsedDelete = deleteWorkspaceArgsSchema.safeParse(args);
      if (!parsedDelete.success) {
        return {
          toolName,
          status: "denied",
          output: "A valid workspace ID is required.",
        };
      }
      const workspaceId = parsedDelete.data.workspaceId;

      const workspace = findWorkspace(workspaceId);
      if (!workspace || workspace.status === "deleted") {
        return {
          toolName,
          status: "failed",
          output: "Workspace does not exist or is already deleted.",
        };
      }

      const approval = createConfirmation(user.userId, workspaceId);
      return {
        toolName,
        status: "denied",
        output: JSON.stringify({
          confirmationRequired: true,
          workspaceId,
          ...approval,
          message: "Confirm deletion with a separate authenticated request.",
        }),
      };
    }

    if (toolName === "search_workspaces") {
      const parsedSearch = searchWorkspacesArgsSchema.safeParse(args);
      if (!parsedSearch.success) {
        return {
          toolName,
          status: "denied",
          output: "Valid workspace search arguments are required.",
        };
      }

      return {
        toolName,
        status: "executed",
        output: await searchWorkspacesTool.invoke(parsedSearch.data),
      };
    }

    return {
      toolName,
      status: "denied",
      output: "Unknown tools are not allowed.",
    };
  } catch {
    logger.error(
      { userId: user.userId, toolName },
      "Tool execution failed",
    );

    return {
      toolName,
      status: "failed",
      output: "The tool could not be executed.",
    };
  }
}
