# Scatter identity — 2026-12-11

- Based on latest `origin/feature/the-gates` `d3e01eeb` (v4 symbol restyle).
- Permanent `SCATTER` badge below the Key; white bold text on opaque dark ink,
  cyan badge outline and a cyan card rim. Key art reduced/raised to reserve label space.
- GPU badge is a child of the actual symbol artwork: follows landing, celebration,
  above-frame promotion and existing masking/opacity; never inherited by replacement symbols.
- Menus use the same label and expose `SCATTER` to assistive technology.
- No RNG, event order, award, wallet, paytable or mode-cost changes.
- 415 frontend tests, TypeScript and `pnpm run build-game the-gates`: PASS.
- Visual QA: scripted no-money Scatter board, desktop 1280×720 and mobile 390×844.
  Three Keys visibly labeled; ordinary symbols have no Scatter label.
- Isolated localhost dev-server dependency-cache allowlist was temporary and restored.
- User's unfinished root font edits untouched and excluded.
- Premium-symbol math revision is separate, not included or claimed complete here.
