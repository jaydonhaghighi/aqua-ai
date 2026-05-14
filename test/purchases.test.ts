import assert from "node:assert/strict";
import test from "node:test";
import { SHOP_ITEMS } from "../src/catalog";
import { buyItem, canAfford } from "../src/economy";
import { createDefaultState } from "../src/state";

test("purchase deducts item price", () => {
  const item = SHOP_ITEMS.find((candidate) => candidate.id === "guppy");
  assert.ok(item);

  const state = {
    ...createDefaultState(0),
    pearlBalance: item!.price
  };

  assert.equal(canAfford(state, item!), true);
  const next = buyItem(state, item!);

  assert.equal(next.pearlBalance, 0);
});

test("purchase fails when balance is too low", () => {
  const item = SHOP_ITEMS.find((candidate) => candidate.id === "whale");
  assert.ok(item);

  const state = {
    ...createDefaultState(0),
    pearlBalance: item!.price - 1
  };

  assert.equal(canAfford(state, item!), false);
  assert.throws(() => buyItem(state, item!), /Not enough pearls/);
});
