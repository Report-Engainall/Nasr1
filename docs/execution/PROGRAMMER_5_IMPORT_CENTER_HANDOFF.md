# P5 — Unified Import Center Handoff

Updated: 2026-12-03
Repository: `Report-Engainall/Nasr1`
Owner: P5 — unified data import center only
Branch: `p5/unified-import-wizard`
Pull request: [#710](https://github.com/Report-Engainall/Nasr1/pull/710)

## Current execution cursor

- Branch head before this documentation refresh: `bde7e4086f62f8a3bd51c38d22ed2819c347272c`.
- Current implementation + unit-test source SHA: `a2dece467c51d4edad32914a33af5697505c066c`.
- `bde7e408` is a documentation-only child of `a2dece46`; it changes only this handoff file, not application source or tests.
- PR #710 is open, unmerged, and reported mergeable. P5 does not merge to `main`.
- Exact source/test SHA validation:
  - P1 [run 47186792256](https://github.com/Report-Engainall/Nasr1/actions/runs/47186792256): **SUCCESS**.
  - P2 [run 47186792249](https://github.com/Report-Engainall/Nasr1/actions/runs/47186792249): **IN_PROGRESS** at last verification. Public UI smoke and the local authenticated Chromium sequence are running without recorded failures. Local job was at Chromium customer-return step #49; the unified-import file/worksheet recovery step #60 had not run yet. External customer-order/tenant job is skipped and is not a PASS.
- Do not transfer P2 PASS from previous SHAs to `a2dece46`. Keep P2 marked pending until that exact SHA's run terminates.

## P1 exact-head proof on the current source/test SHA

On `a2dece467c51d4edad32914a33af5697505c066c`:

- Vitest: **2,380 passed / 2,380**, across **268 / 268 test files**.
- P1 strict TypeScript: **SUCCESS**.
- P4 observability strict TypeScript: **SUCCESS**.
- Production application build: **SUCCESS**.
- Full run: [47186792256](https://github.com/Report-Engainall/Nasr1/actions/runs/47186792256).

## Previous importer E2E proof

On exact head `64d1af56fcf617d95aa0f9c17bf990579cde6032`:

- P1 [run 47184453363](https://github.com/Report-Engainall/Nasr1/actions/runs/47184453363): SUCCESS — 268/268 test files, 2,378/2,378 tests, strict TypeScript checks and production build.
- P2 [run 47184453367](https://github.com/Report-Engainall/Nasr1/actions/runs/47184453367): SUCCESS. The unified-import recovery Chromium step #60 passed with **2 passed (10.2s)**:
  - unreadable file skipped and next selected CSV resumed without creating an import job;
  - malformed data row skipped only for its worksheet while the next valid worksheet continued.
- This earlier P2 result is evidence for those two recovery scenarios only; it is not a replacement for the pending exact-head P2 run above.

## P5 implementation already present

- CSV/XLSX file-first reading, signature validation, bounded parsing and cell/row/column/file limits.
- CSV delimiter and encoding detection, including UTF-8, UTF-16, Windows-1256, Arabic headers and explicit Excel `sep=` directives.
- XLSX ZIP/XML hardening, CRC and local/central header agreement, relationship validation, hidden-sheet reporting, formula rejection, source row preservation and leading-zero handling.
- Independent multi-file / multi-worksheet review, explicit skip recovery, bounded metadata-only session persistence scoped by user and staff profile, and reselect-the-same-workbook resume.
- Mapping, preview, duplicate handling and snapshot-application guard remain in place. Product snapshot application is disabled pending the P2-owned safe server contract; inventory remains a reconciliation snapshot and is not an opening-balance write.
- The original Onyx binary `الاصناف مع التسعيرة مع المخزون.xlsx` (reported 436 rows) is still unavailable in the repository/session and has not been tested. Do not claim real-file acceptance.

## Latest P5 change — source/test SHA a2dece46

Commit `a2dece467c51d4edad32914a33af5697505c066c`:

- `src/lib/import-workbook-queue.ts`: a saved worksheet decision is reused only when the source workbook fingerprint, detected dataset kind, and header count still agree. A changed detected kind or header contract resets the sheet to a newly reviewable state and clears stale mapping/sample metadata.
- `src/lib/import-workbook-queue.test.ts`: added regression coverage for same-file-hash re-detection changes and changed header counts.
- Root cause: matching file bytes alone did not prove that a saved mapping/review decision remained compatible with a newly derived worksheet contract after parser/detection behavior changed.

## Resume instructions

1. Confirm the P5 branch head, code/test SHA, and PR head before writing; never force-push.
2. Read exact-head P2 run 47186792249. Verify step #60 before claiming importer Chromium recovery PASS.
3. If the queue regression or CI exposes a failure, fix only P5-owned queue/import code and tests.
4. Continue with an independent P5 correctness gap; do not alter P1/P2/P3/P4 code, database contracts, migrations, or production state.
5. Keep this file as the P5-specific resume cursor. The shared `docs/execution/ACTIVE_HANDOFF.md` remains owned by P1; do not edit another owner's checkpoint.
