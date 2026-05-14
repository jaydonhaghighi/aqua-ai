# Aqua AI

An animated ASCII aquarium that lives in your terminal and turns local Codex token usage into aquarium currency.

## Commands

```bash
npm install
npm run dev
```

After building:

```bash
npm run build
npm start
```

To make the aquarium available as a shell command from this checkout:

```bash
npm link
aquarium
```

The shorter `aqua` command is also registered.

Controls:

- `q`: quit
- `s`: open shop
- `Esc`: close shop
- `p`: pause animation
- `r`: refresh Codex token usage
- Arrow keys: move shop selection
- `Enter`: buy selected shop item

For local testing, add mock token earnings without reading Codex:

```bash
npm run dev -- --mock-tokens 25000
```

State is saved in `.aqua/state.json` and ignored by git.
