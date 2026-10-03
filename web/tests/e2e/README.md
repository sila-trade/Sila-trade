# End-to-end tests

Browser tests of every workflow, signed in as each kind of user, against the static build (`web/out`). They are the
behaviour the back end has to keep: the same seed (`src/lib/sila/seed.ts`) and the same outcomes.

- `bash tests/e2e/run.sh` runs the suite (after `npm run build`); `bash tests/e2e/run.sh origin agency` runs some.
- `e2e2.cjs` walks the demo shipment end to end, `aud.cjs` and `ovf.cjs` look for page errors and overflow on phones,
  `crawl.cjs` opens every page as every user and lists errors, dead links and text such as "undefined".
- Needs Playwright with Chromium (`NODE_PATH` pointing at it if it isn't installed here). The sign-in tests read the
  demo password from `SILA_DEMO_PW`; it is never stored in the repo.
