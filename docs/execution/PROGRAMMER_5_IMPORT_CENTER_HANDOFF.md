# P5 — Unified Import Center Handoff

Updated: 2026-12-03
Repository: `Report-Engainall/Nasr1`
Owner: P5 — unified data import center only
Branch: `p5/unified-import-wizard`
Pull request: [#710](https://github.com/Report-Engainall/Nasr1/pull/710)

## Current execution cursor

- Current branch head: `a2dece467c51d4edad32914a33af5697505c066c`
- Previous fully accepted head: `64d1af56fcf617d95aa0f9c17bf990579cde6032`
- PR #710 is open, unmerged, and reported mergeable. P5 does not merge to `main`.
- Exact-head CI for `a2dece46` is running:
  - P1 Admin Context Verification: [run 47186792256](https://github.com/Report-Engainall/Nasr1/actions/runs/47186792256)
  - P2 Playwright Critical Paths: [run 47186792249](https://github.com/Report-Engainall/Nasr1/actions/runs/47186792249)
- Do not transfer PASS from the previous SHA to `a2dece46`; wait for the exact-head Vitest/typecheck/build and P2 checks.

## Last accepted proof

On exact head `64d1af56fcf617d95aa0f9c17bf990579cde6032`:

- P1 [run 47184453363](https://github.com/Report-Engainall/Nasr1/actions/runs/47184453363): SUCCESS — 268/268 test files, 2,378/2,378 tests, P1 strict TypeScript, P4 observability strict TypeScript, production build.
- P2 [run 47184453367](https://github.com/Report-Engainall/Nasr1/actions/runs/47184453367): SUCCESS. Local PostgreSQL 17 and Chromium acceptance completed; public UI smoke succeeded. The unified-import recovery Chromium step #60 passed with **2 passed (10.2s)**:
  - unreadable file skipped and next selected CSV resumed without creating an import job;
  - malformed data row skipped only for its worksheet while the next valid worksheet continued.
- The external customer-order/tenant workflow was SKIPPED and is not counted as PASS.
- No production Supabase writes, migrations, Edge Function deployments, production deploys, or merges were performed.

## P5 implementation already present

- CSV/XLSX file-first reading, signature validation, bounded parsing and cell/row/column/file limits.
- CSV delimiter and encoding detection, including UTF-8, UTF-16, Windows-1256, Arabic headers and explicit Excel `sep=` directives.
- XLSX ZIP/XML hardening, CRC and local/central header agreement, relationship validation, hidden-sheet reporting, formula rejection, source row preservation and leading-zero handling.
- Independent multi-file / multi-worksheet review, explicit skip recovery, bounded metadata-only session persistence scoped by user and staff profile, and reselect-the-same-workbook resume.
- Mapping, preview, duplicate handling and snapshot-application guard remain in place. Product snapshot application is disabled pending the P2-owned safe server contract; inventory remains a reconciliation snapshot and is not an opening-balance write.
- The original Onyx binary `الاصناف مع التسعيرة مع المخزون.xlsx` (reported 436 rows) is still unavailable in the repository/session and has not been tested. Do not claim real-file acceptance.

## Latest P5 change — pending exact-head validation

Commit `a2dece467c51d4edad32914a33af5697505c066c`:

- `src/lib/import-workbook-queue.ts`: resume now reuses a saved sheet decision only when the workbook fingerprint, detected dataset kind, and header count still agree. A changed detected kind or header contract resets the sheet to a newly reviewable state and clears stale mapping/sample metadata.
- `src/lib/import-workbook-queue.test.ts`: added regression coverage for same-file-hash re-detection changes and changed header counts.
- Reason: a source-file hash alone did not prove that a saved mapping/review decision remained compatible with a newly derived worksheet contract after parser/detection behavior changed.

## Resume instructions

1. Confirm the current P5 branch head and PR head before writing; never force-push.
2. Read the current results for P1 run 47186792256 and P2 run 47186792249; only record results tied to the exact SHA.
3. If the queue regression or CI exposes a failure, fix only P5-owned queue/import code and tests.
4. Continue with an independent P5 correctness gap; do not alter P1/P2/P3/P4 code, database contracts, migrations, or production state.
5. Keep this file as the P5-specific resume cursor. The shared `docs/execution/ACTIVE_HANDOFF.md` remains owned by P1; do not edit another owner's checkpoint.
