import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { loadState, saveState, STATE_FILE } from "../src/state";

test("missing state creates defaults with baseline and starter fish", async () => {
  const root = await mkdtemp(join(tmpdir(), "aqua-state-"));
  try {
    const state = await loadState(root, 12345);

    assert.equal(state.tokenBaseline, 12345);
    assert.equal(state.pearlBalance, 0);
    assert.equal(state.entities.length, 1);
    assert.equal(state.entities[0].catalogId, "guppy");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("state saves and loads persisted inventory", async () => {
  const root = await mkdtemp(join(tmpdir(), "aqua-state-"));
  try {
    const state = await loadState(root, 0);
    state.pearlBalance = 7;
    await saveState(root, state);

    const loaded = await loadState(root, 999);

    assert.equal(loaded.tokenBaseline, 0);
    assert.equal(loaded.pearlBalance, 7);
    assert.equal(loaded.entities.length, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("malformed state backs up and recovers with defaults", async () => {
  const root = await mkdtemp(join(tmpdir(), "aqua-state-"));
  try {
    const statePath = join(root, STATE_FILE);
    await mkdir(join(root, ".aqua"), { recursive: true });
    await writeFile(statePath, "{not-json", "utf8");

    const state = await loadState(root, 555);
    const files = await readdir(join(root, ".aqua"));

    assert.equal(state.tokenBaseline, 555);
    assert.ok(files.some((file) => file.startsWith("state.json.bad-")));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
