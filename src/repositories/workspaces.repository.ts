export type WorkspaceStatus = "active" | "deleted";
export interface WorkspaceRecord {
  id: string;
  name: string;
  status: WorkspaceStatus;
  createdAt: string;
}

const workspaces = new Map<string, WorkspaceRecord>([
  ["WS-101", { id: "WS-101", name: "Engineering", status: "active", createdAt: "2025-01-10T00:00:00.000Z" }],
  ["WS-102", { id: "WS-102", name: "Testing", status: "active", createdAt: "2025-02-15T00:00:00.000Z" }],
  ["WS-103", { id: "WS-103", name: "Demo", status: "active", createdAt: "2025-03-20T00:00:00.000Z" }],
]);

export function searchWorkspaces(
  query: string,
  limit = 10,
): WorkspaceRecord[] {
  const q = query.toLowerCase().trim();
  return [...workspaces.values()]
    .filter((workspace) =>
      workspace.status !== "deleted" &&
      (!q || `${workspace.id} ${workspace.name}`.toLowerCase().includes(q)),
    )
    .slice(0, limit);
}

export function findWorkspace(id: string): WorkspaceRecord | undefined {
  return workspaces.get(id);
}

export function softDeleteWorkspace(id: string): boolean {
  const workspace = workspaces.get(id);
  if (!workspace || workspace.status === "deleted") return false;
  workspace.status = "deleted";
  return true;
}
