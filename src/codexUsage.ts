import { execFile } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import type { UsageSnapshot } from "./types";

const execFileAsync = promisify(execFile);

export async function readCodexUsage(): Promise<UsageSnapshot> {
  const dbPath = join(homedir(), ".codex", "state_5.sqlite");
  const query = "select coalesce(sum(tokens_used), 0) from threads;";

  try {
    const { stdout } = await execFileAsync("sqlite3", [dbPath, query], {
      maxBuffer: 1024 * 1024
    });
    const totalTokens = Number.parseInt(stdout.trim(), 10);

    if (!Number.isFinite(totalTokens)) {
      throw new Error(`Unexpected sqlite output: ${stdout.trim()}`);
    }

    return {
      totalTokens,
      source: "codex"
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not read local Codex usage from ${dbPath}: ${message}`);
  }
}

export function readMockUsage(stateTotal: number, mockTokens: number): UsageSnapshot {
  return {
    totalTokens: stateTotal + Math.max(0, Math.floor(mockTokens)),
    source: "mock"
  };
}
