# P5 — Unified Data Center Import Center Handoff

> **Start here.** This is the private execution checkpoint for programmer 5. Read this file first in every new session and continue from the recorded branch/PR/next action. Do not restart repository-wide audits, repeat completed work, or take over P1–P4 workstreams.

## 1. Live execution pointer

- Repository: Report-Engainall/Nasr1
- Main branch: main (truth; never code directly on it)
- P5 branch: p5/unified-import-wizard
- Current PR: #710 — automatic/manual unified import mapping wizard: https://github.com/Report-Engainall/Nasr1/pull/710
- PR base SHA at creation: 1955180fd4b48c528a01a03f16474a96440af2b1
- Latest code SHA submitted for current CI: 9250618887940bc639598d04eab18b95e2b0ead4 (checkpoint-file commits may move branch HEAD; fetch the live branch ref before acting)
- PR status: open, draft, not merged. Exact-head P1 run 46545619743 and P2 Playwright run 46545619777 were queued at checkpoint update. Re-fetch PR head SHA and checks before any new work.
- Do not use another repository/account. Do not merge this PR.

## 2. Mission boundary

Programmer 5 owns only the Data Center / unified import user experience and its front-end mapping/parser tests. P5 is separate from the other four programmers. Touch P2-owned database functions, migrations, RLS, RPC authorization, stock transactions, or production only after the user explicitly changes ownership/authorizes it. P1 remains the merger. Do not edit AGENTS.md, ACTIVE_HANDOFF.md, other programmers' checkpoints, or unrelated product areas.

Goal: reliable import path from CSV/XLSX file selection → automatic type/header detection → editable column mapping → explicit mapping review → full row processing → paginated snapshot review → explicit server approval. Match products by item code; route approved price columns to their exact tiers. Missing values must remain unknown, never silently become zero. Do not write stock merely because a file was uploaded.

## 3. Work already implemented in P5 PR #710

Changed files (4 implementation files plus this checkpoint file):

1. src/components/UnifiedImportEngine.tsx
   - Added CSV/XLSX file-first parsing and a 12-row actual sample preview.
   - For XLSX, reads visible sheet headers, offers a worksheet selector, and previews the selected sheet.
   - Detects products, customers, supplier directories, inventory, product units, orders, standalone price lists, mixed and unknown files. Supplier/order/independent-price types are identified and blocked from wrong-path application until backend transactions exist.
   - Manual type selection is required for unknown/mixed files; supported data kinds are not inferred from a file name.
   - Added a dropdown beside each source column; known Arabic/English aliases are auto-suggested. Unknown columns stay ignored until manually assigned.
   - Added a separate mapping-review step and a confirmation action before processing the full worksheet.
   - Uses stored profile synonyms both for entity detection and column suggestions.
   - Rejects missing required keys and duplicate target mappings before creating a job.
   - Passes the exact user-selected column map into row normalization and persists source headers + canonical mapping in job metadata and processing fingerprint. Resume uses the saved map.
   - Limits the actual parser claim to CSV/XLSX. XLS binary and PDF are explicitly rejected, not silently represented as parsed.
2. src/lib/unified-import.ts
   - Added deterministic column-map suggestions and validation.
   - Added Arabic/English aliases for explicit wholesale-of-wholesale, wholesale, retail prices, warehouse balance terms, and stock as-of dates.
   - Generic price / sale price stays unmapped to avoid guessing which price tier it belongs to.
   - Profile-level synonyms can also feed the automatic suggestion function.
3. src/lib/unified-import-headers.test.ts
   - Added tests for Arabic item/name/unit and three separate price-tier mappings; generic price ambiguity; stock date/quantity aliases; required fields; duplicate target mapping; and customer name mapping.
4. src/lib/onyx-snapshot-preview.ts
   - Snapshot review now displays all mapped fields from an explicit safe allowlist: product unit/barcode/category/description, three sell-price tiers, warehouse and source quantity/date/batch/expiry facts; customer contact/tax facts; product-unit identity and conversion fields.
   - Added boolean rendering for fields such as base-unit flags.
   - Cost/base price/margin, customer tier/credit/balance and unit-price/operational-control fields remain excluded.
5. src/lib/onyx-snapshot-preview.test.ts
   - Added regressions ensuring safe mapped facts are visible, missing prices are not shown as zero, and customer credit/tier and unit-cost controls remain hidden.

## 4. Verified facts and boundaries

- Branch was created from live main, not from an old handoff SHA.
- PR #710 is open and unmerged. CI history:
  - P1 run 46544773030 checked SHA 71ad4c446fd4e336a4fd26b897dfb587c0addc19 and failed because the preview parser's callback-mutated headers were narrowed to `never` (three TypeScript errors around the preview helper); the focused P4 TypeScript regression test also failed because those diagnostics were present. Fixed with a mutable holder for the captured headers.
  - P2 run 46544773048 was in progress when inspected; it was a public read-only storefront smoke, not an admin import proof. Authenticated order/tenant path was skipped by its external-infrastructure gate.
  - Current exact code SHA 9250618887940bc639598d04eab18b95e2b0ead4 has P1 run 46545619743 and P2 run 46545619777 queued at the latest checkpoint update.
