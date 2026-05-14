import type { AquariumEntity, CatalogItem, TerminalColor } from "./types";

export interface StyledGlyphPart {
  text: string;
  color: TerminalColor;
}

const MIRROR_CHARS = new Map<string, string>([
  ["<", ">"],
  [">", "<"],
  ["(", ")"],
  [")", "("],
  ["[", "]"],
  ["]", "["],
  ["{", "}"],
  ["}", "{"],
  ["/", "\\"],
  ["\\", "/"],
  ["ᕦ", "ᕤ"],
  ["ᕤ", "ᕦ"]
]);

export function glyphForDirection(item: CatalogItem, direction: AquariumEntity["direction"]): string {
  return glyphRenderPlan(item, direction).glyph;
}

export function glyphPartsForDirection(
  item: CatalogItem,
  direction: AquariumEntity["direction"],
  colorVariant?: string
): StyledGlyphPart[] {
  const plan = glyphRenderPlan(item, direction, colorVariant);
  return colorizeGlyph(plan.glyph, plan.colors, plan.color);
}

export function glyphDisplayWidth(glyph: string): number {
  return splitGraphemes(glyph).reduce((width, segment) => width + segmentWidth(segment), 0);
}

function glyphRenderPlan(
  item: CatalogItem,
  direction: AquariumEntity["direction"],
  colorVariant?: string
): { glyph: string; colors?: TerminalColor[]; color: TerminalColor } {
  const palette = colorPaletteForVariant(item, colorVariant);

  if (item.kind !== "animal" || item.facing === "neutral") {
    return {
      glyph: item.glyph,
      colors: palette.glyphColors,
      color: palette.color
    };
  }

  const defaultFacing = item.facing ?? "left";
  const targetFacing = direction === -1 ? "left" : "right";
  if (defaultFacing === targetFacing) {
    return {
      glyph: item.glyph,
      colors: palette.glyphColors,
      color: palette.color
    };
  }

  return {
    glyph: item.mirroredGlyph ?? mirrorGlyph(item.glyph),
    colors: palette.mirroredGlyphColors ?? palette.glyphColors?.slice().reverse(),
    color: palette.color
  };
}

function colorPaletteForVariant(
  item: CatalogItem,
  colorVariant: string | undefined
): { color: TerminalColor; glyphColors?: TerminalColor[]; mirroredGlyphColors?: TerminalColor[] } {
  const variant = item.colorVariants?.find((candidate) => candidate.id === colorVariant);
  return {
    color: variant?.color ?? item.color,
    glyphColors: variant?.glyphColors ?? item.glyphColors,
    mirroredGlyphColors: variant?.mirroredGlyphColors ?? item.mirroredGlyphColors
  };
}

export function mirrorGlyph(glyph: string): string {
  return splitGraphemes(glyph).reverse().map(mirrorSegment).join("");
}

function mirrorSegment(segment: string): string {
  return Array.from(segment, (character) => MIRROR_CHARS.get(character) ?? character).join("");
}

function colorizeGlyph(glyph: string, colors: TerminalColor[] | undefined, fallbackColor: TerminalColor): StyledGlyphPart[] {
  const segments = splitGraphemes(glyph);
  const parts: StyledGlyphPart[] = [];

  for (let index = 0; index < segments.length; index += 1) {
    const color = colors?.[index] ?? fallbackColor;
    const previous = parts.at(-1);
    if (previous?.color === color) {
      previous.text += segments[index];
    } else {
      parts.push({ text: segments[index], color });
    }
  }

  return parts;
}

function segmentWidth(segment: string): number {
  let width = 0;
  for (const character of Array.from(segment)) {
    width += characterWidth(character);
  }

  return Math.max(1, width);
}

function characterWidth(character: string): number {
  const codePoint = character.codePointAt(0) ?? 0;
  if (isCombiningMark(codePoint)) {
    return 0;
  }

  return isWideCharacter(codePoint) ? 2 : 1;
}

function isCombiningMark(codePoint: number): boolean {
  return (
    (codePoint >= 0x0300 && codePoint <= 0x036f) ||
    (codePoint >= 0x1ab0 && codePoint <= 0x1aff) ||
    (codePoint >= 0x1dc0 && codePoint <= 0x1dff) ||
    (codePoint >= 0x20d0 && codePoint <= 0x20ff) ||
    (codePoint >= 0xfe20 && codePoint <= 0xfe2f)
  );
}

function isWideCharacter(codePoint: number): boolean {
  return (
    (codePoint >= 0x1100 && codePoint <= 0x115f) ||
    codePoint === 0x2329 ||
    codePoint === 0x232a ||
    (codePoint >= 0x2e80 && codePoint <= 0xa4cf) ||
    (codePoint >= 0xac00 && codePoint <= 0xd7a3) ||
    (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
    (codePoint >= 0xfe10 && codePoint <= 0xfe19) ||
    (codePoint >= 0xfe30 && codePoint <= 0xfe6f) ||
    (codePoint >= 0xff00 && codePoint <= 0xff60) ||
    (codePoint >= 0xffe0 && codePoint <= 0xffe6)
  );
}

function splitGraphemes(value: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(value), ({ segment }) => segment);
  }

  return Array.from(value);
}
