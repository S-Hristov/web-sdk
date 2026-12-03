# The Gates —100k math-mode wiring

## Source and scope

Latest `origin/feature/the-gates` input: `3a0fee25`.
Matching math model: `the-gates-100k-shared-super30-20261203`.
Profile:100k minimum;1.4M published records across7 modes. Mixed modes retain
complete shared Normal/Super plans rather than silently truncating to100k.
The discussed1000x/degen feature is NOT implemented or listed as a mode.

| Mode / exact RGS ID | Cost | Records | Control |
|---|---:|---:|---|
| BASE |1|260000|Default|
| CHANCE |2|260000|Persistent toggle|
| FEATURE |20|240000|Confirmed persistent toggle|
| BONUS |100|100000|One-shot buy|
| SUPER |300|100000|One-shot buy|
| MYSTERY |400|220000|One-shot buy,65/30/5|
| MYSTERY_EXTREME |400|220000|One-shot buy,50/35/15; separate Hidden law|

All modes target RTP96.1%, cap25000x base stake. Super30+ bonus-only>=500x,
conditional30+ rate<=1%, and>=80% of Super20+ rounds recoup300x remain math-side
constraints. Frontend never generates/recalculates or enforces outcomes.

## Wiring

- `tools/sync-math-contract.mjs --bundle <bundle-root>` checks the bundle's own
  SHA256 manifest for index/frontend-config/plan/full-validation report, then
  emits `src/game/mathContract.ts`. Source hashes are retained for audit.
- `contract.ts` reexports the exact mode prices; menus and rule cards use the
  same ordered mode options. Shared bet metadata uses per-mode published caps.
- Wager input resolves only known own-property IDs, canonicalizes their casing
  and sends that exact ID. Unknown/prototype keys cannot become wagers.
- Replay cost falls back to the same math contract, while a positive finite
  historical RGS snapshot cost remains authoritative for older rounds.
- Base bet stays unmultiplied in the request helper; wallet encoding remains
  x1000000, book payouts x100. No new request endpoint or math version is invented.

## Regression evidence

`tests/fixtures/math-100k-books.json` contains seven actual public-book samples
from the matching reduced build, including a quarter-unit award and31-spin
Super paying1100x bonus-only. It contains no private RNG state or seeds.
Mystery and Extreme deliberately share a sampled event payload but have distinct
lookup weights; tests do not mistake shared payloads for a shared Hidden law.

Tests replay every event, restore/continue multiple cursors, compare exact final
awards and bonus counters, exercise the real wager machine with mocked transport,
and exercise the actual RGS adapter for all seven live and replay IDs.
Contract sync rejects mismatched modes/prices/units or failed math validation.
No external wallet or live game is used by these tests.

The full build/test/TypeScript results are copied beside the Downloads frontend
when packaged. Existing asset-cleanup tests and social-mode regressions remain
part of the full suite. Generic SDK index tool does not recognize modern
`events`/`weights` field names; actual file identities/counts are additionally
covered by the math bundle's complete validation and contract-sync hash checks.

## Boundaries

Unfinished root-checkout font edits are not changed, committed or included.
All work is isolated from them. No Studio publication, selected math-version
change, live-RGS session or browser/device visual approval is implied.
Deploy only with the matching successfully published seven-mode math package;
local wiring does not fix a server-side Publish math failure.
