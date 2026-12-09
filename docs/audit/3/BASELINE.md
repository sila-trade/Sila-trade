# The baseline: `scripts/check.sh --db` on the audited commit

Run by the lead on 9 December 2026, in the worktree at `fbaa3707` (the head of `sila-redesign`, batch KK), against the
local Postgres (`sila_test`) and Keycloak, before any agent started.

| Part | Result |
|---|---|
| Types, lint and the wording, facts, reads, values and colour rules | passed (ok in 38s) |
| Server core tests | passed in 546 s: 397 files passed, 5 skipped; 16,511 tests passed, 1,742 skipped |
| Server database tests | passed in 924 s: 90 files passed, 2 skipped; 697 tests passed, 9 skipped |
| Exit | 0 |

The audit's own proof tests (`server/test/zz-audit/`) are outside these lanes.
