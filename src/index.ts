#!/usr/bin/env node
import { runAquarium } from "./tui";

interface CliOptions {
  mockTokens?: number;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  await runAquarium({
    projectRoot: process.cwd(),
    mockTokens: options.mockTokens
  });
}

function parseArgs(args: string[]): CliOptions {
  const options: CliOptions = {};

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];

    if (arg === "--mock-tokens") {
      const next = args[i + 1];
      const value = Number.parseInt(next ?? "", 10);
      if (!Number.isFinite(value) || value < 0) {
        throw new Error("--mock-tokens expects a non-negative integer.");
      }
      options.mockTokens = value;
      i += 1;
      continue;
    }

    if (arg === "-h" || arg === "--help") {
      printHelp();
      process.exit(0);
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return options;
}

function printHelp(): void {
  process.stdout.write(`Aqua AI

Usage:
  aquarium [--mock-tokens <number>]
  aqua [--mock-tokens <number>]

Controls:
  q      quit
  s      open shop
  r      refresh Codex usage
  p      pause or resume
  Esc    close shop
`);
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exit(1);
});
