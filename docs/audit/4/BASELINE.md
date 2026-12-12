# Baseline: the audited commit before the audit

Audited commit: `4ec21b59` (`sila-redesign`, batch PP, on Test since 11 December 2026, release run 449).

The prompt asks for `scripts/preflight.sh` once at the start. Both of its parts had already passed on this same code on
11 December, before the release, so they were not run again (CLAUDE.md: "Don't rerun what already passed on the same
code"). The results, as recorded then:

| Part | What ran | Result |
|---|---|---|
| 1. `scripts/check.sh --db` | types, lint of changed files, the core lane, the database lane | passed. Core: 443 files passed, 7 skipped; 16,964 tests passed, 2,336 skipped (693 s). Database: 98 files passed, 2 skipped; 731 tests passed, 9 skipped (1,245 s) |
| 2. The first share of every kind of walk | the 7 walk files of `preflight.sh` with `SILA_WALKS=full` | passed: 7 files; 432 tests passed, 825 skipped (908 s) |
| 2b. The text audit's gate | `server/scripts/text-audit.mjs <text> --gate` | passed (0 problems) |
| CI's release run on this commit | run 449 (id 48856179271), dispatched on the owner's word of 11 December | passed; its push run 448 was cancelled by it |

Earlier on the same day, on `f46395bb` (batch OO): check.sh passed, the live suite `functions-demo` passed (35 PASS) and
release run 447 passed.

So every finding of this audit is against a commit whose own checks were green: a finding is something those checks
don't cover.
