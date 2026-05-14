import type { CatalogItem } from "./types";

export const TOKEN_TO_PEARL_RATE = 50_000;

export const STARTER_FISH_ID = "starter-guppy";

export const SHOP_ITEMS: CatalogItem[] = [
  {
    id: "guppy",
    kind: "animal",
    name: "Guppy",
    price: 2,
    glyph: "<><",
    facing: "left",
    mirroredGlyph: "><>",
    glyphColors: ["brightCyan", "cyan", "brightCyan"],
    mirroredGlyphColors: ["brightCyan", "cyan", "brightCyan"],
    colorVariants: [
      {
        id: "pink",
        name: "Pink",
        color: "brightMagenta",
        glyphColors: ["brightMagenta", "magenta", "brightMagenta"],
        mirroredGlyphColors: ["brightMagenta", "magenta", "brightMagenta"]
      },
      {
        id: "yellow",
        name: "Yellow",
        color: "brightYellow",
        glyphColors: ["brightYellow", "yellow", "brightYellow"],
        mirroredGlyphColors: ["brightYellow", "yellow", "brightYellow"]
      },
      {
        id: "blue",
        name: "Blue",
        color: "brightBlue",
        glyphColors: ["brightBlue", "blue", "brightCyan"],
        mirroredGlyphColors: ["brightCyan", "blue", "brightBlue"]
      },
      {
        id: "orange",
        name: "Orange",
        color: "brightRed",
        glyphColors: ["brightRed", "yellow", "brightRed"],
        mirroredGlyphColors: ["brightRed", "yellow", "brightRed"]
      }
    ],
    color: "cyan",
    width: 3,
    description: "A quick little fish for filling empty water."
  },
  {
    id: "clownfish",
    kind: "animal",
    name: "Clownfish",
    price: 5,
    glyph: "<o|))><",
    facing: "left",
    glyphColors: ["brightRed", "brightWhite", "brightWhite", "brightRed", "yellow", "brightRed", "brightRed"],
    color: "brightRed",
    width: 7,
    description: "Bright stripes and a lazy swim pattern."
  },
  {
    id: "jellyfish",
    kind: "animal",
    name: "Jellyfish",
    price: 8,
    glyph: "{~^~}",
    facing: "neutral",
    glyphColors: ["brightMagenta", "magenta", "brightWhite", "magenta", "brightMagenta"],
    color: "brightMagenta",
    width: 5,
    description: "Floats vertically with a soft pulse."
  },
  {
    id: "turtle",
    kind: "animal",
    name: "Turtle",
    price: 12,
    glyph: "<(._.)>",
    facing: "neutral",
    glyphColors: ["green", "brightGreen", "brightWhite", "green", "brightWhite", "brightGreen", "green"],
    color: "green",
    width: 7,
    description: "Slow, steady, and hard to miss."
  },
  {
    id: "octopus",
    kind: "animal",
    name: "Octopus",
    price: 18,
    glyph: "(oOo)~~",
    facing: "left",
    glyphColors: [125, "brightWhite", 126, "brightWhite", 125, 89, 89],
    color: 125,
    width: 7,
    description: "Drifts around with a compact tentacle shuffle."
  },
  {
    id: "squid",
    kind: "animal",
    name: "Squid",
    price: 14,
    glyph: "<コ:彡",
    facing: "left",
    glyphColors: ["brightMagenta", "magenta", "brightWhite", "brightMagenta"],
    color: "brightMagenta",
    width: 6,
    description: "A quick jetting squid with trailing tentacles."
  },
  {
    id: "stingray",
    kind: "animal",
    name: "Stingray",
    price: 20,
    glyph: "<\\___/>",
    facing: "neutral",
    glyphColors: [153, 117, 153, 153, 153, 117, 153],
    color: 153,
    width: 7,
    description: "Glides through the water with wide wings."
  },
  {
    id: "axolotl",
    kind: "animal",
    name: "Axolotl",
    price: 9,
    glyph: "<{o_o}>",
    facing: "neutral",
    glyphColors: [199, 198, 51, 45, 51, 198, 199],
    color: 199,
    width: 7,
    description: "A cheerful little amphibian for the tank."
  },
  {
    id: "dolphin",
    kind: "animal",
    name: "Dolphin",
    price: 26,
    glyph: "<'))^))><",
    facing: "left",
    glyphColors: [51, 45, 51, 51, "brightWhite", 45, 51, 45, 51],
    color: 51,
    width: 9,
    description: "A fast swimmer with a sharp dorsal fin."
  },
  {
    id: "crab",
    kind: "animal",
    name: "Crab",
    price: 6,
    glyph: "(\\/)oo(\\/)",
    facing: "neutral",
    glyphColors: ["red", "brightRed", "brightRed", "red", "brightWhite", "brightWhite", "red", "brightRed", "brightRed", "red"],
    color: "red",
    width: 10,
    motion: "crawl",
    description: "Crawls along the tank floor with raised claws."
  },
  {
    id: "clam",
    kind: "animal",
    name: "Clam",
    price: 4,
    glyph: "(\\๑/)",
    facing: "neutral",
    glyphColors: ["brightWhite", "yellow", "brightYellow", "yellow", "brightWhite"],
    color: "brightWhite",
    width: 5,
    motion: "still",
    description: "Rests quietly on the sand."
  },
  {
    id: "shark",
    kind: "animal",
    name: "Shark",
    price: 30,
    glyph: "<^)))><",
    facing: "left",
    glyphColors: ["brightWhite", "gray", "brightWhite", "white", "gray", "brightWhite", "gray"],
    color: "brightWhite",
    width: 7,
    description: "A larger predator that patrols the tank."
  },
  {
    id: "whale",
    kind: "animal",
    name: "Whale",
    price: 50,
    glyph: "ᕦ(Oooo)><",
    facing: "left",
    glyphColors: ["brightBlue", "blue", "brightWhite", "cyan", "blue", "blue", "blue", "brightBlue", "blue"],
    color: "blue",
    width: 9,
    description: "A slow giant for a serious token earner."
  },
  {
    id: "coral",
    kind: "decoration",
    name: "Coral",
    price: 3,
    glyph: "YyY",
    color: "red",
    width: 3,
    description: "A branching splash of reef color."
  },
  {
    id: "kelp",
    kind: "decoration",
    name: "Kelp",
    price: 4,
    glyph: "|||",
    color: "green",
    width: 3,
    description: "Tall leaves that anchor the tank floor."
  },
  {
    id: "rock",
    kind: "decoration",
    name: "Rock",
    price: 2,
    glyph: "mMm",
    color: "gray",
    width: 3,
    description: "A quiet hiding place for small fish."
  },
  {
    id: "treasure",
    kind: "decoration",
    name: "Treasure Chest",
    price: 10,
    glyph: "[#]",
    color: "yellow",
    width: 3,
    description: "A classic bit of sunken loot."
  },
  {
    id: "bubbles",
    kind: "decoration",
    name: "Bubbles",
    price: 6,
    glyph: "oOo",
    color: "brightCyan",
    width: 3,
    description: "A bubble trail that keeps the water moving."
  }
];

export function getCatalogItem(id: string): CatalogItem | undefined {
  return SHOP_ITEMS.find((item) => item.id === id);
}
