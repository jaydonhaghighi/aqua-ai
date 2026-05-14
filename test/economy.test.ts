import assert from "node:assert/strict";
import test from "node:test";
import { TOKEN_TO_PEARL_RATE } from "../src/catalog";
import { applyUsageCredit } from "../src/economy";
import { createDefaultState } from "../src/state";

test("first-run baseline does not mint pearls", () => {
  const state = createDefaultState(1_000_000);
  const result = applyUsageCredit(state, 1_000_000);

  assert.equal(result.newPearls, 0);
  assert.equal(result.state.pearlBalance, 0);
  assert.equal(result.state.creditedTokens, 0);
});

test("new tokens convert to pearls at the configured rate", () => {
  const state = createDefaultState(1_000_000);
  const result = applyUsageCredit(state, 1_000_000 + TOKEN_TO_PEARL_RATE * 2 + 5_500);

  assert.equal(result.newPearls, 2);
  assert.equal(result.newCreditedTokens, TOKEN_TO_PEARL_RATE * 2);
  assert.equal(result.state.pearlBalance, 2);
  assert.equal(result.unconvertedTokens, 5_500);
});

test("refreshing same usage does not double-credit pearls", () => {
  const state = createDefaultState(1_000_000);
  const usageTotal = 1_000_000 + TOKEN_TO_PEARL_RATE * 2 + 5_000;
  const first = applyUsageCredit(state, usageTotal).state;
  const second = applyUsageCredit(first, usageTotal);

  assert.equal(first.pearlBalance, 2);
  assert.equal(second.newPearls, 0);
  assert.equal(second.state.pearlBalance, 2);
  assert.equal(second.unconvertedTokens, 5_000);
});

test("unconverted remainder carries forward into later credits", () => {
  const state = createDefaultState(1_000_000);
  const first = applyUsageCredit(state, 1_000_000 + TOKEN_TO_PEARL_RATE / 2).state;
  const second = applyUsageCredit(first, 1_000_000 + TOKEN_TO_PEARL_RATE);

  assert.equal(first.pearlBalance, 0);
  assert.equal(second.newPearls, 1);
  assert.equal(second.state.pearlBalance, 1);
  assert.equal(second.unconvertedTokens, 0);
});
