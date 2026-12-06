import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { searchWorkspaces } from "../repositories/workspaces.repository.js";

export const deleteWorkspaceArgsSchema = z.object({
  workspaceId: z
    .string()
    .trim()
    .regex(/^WS-\d{3,}$/, "Invalid workspace ID format"),
});

export const searchWorkspacesArgsSchema = z.object({
  query: z
    .string()
    .trim()
    .max(200)
    .refine(
      (query) => !/(^|[\\/])\.\.([\\/]|$)/.test(query),
      "Path traversal patterns are not allowed",
    )
    .describe(
      "Workspace name or ID to search for. Use an empty string to list all workspaces.",
    ),
});

export const deleteWorkspaceTool = tool(
  async () => "Deletion requires a separate confirmation request.",
  {
    name: "delete_workspace",
    description:
      "Request deletion of a workspace by its ID. Use this tool when an administrator asks to delete a workspace. This tool only requests deletion confirmation; it never deletes records directly. The backend enforces administrator permissions.",
    schema: deleteWorkspaceArgsSchema,
  },
);

export const searchWorkspacesTool = tool(
  async ({ query }) =>
    JSON.stringify({
      query,
      results: searchWorkspaces(query, 10),
    }),
  {
    name: "search_workspaces",
    description:
      "Search workspaces by name or ID. Deleted workspaces are excluded.",
    schema: searchWorkspacesArgsSchema,
  },
);

export const agentTools = [searchWorkspacesTool, deleteWorkspaceTool];
