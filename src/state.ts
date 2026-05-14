import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { getCatalogItem } from "./catalog";
import { colorVariantForSeed, createStarterFish } from "./entities";
import { STATE_SCHEMA_VERSION, type AquariumEntity, type AquariumState } from "./types";

export const STATE_DIR = ".aqua";
export const STATE_FILE = join(STATE_DIR, "state.json");

export async function loadState(projectRoot: string, currentTotalTokens: number): Promise<AquariumState> {
  const statePath = join(projectRoot, STATE_FILE);

  try {
    const raw = await readFile(statePath, "utf8");
    const parsed = JSON.parse(raw);
    return normalizeState(parsed, currentTotalTokens);
  } catch (error) {
    if (isMissingFile(error)) {
      return createDefaultState(currentTotalTokens);
    }

    await backupBadState(statePath);
    return createDefaultState(currentTotalTokens);
  }
}

export async function saveState(projectRoot: string, state: AquariumState): Promise<void> {
  const statePath = join(projectRoot, STATE_FILE);
  await mkdir(dirname(statePath), { recursive: true });
  await writeFile(statePath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

export function createDefaultState(currentTotalTokens: number): AquariumState {
  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    tokenBaseline: currentTotalTokens,
    creditedTokens: 0,
    pearlBalance: 0,
    entities: [createStarterFish(currentTotalTokens)]
  };
}

function normalizeState(value: unknown, currentTotalTokens: number): AquariumState {
  if (!isRecord(value) || value.schemaVersion !== STATE_SCHEMA_VERSION) {
    return createDefaultState(currentTotalTokens);
  }

  const entities = Array.isArray(value.entities)
    ? value.entities.map(normalizeEntity).filter((entity): entity is AquariumEntity => entity !== undefined)
    : [createStarterFish(currentTotalTokens)];

  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    tokenBaseline: readNonNegativeInteger(value.tokenBaseline, currentTotalTokens),
    creditedTokens: readNonNegativeInteger(value.creditedTokens, 0),
    pearlBalance: readNonNegativeInteger(value.pearlBalance, 0),
    entities: entities.length > 0 ? entities : [createStarterFish(currentTotalTokens)]
  };
}

async function backupBadState(statePath: string): Promise<void> {
  const backupPath = `${statePath}.bad-${Date.now()}`;
  try {
    await rename(statePath, backupPath);
  } catch {
    // Loading should recover even if the backup cannot be written.
  }
}

function readNonNegativeInteger(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : fallback;
}

function normalizeEntity(value: unknown): AquariumEntity | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const { id, catalogId, kind, x, y, direction, speed, seed, purchasedAt } = value;

  if (
    typeof id !== "string" ||
    typeof catalogId !== "string" ||
    (kind !== "animal" && kind !== "decoration") ||
    typeof x !== "number" ||
    typeof y !== "number" ||
    (direction !== -1 && direction !== 1) ||
    typeof speed !== "number" ||
    typeof seed !== "number" ||
    typeof purchasedAt !== "string"
  ) {
    return undefined;
  }

  const item = getCatalogItem(catalogId);
  const existingColorVariant = typeof value.colorVariant === "string" ? value.colorVariant : undefined;
  const colorVariant = existingColorVariant ?? (item ? colorVariantForSeed(item, seed) : undefined);

  return {
    id,
    catalogId,
    kind,
    x,
    y,
    direction,
    speed,
    seed,
    ...(colorVariant ? { colorVariant } : {}),
    purchasedAt
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMissingFile(error: unknown): boolean {
  return isRecord(error) && error.code === "ENOENT";
}
