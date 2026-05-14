import assert from "node:assert/strict";
import test from "node:test";
import { SHOP_ITEMS } from "../src/catalog";

test("selected ocean animals are present with chosen glyphs", () => {
  const glyphById = new Map(SHOP_ITEMS.map((item) => [item.id, item.glyph]));

  assert.equal(glyphById.get("guppy"), "<><");
  assert.equal(glyphById.get("clownfish"), "<o|))><");
  assert.equal(glyphById.get("jellyfish"), "{~^~}");
  assert.equal(glyphById.get("turtle"), "<(._.)>");
  assert.equal(glyphById.get("octopus"), "(oOo)~~");
  assert.equal(glyphById.get("squid"), "<コ:彡");
  assert.equal(glyphById.get("stingray"), "<\\___/>");
  assert.equal(glyphById.get("axolotl"), "<{o_o}>");
  assert.equal(glyphById.get("dolphin"), "<'))^))><");
  assert.equal(glyphById.get("crab"), "(\\/)oo(\\/)");
  assert.equal(glyphById.get("clam"), "(\\๑/)");
  assert.equal(glyphById.get("shark"), "<^)))><");
  assert.equal(glyphById.get("whale"), "ᕦ(Oooo)><");
});