- Re-check the current run/check status; do not describe in-progress or skipped checks as PASS.
- No production Supabase writes, SQL migration, RPC call, deployment, or Vercel preview was performed.
- The actual 436-row XLSX mentioned by the user was not attached as a binary file in the conversation. Only the pasted screen text was available. Do not claim the exact workbook was tested. Once the screen is deployed to an authorized test environment, use the original workbook as a mandatory acceptance fixture.
- The mapping table shows the first 12 source rows with every source column to help map headers; the post-processing snapshot review pages 100 rows at a time and exposes load 100 more until the full snapshot is inspected. The processor reads the full selected worksheet, not only the sample.

## 5. Blocking gaps — do not hide or work around

### A. Existing product update is not implemented server-side yet

The current P2-owned migration supabase/migrations/20261110182928_admin_staged_catalog_customer_import.sql implements public.apply_admin_import_snapshot. In its products loop it checks for an existing products.item_code and increments skipped_duplicates, then continues. It does not update the existing product. New records are created via save_admin_catalog_product(null, ...).

This fails the user's required semantics: update by item code when it exists, otherwise insert. Do not fake this in the browser or use direct table writes. Obtain a P2-owned migration/RPC with tenant isolation, role checks, idempotency, audit log, price-tier allowlist, and tests. Then wire the P5 confirmation UI to the approved RPC response. Until that happens, mark update-existing as BLOCKED and do not tell the user the full requested import is complete.

### B. Entity types with no current apply RPC

Current proven application paths are:
- products (apply_admin_import_snapshot, with the update-existing limitation above),
- customers (pending status/default retail tier; source credit/tier does not grant privileges),
- product units (applyOnyxProductUnitSnapshot),
- inventory snapshot (StockBalances reconciliation only; no direct stock write on upload).

Supplier master, independent price lists, orders, and movement/ledger files do not yet have a proven application RPC in the inspected current code. A user may inspect a workbook sheet and choose supported fields, but do not claim those entities can be applied until backend transactions are implemented and tested. Unmapped/unsupported source columns must not be silently re-routed to products.

### C. Data protection
- Keep cost, margin and hidden pricing fields out of staff/customer-facing outputs.
- No stock ledger or warehouse quantity is mutated during file parsing/upload.
- New product rows remain inactive until separate publication; customer rows remain pending.
- No full snapshot replacement from an unproven partial file.
- Never treat a missing price or field as numeric zero.
- Additional P2 blocker: inspected apply_admin_import_snapshot casts invalid/missing base and tier price values to numeric zero before save_admin_catalog_product; this must be changed to preserve unknown/null and require price review instead of silently writing zero.

## 6. Exact next actions

1. Fetch the latest PR #710 and branch head; read the changed files from the latest P5 SHA. Do not re-read the whole repo.
2. Fetch current workflow runs for exact code SHA 9250618887940bc639598d04eab18b95e2b0ead4 (and the newest PR head if later). At the time of checkpoint update, runs 46545619743 and 46545619777 were queued. Inspect Vitest/strict TypeScript/build failures and fix only P5 files. Re-run checks after every code update.
3. Verify mapping resume uses saved canonical headers and the fingerprint consistently; add/fix tests if CI reports a problem.
4. Verify final snapshot preview paging and the explicit confirmation remain intact. Safe mapped-field projection and privacy regressions were added in onyx-snapshot-preview.test.ts; confirm the test outcome.
5. Coordinate the server update-or-insert RPC with P2; do not modify its migration/RLS yourself.
6. Once the original XLSX is uploaded as a real file and a safe test backend is authorized, test its 436 rows: exact header count, all data rows, item-code match, new-vs-existing split, three price tiers, unknown/generic price columns, duplicate codes, source stock quarantine, review pagination, cancel/resume, idempotent approval and audit log.
7. Only after P2 backend acceptance + exact SHA CI + user-authorized staged UI verification should P1 consider merge. Never merge P5 PR directly.
8. Before ending every session, update this file with the latest SHA, CI, changes, verified evidence, blockers and the one exact next action. Do not create a progress essay.

## 7. Copy/paste bootstrap prompt for a fresh session

You are programmer 5 (P5) for the Nasr1 project. Your only workstream is the Data Center / unified import experience. Continue from the checkpoint file docs/execution/PROGRAMMER_5_IMPORT_CENTER_HANDOFF.md in repository Report-Engainall/Nasr1, branch p5/unified-import-wizard, PR #710. Read this checkpoint first, then fetch only the current branch head, PR status and checks. Start from the exact Next actions item; do not repeat the initial audit, do not redo the mapping wizard, and do not interfere with P1–P4.

The current scope is file parsing, automatic/manual field mapping, mapping review, full row processing, snapshot preview and confirmation. Preserve tenant isolation and every existing safety rule. Never write production data, run migrations, deploy, merge to main, or alter P2-owned RPC/RLS/stock code. The critical known backend gap is that the current product apply RPC skips existing item codes instead of updating them; keep update-existing explicitly BLOCKED until P2 supplies an approved server-side RPC/migration. Supplier files, independent price lists, orders and movement ledgers also remain unsupported until an authorized apply path exists.

Perform code changes and tests on the P5 branch only. Check exact SHA CI evidence; never label pending/skipped checks as PASS. Do not claim the user's 436-row workbook was tested unless the binary workbook is actually provided and processed. Update this checkpoint before ending the session, including the latest commit SHA, PR/CI status, test evidence, blockers and exact next action. Then report only completed work and remaining blockers.