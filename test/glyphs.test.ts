import assert from "node:assert/strict";
import test from "node:test";
import { SHOP_ITEMS } from "../src/catalog";
import { colorVariantForSeed } from "../src/entities";
import { glyphForDirection, glyphPartsForDirection, mirrorGlyph } from "../src/glyphs";

function itemById(id: string) {
  const item = SHOP_ITEMS.find((candidate) => candidate.id === id);
  assert.ok(item, `${id} catalog item is missing`);
  return item;
}

test("mirrorGlyph swaps matching bracket and slash pairs", () => {
  assert.equal(mirrorGlyph("<\\___/>"), "<\\___/>");
  assert.equal(mirrorGlyph("<o|))><"), "><((|o>");
});

test("left-facing fish keep their chosen art when swimming left", () => {
  assert.equal(glyphForDirection(itemById("clownfish"), -1), "<o|))><");
  assert.equal(glyphForDirection(itemById("dolphin"), -1), "<'))^))><");
  assert.equal(glyphForDirection(itemById("shark"), -1), "<^)))><");
});

test("left-facing fish are mirrored when swimming right", () => {
  assert.equal(glyphForDirection(itemById("guppy"), 1), "><>");
  assert.equal(glyphForDirection(itemById("clownfish"), 1), "><((|o>");
  assert.equal(glyphForDirection(itemById("octopus"), 1), "~~(oOo)");
  assert.equal(glyphForDirection(itemById("whale"), 1), "><(oooO)ᕤ");
});

test("neutral animals keep stable art in both directions", () => {
  assert.equal(glyphForDirection(itemById("jellyfish"), -1), "{~^~}");
  assert.equal(glyphForDirection(itemById("jellyfish"), 1), "{~^~}");
  assert.equal(glyphForDirection(itemById("crab"), -1), "(\\/)oo(\\/)");
  assert.equal(glyphForDirection(itemById("crab"), 1), "(\\/)oo(\\/)");
});

test("styled glyph parts preserve the rendered direction text", () => {
  for (const item of SHOP_ITEMS.filter((candidate) => candidate.kind === "animal")) {
    assert.equal(glyphPartsForDirection(item, -1).map((part) => part.text).join(""), glyphForDirection(item, -1));
    assert.equal(glyphPartsForDirection(item, 1).map((part) => part.text).join(""), glyphForDirection(item, 1));
  }
});

test("animals render with multiple colors", () => {
  for (const item of SHOP_ITEMS.filter((candidate) => candidate.kind === "animal")) {
    const colors = new Set(glyphPartsForDirection(item, -1).map((part) => part.color));
    assert.ok(colors.size > 1, `${item.id} should use more than one color`);
  }
});

test("mirrored fish keep color accents aligned with their mirrored glyphs", () => {
  assert.deepEqual(
    glyphPartsForDirection(itemById("guppy"), 1),
    [
      { text: ">", color: "brightCyan" },
      { text: "<", color: "cyan" },
      { text: ">", color: "brightCyan" }
    ]
  );
});

test("guppies have random purchasable color variants", () => {
  const guppy = itemById("guppy");
  assert.deepEqual(guppy.colorVariants?.map((variant) => variant.id), ["pink", "yellow", "blue", "orange"]);
  assert.equal(colorVariantForSeed(guppy, 0), "pink");
  assert.equal(colorVariantForSeed(guppy, 0.25), "yellow");
  assert.equal(colorVariantForSeed(guppy, 0.5), "blue");
  assert.equal(colorVariantForSeed(guppy, 0.75), "orange");
});

test("guppy color variants alter rendered colors without changing the glyph", () => {
  const guppy = itemById("guppy");
  const pink = glyphPartsForDirection(guppy, -1, "pink");
  const yellow = glyphPartsForDirection(guppy, -1, "yellow");
  const blue = glyphPartsForDirection(guppy, -1, "blue");
  const orange = glyphPartsForDirection(guppy, -1, "orange");

  assert.equal(pink.map((part) => part.text).join(""), "<><");
  assert.notDeepEqual(pink, yellow);
  assert.notDeepEqual(yellow, blue);
  assert.notDeepEqual(blue, orange);
});

test("clownfish uses an orange-dominant palette", () => {
  const clownfish = itemById("clownfish");
  const colors = glyphPartsForDirection(clownfish, -1).map((part) => part.color);

  assert.equal(clownfish.color, "brightRed");
  assert.ok(colors.includes("brightRed"));
  assert.ok(colors.includes("yellow"));
  assert.ok(colors.includes("brightWhite"));
});

test("dolphin uses a turquoise palette", () => {
  const dolphin = itemById("dolphin");
  const colors = new Set(glyphPartsForDirection(dolphin, -1).map((part) => part.color));

  assert.equal(dolphin.color, 51);
  assert.ok(colors.has(51));
  assert.ok(colors.has(45));
  assert.equal(colors.has("blue"), false);
  assert.equal(colors.has("cyan"), false);
});

test("stingray uses a light blue palette", () => {
  const stingray = itemById("stingray");
  const colors = new Set(glyphPartsForDirection(stingray, -1).map((part) => part.color));

  assert.equal(stingray.color, 153);
  assert.ok(colors.has(153));
  assert.ok(colors.has(117));
  assert.equal(colors.has("blue"), false);
});

test("axolotl uses hot pink and turquoise", () => {
  const axolotl = itemById("axolotl");
  const colors = new Set(glyphPartsForDirection(axolotl, -1).map((part) => part.color));

  assert.equal(axolotl.color, 199);
  assert.ok(colors.has(199));
  assert.ok(colors.has(198));
  assert.ok(colors.has(51));
  assert.ok(colors.has(45));
});

test("octopus uses a burgundy palette", () => {
  const octopus = itemById("octopus");
  const colors = new Set(glyphPartsForDirection(octopus, -1).map((part) => part.color));

  assert.equal(octopus.color, 125);
  assert.ok(colors.has(125));
  assert.ok(colors.has(126));
  assert.ok(colors.has(89));
  assert.ok(colors.has("brightWhite"));
});
