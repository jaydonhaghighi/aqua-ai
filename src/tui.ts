import terminalKit = require("terminal-kit");
import { SHOP_ITEMS, TOKEN_TO_PEARL_RATE, getCatalogItem } from "./catalog";
import { readCodexUsage, readMockUsage } from "./codexUsage";
import { applyUsageCredit, buyItem } from "./economy";
import { createEntity } from "./entities";
import { glyphDisplayWidth, glyphPartsForDirection } from "./glyphs";
import { loadState, saveState } from "./state";
import type { AquariumState, TerminalColor, UsageSnapshot } from "./types";

interface TuiOptions {
  projectRoot: string;
  mockTokens?: number;
}

interface StatusMessage {
  text: string;
  expiresAt: number;
}

interface RenderSurface {
  screen: any;
  width: number;
  height: number;
}

interface TextAttr {
  color?: TerminalColor;
  bgColor?: TerminalColor;
  bold?: boolean;
  defaultColor?: boolean;
  bgDefaultColor?: boolean;
}

const term = terminalKit.terminal;
const DEFAULT_ATTR: TextAttr = { defaultColor: true, bgDefaultColor: true };

export async function runAquarium(options: TuiOptions): Promise<void> {
  let initialUsage = await readInitialUsage(options);
  let state = await loadState(options.projectRoot, initialUsage.totalTokens);
  let usage = options.mockTokens === undefined ? initialUsage : readMockUsage(state.tokenBaseline + state.creditedTokens, options.mockTokens);
  let selectedShopIndex = 0;
  let shopOpen = false;
  let paused = false;
  let lastFrame = Date.now();
  let surface: RenderSurface;
  let status: StatusMessage = {
    text: `Usage source: ${usage.source}. Press s for shop, r to refresh, q to quit.`,
    expiresAt: Date.now() + 5000
  };

  state = await refreshUsage(options, state, usage);
  await saveState(options.projectRoot, state);

  term.fullscreen(true);
  term.hideCursor(true);
  term.grabInput({ mouse: "button" });
  term.clear();
  surface = createSurface();
  parkCursor(surface);

  const cleanup = async (): Promise<void> => {
    clearInterval(frameTimer);
    term.grabInput(false);
    term.hideCursor(false);
    term.fullscreen(false);
    term.styleReset();
    term.clear();
    await saveState(options.projectRoot, state);
  };

  const quit = async (): Promise<void> => {
    await cleanup();
    process.exit(0);
  };

  term.on("key", async (name: string) => {
    if (name === "CTRL_C" || name === "q") {
      await quit();
      return;
    }

    if (name === "s") {
      shopOpen = true;
      setStatus("Shop opened. Use arrows and Enter.");
      return;
    }

    if (name === "ESCAPE") {
      shopOpen = false;
      setStatus("Shop closed.");
      return;
    }

    if (name === "p") {
      paused = !paused;
      setStatus(paused ? "Paused." : "Swimming resumed.");
      return;
    }

    if (name === "r") {
      try {
        usage = await currentUsage(options, state);
        state = await refreshUsage(options, state, usage);
        await saveState(options.projectRoot, state);
      } catch (error) {
        setStatus(errorMessage(error));
      }
      return;
    }

    if (!shopOpen) {
      return;
    }

    if (name === "UP") {
      selectedShopIndex = wrap(selectedShopIndex - 1, SHOP_ITEMS.length);
      return;
    }

    if (name === "DOWN") {
      selectedShopIndex = wrap(selectedShopIndex + 1, SHOP_ITEMS.length);
      return;
    }

    if (name === "ENTER" || name === "KP_ENTER") {
      const item = SHOP_ITEMS[selectedShopIndex];
      try {
        state = buyItem(state, item);
        state.entities.push(createEntity(item, term.width, term.height));
        await saveState(options.projectRoot, state);
        setStatus(`Bought ${item.name} for ${item.price} pearls.`);
      } catch (error) {
        setStatus(errorMessage(error));
      }
    }
  });

  const frameTimer = setInterval(() => {
    const now = Date.now();
    const deltaMs = now - lastFrame;
    lastFrame = now;

    if (!paused) {
      stepEntities(state, term.width, term.height, deltaMs);
    }

    surface = ensureSurface(surface);
    render(state, usage, {
      shopOpen,
      selectedShopIndex,
      paused,
      status: status.expiresAt > now ? status.text : ""
    }, surface);
    surface.screen.draw({ delta: true });
    parkCursor(surface);
  }, 80);

  function setStatus(text: string): void {
    status = {
      text,
      expiresAt: Date.now() + 5000
    };
  }
}

