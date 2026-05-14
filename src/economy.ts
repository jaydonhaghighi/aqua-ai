import { TOKEN_TO_PEARL_RATE } from "./catalog";
import type { AquariumState, CatalogItem, CreditResult } from "./types";

export function applyUsageCredit(
  state: AquariumState,
  totalTokens: number,
  rate = TOKEN_TO_PEARL_RATE
): CreditResult {
  const postBaselineTokens = Math.max(0, totalTokens - state.tokenBaseline);
  const uncreditedTokens = Math.max(0, postBaselineTokens - state.creditedTokens);
  const newPearls = Math.floor(uncreditedTokens / rate);
  const newCreditedTokens = newPearls * rate;
  const nextState: AquariumState = {
    ...state,
    creditedTokens: state.creditedTokens + newCreditedTokens,
    pearlBalance: state.pearlBalance + newPearls
  };

  return {
    state: nextState,
    newPearls,
    newCreditedTokens,
    unconvertedTokens: Math.max(0, postBaselineTokens - nextState.creditedTokens)
  };
}

export function canAfford(state: AquariumState, item: CatalogItem): boolean {
  return state.pearlBalance >= item.price;
}

export function buyItem(state: AquariumState, item: CatalogItem): AquariumState {
  if (!canAfford(state, item)) {
    throw new Error(`Not enough pearls for ${item.name}.`);
  }

  return {
    ...state,
    pearlBalance: state.pearlBalance - item.price
  };
}
