import { getCatalogItem, STARTER_FISH_ID } from "./catalog";
import type { AquariumEntity, CatalogItem } from "./types";

export function createEntity(item: CatalogItem, width: number, height: number): AquariumEntity {
  const seed = Math.random();
  const floorY = Math.max(4, height - 3);
  const swimHeight = Math.max(5, height - 8);
  const motion = item.motion ?? (item.kind === "animal" ? "swim" : "still");
  const x = randomInt(2, Math.max(3, width - item.width - 1));
  const y =
    motion === "swim"
      ? randomInt(3, Math.max(4, Math.min(height - 4, swimHeight)))
      : floorY;

  return {
    id: `${item.id}-${Date.now()}-${Math.floor(seed * 1_000_000)}`,
    catalogId: item.id,
    kind: item.kind,
    x,
    y,
    direction: seed > 0.5 ? 1 : -1,
    speed: speedForMotion(motion, seed),
    seed,
    ...entityColorVariant(item, seed),
    purchasedAt: new Date().toISOString()
  };
}

export function createStarterFish(totalTokens: number): AquariumEntity {
  const starter = getCatalogItem("guppy");
  if (!starter) {
    throw new Error("Starter fish catalog entry is missing.");
  }

  return {
    id: STARTER_FISH_ID,
    catalogId: starter.id,
    kind: "animal",
    x: 10,
    y: 6,
    direction: 1,
    speed: 0.45,
    seed: (totalTokens % 997) / 997,
    ...entityColorVariant(starter, (totalTokens % 997) / 997),
    purchasedAt: new Date().toISOString()
  };
}

export function colorVariantForSeed(item: CatalogItem, seed: number): string | undefined {
  if (!item.colorVariants?.length) {
    return undefined;
  }

  const normalizedSeed = Math.abs(seed % 1);
  const index = Math.min(item.colorVariants.length - 1, Math.floor(normalizedSeed * item.colorVariants.length));
  return item.colorVariants[index]?.id;
}

function entityColorVariant(item: CatalogItem, seed: number): { colorVariant?: string } {
  const colorVariant = colorVariantForSeed(item, seed);
  return colorVariant ? { colorVariant } : {};
}

function randomInt(min: number, max: number): number {
  if (max <= min) {
    return min;
  }

  return Math.floor(min + Math.random() * (max - min + 1));
}

function speedForMotion(motion: CatalogItem["motion"], seed: number): number {
  if (motion === "still") {
    return 0;
  }

  if (motion === "crawl") {
    return 0.08 + seed * 0.18;
  }

  return 0.25 + seed * 0.75;
}