function createSurface(): RenderSurface {
  const width = Math.max(1, term.width || 80);
  const height = Math.max(1, term.height || 24);

  return {
    screen: new terminalKit.ScreenBuffer({ dst: term, width, height }),
    width,
    height
  };
}

function ensureSurface(surface: RenderSurface): RenderSurface {
  const width = Math.max(1, term.width || 80);
  const height = Math.max(1, term.height || 24);

  if (surface.width === width && surface.height === height) {
    return surface;
  }

  term.clear();
  const nextSurface = createSurface();
  parkCursor(nextSurface);
  return nextSurface;
}

function parkCursor(surface: RenderSurface): void {
  term.hideCursor(true);
  term.moveTo(surface.width, surface.height);
  term.hideCursor(true);
}

async function readInitialUsage(options: TuiOptions): Promise<UsageSnapshot> {
  if (options.mockTokens !== undefined) {
    return {
      totalTokens: 0,
      source: "mock"
    };
  }

  return readCodexUsage();
}

async function currentUsage(options: TuiOptions, state: AquariumState): Promise<UsageSnapshot> {
  if (options.mockTokens !== undefined) {
    return readMockUsage(state.tokenBaseline + state.creditedTokens, options.mockTokens);
  }

  return readCodexUsage();
}

async function refreshUsage(options: TuiOptions, state: AquariumState, usage: UsageSnapshot): Promise<AquariumState> {
  const result = applyUsageCredit(state, usage.totalTokens);
  if (result.newPearls > 0) {
    return result.state;
  }

  return state;
}

function stepEntities(state: AquariumState, width: number, height: number, deltaMs: number): void {
  for (const entity of state.entities) {
    if (entity.kind !== "animal") {
      continue;
    }

    const item = getCatalogItem(entity.catalogId);
    const entityWidth = item?.width ?? 3;
    const motion = item?.motion ?? "swim";
    entity.x += entity.direction * entity.speed * (deltaMs / 120);

    if (motion === "swim") {
      const wave = Math.sin(Date.now() / 700 + entity.seed * 10);
      entity.y += wave * 0.015;
    } else {
      entity.y = Math.max(3, height - 4);
    }

    if (entity.x <= 2) {
      entity.x = 2;
      entity.direction = 1;
    }

    if (entity.x >= width - entityWidth - 1) {
      entity.x = Math.max(2, width - entityWidth - 1);
      entity.direction = -1;
    }

    if (motion === "swim") {
      entity.y = clamp(entity.y, 3, Math.max(3, height - 5));
    }
  }
}

function render(
  state: AquariumState,
  usage: UsageSnapshot,
  ui: { shopOpen: boolean; selectedShopIndex: number; paused: boolean; status: string },
  surface: RenderSurface
): void {
  const width = surface.width;
  const height = surface.height;
  const sandY = height - 3;
  const postBaseline = Math.max(0, usage.totalTokens - state.tokenBaseline);
  const unconverted = Math.max(0, postBaseline - state.creditedTokens);

  surface.screen.fill({ attr: DEFAULT_ATTR });

  if (width < 40 || height < 16) {
    put(surface, 1, 1, "Terminal too small for Aqua AI.", { color: "brightYellow" });
    return;
  }

  drawBox(surface, 1, 1, width, height, "Aqua AI");
  drawHeader(surface, state, usage, unconverted, ui.paused, width);
  drawWater(surface, width, height);
  drawEntities(surface, state, sandY, height);
  drawFooter(surface, width, height, ui.status);

  if (ui.shopOpen) {
    drawShop(surface, state, ui.selectedShopIndex, width, height);
  }
}

function drawHeader(
  surface: RenderSurface,
  state: AquariumState,
  usage: UsageSnapshot,
  unconverted: number,
  paused: boolean,
  width: number
): void {
  const label = ` Pearls: ${state.pearlBalance} | Tokens: ${usage.totalTokens.toLocaleString()} | ${unconverted.toLocaleString()}/${TOKEN_TO_PEARL_RATE.toLocaleString()} to next pearl | ${usage.source}${paused ? " | paused" : ""} `;
  put(surface, 3, 2, truncate(label, width - 4), { color: "brightCyan" });
}

function drawWater(surface: RenderSurface, width: number, height: number): void {
  const tick = Math.floor(Date.now() / 250);
  for (let y = 4; y < height - 3; y += 2) {
    const offset = (tick + y) % 9;
    for (let x = 3 + offset; x < width - 2; x += 18) {
      put(surface, x, y, "~", { color: "cyan" });
    }
  }

  put(surface, 2, height - 3, ".".repeat(Math.max(0, width - 2)), { color: "yellow" });
}

