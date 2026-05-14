export const STATE_SCHEMA_VERSION = 1;

export type CatalogKind = "animal" | "decoration";
export type TerminalColor = string | number;

export interface GlyphColorVariant {
  id: string;
  name: string;
  color: TerminalColor;
  glyphColors: TerminalColor[];
  mirroredGlyphColors?: TerminalColor[];
}

export interface CatalogItem {
  id: string;
  kind: CatalogKind;
  name: string;
  price: number;
  glyph: string;
  facing?: "left" | "right" | "neutral";
  mirroredGlyph?: string;
  glyphColors?: TerminalColor[];
  mirroredGlyphColors?: TerminalColor[];
  colorVariants?: GlyphColorVariant[];
  color: TerminalColor;
  width: number;
  motion?: "swim" | "crawl" | "still";
  description: string;
}

export interface AquariumEntity {
  id: string;
  catalogId: string;
  kind: CatalogKind;
  x: number;
  y: number;
  direction: -1 | 1;
  speed: number;
  seed: number;
  colorVariant?: string;
  purchasedAt: string;
}

export interface AquariumState {
  schemaVersion: typeof STATE_SCHEMA_VERSION;
  tokenBaseline: number;
  creditedTokens: number;
  pearlBalance: number;
  entities: AquariumEntity[];
}

export interface UsageSnapshot {
  totalTokens: number;
  source: "codex" | "mock";
}

export interface CreditResult {
  state: AquariumState;
  newPearls: number;
  newCreditedTokens: number;
  unconvertedTokens: number;
}