function drawEntities(surface: RenderSurface, state: AquariumState, sandY: number, height: number): void {
  for (const entity of state.entities) {
    const item = getCatalogItem(entity.catalogId);
    if (!item) {
      continue;
    }

    const x = Math.max(2, Math.floor(entity.x));
    const motion = item.motion ?? (entity.kind === "animal" ? "swim" : "still");
    const y =
      entity.kind === "decoration"
        ? Math.min(height - 2, sandY + 1)
        : motion !== "swim"
          ? Math.max(3, sandY - 1)
          : Math.max(3, Math.floor(entity.y));
    putGlyph(surface, x, y, glyphPartsForDirection(item, entity.direction, entity.colorVariant));
  }
}

function drawFooter(surface: RenderSurface, width: number, height: number, status: string): void {
  const controls = " q quit | s shop | r refresh | p pause | Esc close ";
  put(surface, 3, height - 1, truncate(status || controls, width - 4), { color: "gray" });
}

function drawShop(surface: RenderSurface, state: AquariumState, selectedIndex: number, width: number, height: number): void {
  const shopWidth = Math.min(62, width - 6);
  const shopHeight = Math.min(SHOP_ITEMS.length + 7, height - 4);
  const left = Math.max(2, Math.floor((width - shopWidth) / 2));
  const top = Math.max(2, Math.floor((height - shopHeight) / 2));
  drawBox(surface, left, top, shopWidth, shopHeight, "Shop");

  put(surface, left + 2, top + 2, `Balance: ${state.pearlBalance} pearls`, { color: "brightWhite" });

  const listHeight = Math.max(1, shopHeight - 6);
  const maxStartIndex = Math.max(0, SHOP_ITEMS.length - listHeight);
  const startIndex = clamp(selectedIndex - Math.floor(listHeight / 2), 0, maxStartIndex);
  const visibleItems = SHOP_ITEMS.slice(startIndex, startIndex + listHeight);
  for (let i = 0; i < visibleItems.length; i += 1) {
    const item = visibleItems[i];
    const itemIndex = startIndex + i;
    const row = top + 4 + i;
    const selected = itemIndex === selectedIndex;
    const affordable = state.pearlBalance >= item.price;

    if (selected) {
      put(surface, left + 2, row, ">", { color: "black", bgColor: "cyan" });
    } else {
      put(surface, left + 2, row, " ");
    }

    const line = `${item.name.padEnd(15)} ${String(item.price).padStart(3)} pearls  ${item.description}`;
    if (!affordable) {
      put(surface, left + 4, row, truncate(line, shopWidth - 7), { color: "gray" });
    } else if (selected) {
      put(surface, left + 4, row, truncate(line, shopWidth - 7), { color: "brightWhite" });
    } else {
      put(surface, left + 4, row, truncate(line, shopWidth - 7), { color: "white" });
    }
  }

  const rangeText =
    SHOP_ITEMS.length > listHeight
      ? `Showing ${startIndex + 1}-${startIndex + visibleItems.length} of ${SHOP_ITEMS.length}`
      : "Enter buy | arrows select | Esc close";
  put(surface, left + 2, top + shopHeight - 2, rangeText, { color: "gray" });
}

function drawBox(surface: RenderSurface, left: number, top: number, width: number, height: number, title: string): void {
  const horizontal = "-".repeat(Math.max(0, width - 2));
  put(surface, left, top, `+${horizontal}+`, { color: "brightBlue" });

  for (let y = top + 1; y < top + height - 1; y += 1) {
    put(surface, left, y, "|", { color: "brightBlue" });
    put(surface, left + width - 1, y, "|", { color: "brightBlue" });
  }

  put(surface, left, top + height - 1, `+${horizontal}+`, { color: "brightBlue" });
  put(surface, left + 2, top, ` ${title} `, { color: "brightWhite" });
}

function put(surface: RenderSurface, x: number, y: number, text: string, attr: TextAttr = DEFAULT_ATTR): void {
  if (x > surface.width || y > surface.height || y < 1 || !text) {
    return;
  }

  surface.screen.put(
    {
      x: Math.max(0, x - 1),
      y: Math.max(0, y - 1),
      attr
    },
    text
  );
}

function putGlyph(surface: RenderSurface, x: number, y: number, parts: Array<{ text: string; color: TerminalColor }>): void {
  let offset = 0;
  for (const part of parts) {
    put(surface, x + offset, y, part.text, { color: part.color });
    offset += glyphDisplayWidth(part.text);
  }
}

function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, Math.max(0, maxLength - 1))}…`;
}

function wrap(value: number, length: number): number {
  return ((value % length) + length) % length;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
