# P5 — Unified Data Center Import Center Handoff

> **Start here.** This is the private execution checkpoint for programmer 5. Read this file first in every new session and continue from the recorded branch/PR/next action. Do not restart repository-wide audits, repeat completed work, or take over P1–P4 workstreams.

## 1. Live execution pointer

- Repository: Report-Engainall/Nasr1
- Main branch: main (truth; never code directly on it)
- P5 branch: p5/unified-import-wizard
- Current PR: #710 — automatic/manual unified import mapping wizard: https://github.com/Report-Engainall/Nasr1/pull/710
- PR base SHA at creation: 1955180fd4b48c528a01a03f16474a96440af2b1
- Latest P5 implementation/code head: `4d1daddfd32c460e807dfcb7f383f2ce737df8b2` (adds per-member size caps for workbook metadata, relationships, styles and shared strings, with pre-materialization ZIP regressions; includes literal XML 1.0 character validation from `903b62e`); latest-main synchronization commit: `8545680b9f7f7cfd96a8c8a111f89121546eb02b`.
- Latest main: `9f64b4579624e4b8c436fcfe1f94bf4abe6301a3`.
- Latest normal synchronization commit: `8545680b9f7f7cfd96a8c8a111f89121546eb02b`, with parents P5 `7799255054109ba25539507c3c307ec90c738393` and main `9f64b4579624e4b8c436fcfe1f94bf4abe6301a3`. This sync imports current main-side checkpoint/control updates; P5 added no changes to P1-owned `ACTIVE_HANDOFF.md`.
- P5 comparison: **0 behind**; merge base equals current main `9f64b457...`. PR #710 is open, Ready for review, mergeable, and unmerged.
- Exact-head CI after commit `4d1dadd...`: no check runs were returned for this code SHA at the last poll. Prior runs `46558739807` / `46558739818` target docs head `20e224f...` and are non-transferable; older runs on `a72c3f...` and `7799255...` are also stale. No exact-current-head PASS is claimed.
- Proven prior-head CI: P1 run `46553279379` on `5148d61edb2a1180c7aefb8810fc9977394daf05` completed **SUCCESS** for Vitest, P1 strict TypeScript, P4 observability strict TypeScript, and production build. This validates the ZIP central-directory-offset fix and initial per-sheet queue only; it predates duplicate-action hardening, blocked-sheet review, queue summaries, and sessionStorage persistence. It is not current-head acceptance.
- Do not use another repository/account. Do not merge this PR.

## 2. Mission boundary

Programmer 5 owns only the Data Center / unified import user experience and its front-end mapping/parser tests. P5 is separate from the other four programmers. Touch P2-owned database functions, migrations, RLS, RPC authorization, stock transactions, or production only after the user explicitly changes ownership/authorizes it. P1 remains the merger. Do not edit AGENTS.md, ACTIVE_HANDOFF.md, other programmers' checkpoints, or unrelated product areas.

Goal: reliable import path from CSV/XLSX file selection → automatic type/header detection → editable column mapping → explicit mapping review → full row processing → paginated snapshot review → explicit server approval. Match products by item code; route approved price columns to their exact tiers. Missing values must remain unknown, never silently become zero. Do not write stock merely because a file was uploaded.

## 3. Work already implemented in P5 PR #710

Changed files remain the existing importer implementation, UI component and focused tests plus this checkpoint. The latest P5 source/test changes are listed in section 7; do not rebuild the importer.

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

### A. Existing product update is not implemented server-side yet — product apply now fails closed

The current P2-owned migration `supabase/migrations/20261110182928_admin_staged_catalog_customer_import.sql` implements `public.apply_admin_import_snapshot`. In its products loop it skips an existing `products.item_code` instead of updating it, and the P2-owned server path still coerces missing/invalid base and tier prices to numeric zero.

P5 implemented P1's safe alternative on the current branch: product snapshot application is disabled in the UI, and `applyReadySnapshot` has a second guard that returns before calling `applyAdminImportSnapshot`. Product files can still be read, detected, mapped, staged, previewed and reviewed. Customer and product-unit apply paths remain available. Three focused gate tests were added while preserving the four existing snapshot-readiness regressions.

Keep product application disabled until P2 supplies a tenant-scoped, role-checked, idempotent, audited upsert RPC that updates existing item codes and leaves unknown/invalid price values unknown/null. Do not add a browser fallback, direct table write or bypass. Do not claim product records were applied.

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

## 6. Next action — active P5 execution cursor

**Current mode: EXECUTION AUTHORIZED by the owner's permanent P5 operating order dated 2026-12-01.** Do not return to standby or ask for a second start command. At each new P5 execution session, refresh only the live branch/PR/head CI state, then select and implement the highest-priority independent P5 gap. The bootstrap below is an execution instruction, not a hold gate.

Current next actions:
1. Inspect exact-head P1 run `46555117224` and P2 run `46555117164` on merge head `b30578e...`; both P2 jobs and the P1 job were queued at last inspection. Diagnose and fix only P5-owned failures.
2. Continue focused parser and workbook queue hardening; never add a second importer, second PR or uncontrolled multi-sheet apply.
3. Keep product snapshot application fail-closed until P2 delivers and tests a tenant-scoped, role-checked, idempotent, audited upsert preserving unknown/null prices. Suppliers, independent price lists, orders and ledger/movement imports remain blocked pending approved server-side apply contracts.
4. The original Onyx 436-row XLSX binary remains unavailable and untested; it is a required acceptance fixture when supplied through an authorized non-production path.
5. P1 alone merges to `main`; P5 prepares code and evidence, never merges or deploys.

## 7. Recent code changes and validation status — do not call complete

Earlier incremental work (CSV encoding/delimiter detection, bounded XLSX XML streaming, row provenance, formula rejection, ZIP CRC validation and central-directory checks) remains in branch history.

Current P5 functionality:
- Product snapshot application is disabled in the UI and guarded in the handler before the unsafe P2 RPC. Product reading, type detection, mapping, staging and preview remain available. P1 accepted this staging/review-only boundary in comment `7297256786`; catalog writes remain blocked until P2 supplies a safe upsert.
- Multi-sheet XLSX imports maintain one review queue per worksheet, keyed by the original file SHA-256. Each visible worksheet has a detected type, header count, sample count, independent column mapping, and explicit status. Re-selecting the same file resumes the next reviewable sheet; a different SHA resets the queue.
- Unsupported supplier/order/pricing sheets remain blocked from apply but are still reviewable and explicitly skippable. Supported sheets are staged in independent jobs; no whole-workbook auto-apply.
- File-level duplicate RPC does not identify worksheets. For multi-sheet workbooks, destructive resume/replace/merge choices are hidden and blocked in the handler; only ignore/new-version are allowed to prevent cross-sheet overwrite.
- Queue summary distinguishes supported pending, processed, skipped and blocked sheets, while listing every pending/blocked sheet still needing review. Retryable staging failures retain the user's mapping.
- Queue metadata is persisted in tab-scoped `sessionStorage`, keyed by both authenticated `user.id` and staff `profileId`. The stored payload is size/schema/enum bounded and does not include the workbook binary or row contents. State restores after page reload only for the same user/profile; it is not shared across accounts or profiles.
- The queue still requires the user to reselect the exact same file after reload so the live source bytes can be rehashed and matched to the stored fingerprint. No raw data is persisted in browser storage.

Recent validation evidence:
- P1 run `46553279379` on `5148d61...` completed **SUCCESS** for full Vitest, P1 strict TypeScript, P4 observability strict TypeScript and production build. That code head contained ZIP offset validation and initial queue behavior only; it predates the duplicate restrictions, blocked sheet review, summary corrections and sessionStorage/user-scope work.
- Exact merge-head `b30578e...` checks: P1 `46555117224` / job `142328125932` **QUEUED**; P2 `46555117164` has public Playwright job `142328125504` and authenticated infrastructure gate `142328125976`, both **QUEUED**. No current-head PASS is claimed.
- CodeRabbit is skipped by OSS/manual-review policy and is not acceptance. No local checkout/test run, authenticated admin-import/apply E2E PASS, or original 436-row Onyx workbook test is claimed. Public storefront smoke is not authenticated admin-import acceptance. A queued or skipped infrastructure gate is not PASS.

Remaining blockers:
- P2's product apply RPC remains unsafe; product application stays disabled.
- Suppliers, independent price lists, orders and movement/ledger imports remain blocked pending server-side apply transactions.
- The original Onyx 436-row binary remains unavailable and untested.
- Only CSV/XLSX are admitted; XLS binary and PDF remain unsupported.
- No production Supabase writes, SQL migrations, Edge/Vercel deployments or merge to main were performed.



### 7.1 Incremental execution — 2026-12-01 (P5)

- src/lib/unified-import.ts: XLSX XML attribute parsing now accepts both XML-valid single-quoted and double-quoted values and rejects duplicate occurrences of a requested attribute instead of silently taking the first.
- src/lib/unified-import.ts: visible worksheet catalog now rejects blank/overlength names, case-insensitive duplicate worksheet names, missing/duplicate relationship IDs, more than 128 visible worksheets, duplicate relationship resolution, and external worksheet targets. The 128-sheet cap matches the bounded queue/session-storage schema.
- src/lib/unified-import-xlsx-stream.test.ts: added synthetic workbook regressions for single-quoted Arabic XML with leading-zero item codes, duplicate XML attributes, duplicate worksheet names, missing relationship IDs, external worksheet targets and the 128-sheet boundary.
- Latest code/test commits: b419457ba52390edd239c964bd4c4d29448f4e90 (XML attribute lexer), 326ddd7164551f7bb84a7e4b1aa3d5fc56752bb2 (single-quote test), 4f8815f2aa33765b8198b69368dabc442d5ff659 (worksheet catalog validation), and 016067f9bbce5996f8f572c8e4ff450823d110e5 (worksheet catalog tests); latest-main sync commit 543e514961560794e8488fd34df359c081815f9b.
- Exact-head CI on db9edeb: P1 run 46556931021 and P2 run 46556931044 queued at last poll. No PASS is claimed until these finish.
- The source Onyx workbook with 436 rows remains unavailable as a binary fixture; no test against that original workbook is claimed. No production Supabase write, migration, deployment or PR merge occurred.

### 7.2 Unicode and relationship-collision hardening — 2026-12-01

- src/lib/unified-import.ts: worksheet-name length is counted by Unicode code points (Array.from) rather than UTF-16 code units, avoiding false rejection of valid astral characters while enforcing the 31-character bound.
- src/lib/unified-import-xlsx-stream.test.ts: added regression that accepts a 16-emoji worksheet name, rejects a 32-code-point name, and rejects two visible sheets that reuse the same relationship ID.
- Commits: 6c9204e73c8db52132470d5ed183305784a0ad6c and e204171f4b4f0b7c6a98f9a22dc536ed794f3c91.
- Exact current code-head checks: P1 46556931021 and P2 46556931044 on db9edeb were queued at last poll; no PASS claimed.

### 7.3 Strict XML entity validation — 2026-12-01

- src/lib/unified-import.ts: decodeXlsxXmlText now decodes only XML predefined entities and valid decimal/hex character references. It rejects unknown named entities, incomplete/unescaped ampersands, and code points outside XML 1.0's permitted character ranges.
- src/lib/unified-import-xlsx-stream.test.ts: verifies valid Arabic text with &amp; in both sheet names and cell values, rejects unknown entities, rejects &#0;, and rejects raw unescaped ampersands.
- Commits: dc7c463f73f21934855b5bf90a0544a5a044d4f5 (strict entity validation), f49e257f0e6bb51128f829d46035f75cfc99e6ff (preserve valid &amp;), db9edeb52cee8b384a76b1bdcd35c4b9224f3740 (regression tests).
- Exact code-head checks on 73e99ba: P1 46557625851 and P2 46557625497 queued at last poll; no PASS claimed.

### 7.4 Worksheet relationship and duplicate ZIP-member review — 2026-12-01

- P1's focused follow-up added validation across every visible worksheet relationship before reading the selected sheet: relationship IDs must resolve, targets must be internal worksheet XML, two visible sheets may not alias one XML member, and every visible sheet target must exist in the ZIP archive.
- P5 corrected the relationship XML regex after checking the exact pushed source; the regex now matches standard `<Relationship>` elements rather than a literal backslash sequence.
- Added a duplicate ZIP archive member regression using two central-directory entries with the same `xl/worksheets/sheet1.xml` path; parser must reject with the duplicate/path error before reading worksheet data.
- Relevant commits: P1 relationship validation/tests `409ab9c50559dc8afb48da21c867f44bf1210618`; P5 duplicate-member test `8f9634c1d3f48973c8629293f26174a0402cec16`; P5 regex correction `4ead7f1f3d3c3a7126f0e8a6d1fbaa33589ec2c1`.

### 7.5 Shared-string memory limits — 2026-12-01

- XLSX shared-string XML is capped at 16 MiB before it is loaded into a JavaScript string.
- Parsed shared-string tables are capped at 250,000 values and 4,000,000 accumulated UTF-16 code units; overflow is rejected before a row snapshot is emitted.
- Tests cover normal Arabic shared strings and leading-zero item codes, plus count-budget and character-budget rejection.
- Commits: `d16dc11bbafccc58b68fb889a6d8ecf9ed02b588` (memory limits), `2aae885d06641d0dc6cf7ddd949a628d7db57887` (shared-string regex correction), `73e99babf6d21ce7b65e80084f5aa1472d18828c` (regressions).
- Exact code-head CI: P1 `46557843259` and P2 `46557843276` on `a72c3f...` were queued at the latest poll; no PASS claimed.

### 7.6 Declared shared-string inflated-size regression — 2026-12-01

- Extended the synthetic ZIP helper to declare an inflated size independently of the physical fixture payload in both local and central ZIP headers.
- Added a compact test proving that a declared `xl/sharedStrings.xml` size of 16 MiB + 1 is rejected with the dedicated size-limit error before decompression; no 16 MiB fixture payload is allocated.
- Commit: `a72c3f483705544feb4587419c052a39f1f5aa65`.
- Exact code-head CI on `a72c3f...`: P1 `46557843259` and P2 `46557843276` queued at last poll; no PASS claimed.
### 7.7 Literal XML 1.0 character validation — 2026-12-01

- Root cause: the XML decoder validated numeric character references against XML 1.0 but did not reject forbidden control characters occurring literally in decoded attribute values or text runs.
- `src/lib/unified-import.ts`: added a shared XML 1.0 code-point predicate and validates fully entity-decoded text before returning it. Valid XML 1.0 characters remain permitted; forbidden literal controls fail closed with an explicit error.
- `src/lib/unified-import-xlsx-stream.test.ts`: added regressions for U+0001 embedded in a visible worksheet-name attribute and a worksheet cell text value.
- Code + test commit: `903b62ee926af2b1ae2e5739abd7f90e7a450390`.
- The regressions are committed but do not yet have a terminal CI result. Do not claim PASS until P1/Vitest/typecheck workflows run on the latest PR head.

### 7.8 Per-member XLSX metadata memory ceilings — 2026-12-01

- Root cause: workbook XML, workbook relationship XML and styles XML were materialized as full strings and relied only on the aggregate archive expansion ceiling. This allowed one metadata member to consume a disproportionate share of the import memory budget.
- `src/lib/unified-import.ts`: added declared uncompressed-size gates before reading those members: `xl/workbook.xml` 1 MiB, `xl/_rels/workbook.xml.rels` 2 MiB, `xl/styles.xml` 4 MiB. The existing `xl/sharedStrings.xml` 16 MiB ceiling is enforced through the same pre-read gate. Actual decompressed byte counts and CRC validation remain enforced by the existing streaming reader.
- `src/lib/unified-import-xlsx-stream.test.ts`: extended the synthetic ZIP helper to control declared uncompressed sizes independently of tiny fixture payloads; added regressions proving all three new metadata limits reject before XML materialization. Existing shared-string 16 MiB boundary regression remains.
- Code + test commit: `4d1daddfd32c460e807dfcb7f383f2ce737df8b2`.
- CI for this code SHA has not returned a terminal result. Prior queued checks are stale; rerun/validate exact-head CI after the checkpoint commit.

## 8. P5 execution policy — authoritative operating rules

### 8.1 Session discipline and control
- This checkpoint is P5's persistent source of truth. The user's permanent P5 operating order is authorization to continue implementation; do not require a second start phrase in each session.
- Start each session from the latest real branch/PR/CI state and the highest-priority independent P5 gap. Preserve accepted code; no duplicate importer, second mapping wizard, parallel PR, unrelated cleanup, or full rebuild.
- Honor a later explicit status-only/standby request if the owner gives one; otherwise continue implementing P5-owned work without waiting for another start message.
- Work in short, coherent vertical slices. The product behavior is the deliverable; tests prove it. Do not substitute plans, status reports, or documentation for implementation when implementation has been requested.
- If a task is blocked by P2/P1/P3/P4 or an unavailable artifact, finish only the safe P5-local portion that the requested task permits, record the exact dependency, and do not counterfeit a backend behavior.

### 8.2 Strict P5 ownership and safety boundary
- P5 owns the Data Center / unified-import browser workflow: file inspection, format adapters, parsing, type/header detection, mapping UX, preview, staged progress, retry/resume interaction, snapshot review and confirmation UX, plus their focused tests.
- P1 owns product-wide navigation/integration and is the sole merger to `main`. P2 owns schemas, RPC/Edge contracts, authorization/RLS, import transactions, item upsert, financial semantics, inventory posting and stock reconciliation. P3 owns intelligence. P4 owns ERP transport/connectors/synchronization. Respect their paths and contracts.
- Never write production Supabase, invoke import/apply RPCs against production, create or apply migrations, edit P2-owned SQL/RLS, deploy Edge Functions, deploy Vercel, or merge PRs without the relevant explicit authorization. No direct browser table writes to work around a missing RPC.
- No Bolt New, Lovable, or Lovable Cloud for Nasr1. Protect Vercel quota; do not use it as a build/test workspace. No paid AI, API, or service. File inspection and mapping must work deterministically and locally in the browser.

### 8.3 Technical architecture — extend, do not replace
- Keep the current import wizard, API contracts, upload-session manifest, SHA-256 fingerprint, 4 MiB transfer chunks, 1,000-row persistence batches, and 100-row review pagination unless profiling or a reproducible failure proves a change is needed.
- Use a format-adapter boundary that normalizes each source into a bounded stream of `{sourceRow, sourceValues}` plus source metadata (file format, sheet, encoding, delimiter, headers). Keep parsing independent from mapping and mapping independent from server-side application.
- Identify the actual format from file signature/content as well as extension and MIME. A renamed or mismatched file must fail closed with a useful error; never trust the filename alone.
- CSV: retain the incremental state machine; support quoted delimiters, escaped quotes, embedded newlines, CRLF/LF, BOM and common ERP encodings/delimiters. Detect from a bounded prefix, preserve exact source bytes for SHA/resume, and persist all interpretation settings in the processing fingerprint. Add a Web Worker only when a measured main-thread problem justifies it; keep backpressure and cancellation.
- XLSX: stream ZIP member decompression and incrementally tokenize worksheet XML into bounded rows; never assemble a large worksheet XML string or all row objects in memory. Bound ZIP entry count, compressed/expanded sizes, expansion ratio, cell/row/column sizes and shared-string memory. Validate entry offsets, lengths, compression methods, duplicate/path-traversal names, CRC/integrity where practical, malformed XML and cancellation. Reject ZIP64/encryption or unsupported compression explicitly rather than guess. Avoid loading an entire workbook through SheetJS for large files; evaluate mature libraries only for a proven compatibility gap with a memory benchmark and license review.
- Shared strings/styles are allowed only under explicit memory limits. XML is data, never executable content. Never evaluate formulas, external links, macros, DTD/entities or embedded scripts. Flag formula cells or ambiguous cached values for review; do not execute them or fetch external resources.
- Legacy XLS, ODS, TSV, JSON or PDF support must be separate, explicit adapters with real fixtures and bounded-resource tests. Do not claim a format is supported until parsing, mapping, row accounting and review have been verified. For PDFs, extraction requires a dedicated table-extraction and human-review path; never pretend a PDF is a spreadsheet.
- For any dependency, first check current maintenance, browser compatibility, bundle/memory cost, license and security posture. Prefer a proven free/open-source library when it materially improves correctness; do not add one merely to look modern. Benchmark before replacing the existing parser.

### 8.4 Detection and mapping correctness
- Detect the entity per worksheet using multiple independent signals: normalized header aliases, data-shape samples, stable identifiers, date/quantity/price patterns and known ERP export profiles. File names are weak hints only.
- Use deterministic dictionaries and saved profile synonyms first. Fuzzy matching may offer a suggestion with visible confidence but must not auto-bind a low-confidence or ambiguous financial/identity field. Do not use an LLM or transmit workbook contents to an external service.
- Preserve all original header text/order and source row numbers. Surface blank/duplicate headers, duplicate canonical targets, shifted header rows, totals/footer rows, merged-cell issues and inconsistent row widths. Never silently discard a source column or row; explicitly label ignored columns and rejected rows with reason/count.
- Show every visible sheet's name, type guess, header count and data-row count when available. Keep a distinct mapping per sheet. Selecting one sheet must never silently discard the others; provide deliberate process/skip decisions and a clear remaining-sheet queue. Do not assume `Products` by name if content indicates another type.
- Mapping must be user-editable per source column and reviewable before any full-row staging. Reject duplicate target fields and missing identity/required fields. Keep ambiguous source price unmapped until the user selects an exact tier.
- Preserve item codes/barcodes as strings including leading zeros. Never normalize away meaningful zeros, punctuation or identifier case without an explicit profile rule.

### 8.5 Business/data-integrity invariants
- Missing, blank, invalid or unparseable values remain unknown/null or rejected; never coerce them to zero, empty valid values or fabricated defaults.
- Keep `جملة الجملة`, `الجملة`, and `التجزئة` separate. A generic `السعر` / `سعر البيع` cannot be assigned to a tier by inference. Costs, margins, base/internal prices and protected customer finance/tier fields never enter a public/staff preview or apply payload without an authorized role-bound contract.
- A file upload creates a source snapshot, not a stock movement. Quantity values are clearly marked source/unreconciled and remain quarantined until P2's warehouse reconciliation workflow authorizes posting.
- Product matching key is item code. The required semantics are update existing / insert missing, but this remains blocked until P2 supplies a server-authoritative, tenant-scoped, role-checked, price-allowlisted, audited and idempotent upsert RPC. Do not emulate an upsert in the browser.
- No partial or mixed workbook may replace a full canonical dataset unless the source explicitly proves full-snapshot semantics and the server contract confirms atomic replacement. No duplicate approval, cross-tenant lookup or replay side effect.
- Preview shows safe mapped values only, is paginated, and distinguishes source data, rejected data and pending review. Final server approval requires explicit confirmation and a truthful result returned by the server.

### 8.6 Quality, performance and evidence
- Every parser change needs fixtures for real edge cases: multi-byte chunk boundaries, quoted commas/semicolons/tabs/newlines, malformed quotes, BOM, UTF-8/UTF-16/Arabic legacy encoding, variable row width, empty rows, duplicate/blank headers and maximum size/limit boundaries.
- Every XLSX change needs synthetic ZIP fixtures for stored/deflate members, multiple/hidden sheets, shared strings, inline strings, dates, formula cells, malformed relationships, path/duplicate-entry attacks, expansion bombs, oversized rows/cells and decompressor chunk boundaries. Add representative real Onyx exports once attached.
- Track exact counts: file bytes, visible sheets, header cells, physical data rows, accepted/rejected rows, duplicate identities, staged rows and preview pages. Any discrepancy is a blocking error, not a warning hidden in DQS.
- Benchmark representative small, 436-row, 10k-row and high-volume workbooks for elapsed time, peak retained memory and main-thread responsiveness before claiming scale readiness. Render only a bounded sample/page, never 100k DOM rows.
- Test focused unit suites and changed-flow UI tests first; then typecheck/build and exact-head CI required by the repo. A queued, skipped, stale-SHA or unrelated smoke test is not PASS. Separate source tests, authenticated admin E2E, non-production apply integration and production evidence.
- The actual 436-row workbook remains an acceptance fixture. Report exact row/column/sheet counts and mismatches; do not infer success from a DQS badge or a UI showing 436 rows.

### 8.7 Delivery and stop rules
- Commit only on `p5/unified-import-wizard` / the existing P5 PR path, keep diffs P5-only and sync normally with latest `main` before acceptance. Never force-push or rewrite history.
- Do not open duplicate PRs. Do not merge; P1 alone owns merge. Do not change shared `AGENTS.md`, `ACTIVE_HANDOFF.md`, global backlog or other owners' checkpoints.
- Before stopping, update this checkpoint with current branch SHA, main SHA, PR state, exact test commands/results, workflow IDs/conclusions, real artifact status and one next executable action.
- Final report must say what changed, where, exact evidence, what remains blocked and the next action. Never say "completed" when a parser/test is merely authored or CI is queued.

## 9. One-message bootstrap — paste this at the start of every P5 session

```text
أنت المبرمج الخامس P5 في مشروع Report-Engainall/Nasr1. مهمتك الوحيدة مركز البيانات / الاستيراد الموحد. مرجعك الدائم الوحيد هو docs/execution/PROGRAMMER_5_IMPORT_CENTER_HANDOFF.md على الفرع p5/unified-import-wizard والطلب #710.

اقرأ سياسة P5 ونقطة التوقف من هذا الملف أولًا، ثم حدّث مرة واحدة فقط الحالة الحية لرأس فرع P5 والطلب #710 والاختبارات المرتبطة به، وسجّل أي تغير جديد. لا تفحص المستودع كاملًا، ولا تعيد ما أُنجز، ولا تنشئ محركًا أو شاشة أو PR موازيًا.

هذه الرسالة مع أمر التشغيل الدائم من المالك تفويض مستمر لتنفيذ مهام P5، وليست مجرد مزامنة أو وضع استعداد. ابدأ من رأس الفرع الحقيقي، وافحص حالة CI والجزء المعني فقط، ثم نفّذ أعلى مهمة مستقلة ضمن ملكية P5 مباشرة؛ لا تطلب أمر بدء مكررًا.

حافظ على جميع الأعمال المقبولة، ولا تنشئ محركًا أو واجهة أو PR موازيًا. لا تتدخل في P1/P2/P3/P4. لا تتدخل في P1/P2/P3/P4. لا تكتب إلى Supabase الإنتاجي، ولا تشغّل migrations أو RPC اعتماد إنتاجي، ولا تنشر، ولا تدمج إلى main؛ الدمج من اختصاص P1. لا تستخدم Bolt أو Lovable أو Vercel كبيئة تطوير أو اختبار، ولا تستخدم خدمات أو ذكاء اصطناعي مدفوع.

التزم بسياسة التقنية في checkpoint: قراءة ملفات محدودة الذاكرة، CSV بترميز وفاصل مكتشفين مع الحفاظ على بصمة البايتات، XLSX بتدفق ZIP/XML إلى صفوف محدودة الذاكرة، كشف نوع كل ورقة وتعيين كل عمود دون تخمين، إبقاء الأسعار الثلاثة منفصلة، عدم تحويل المفقود إلى صفر، وحجر كميات المخزون حتى تسوية P2. لا تضف مكتبة أو تستبدل المحرك إلا بدليل توافق/ترخيص/أداء واختبار فعلي.

تظل مطابقة الصنف الموجود وتحديثه بدل تجاوزه محظورة حتى يسلّم P2 عقد upsert آمنًا ومعتمدًا. الموردون وقوائم الأسعار المستقلة والطلبات والقيود تبقى محظورة حتى تتوفر معاملات اعتماد خادمية آمنة. لا تدّعِ اختبار ملف 436 صفًا ما لم أرفق ملف XLSX الأصلي وتُشغّل عليه اختبارًا موثقًا.

بعد تحديث الرأس والحالة، اذكر الفرع والطلب وآخر SHA وحالة CI في ملخص التنفيذ، ثم استمر تلقائيًا في أعلى مهمة مستقلة ضمن ملكية P5. لا تتوقف عند تحديث الذاكرة أو التقرير، ولا تنتظر أمر بدء مكررًا. الدمج والنشر وكتابة الإنتاج تبقى خارج صلاحية P5.
```

## 10. P1 review fix — XLSX worksheet relationship paths (2026-12-01)

- P1 identified a narrow escaping mismatch in comment 7298435541: the previous guard matched two consecutive backslashes and the literal two-character sequence backslash+zero, not one Windows separator and an actual NUL.
- P5 corrected the guard to test one backslash (source literal `target.includes("\\\\")`) and an actual NUL (source literal `target.includes("\\0")`), while retaining URI, query/fragment, and package-root traversal checks.
- The resolver is now directly testable. Regression coverage proves that a valid relative path resolves, a single Windows backslash is rejected, and an actual NUL character is rejected. The integration fixture now uses one runtime backslash rather than two.
- Source/test commits: `29dce0619cb38aa68328d88f49efc5f76bcadd95` (parser fix), then `4e5b5895a1de2f81259f54b594f102e92530ecdb` (regressions).
- On SHA `4e5b5895...`, exact-head P1 run `46560172967` and P2 run `46560172857` were **QUEUED**. Vitest and TypeScript were not run locally in this session; no PASS is claimed. After this checkpoint commit, only checks tied to the final new PR head can establish current acceptance.
- Before this checkpoint update the branch was `105 ahead / 0 behind`, with merge base `9f64b4579624e4b8c436fcfe1f94bf4abe6301a3`. This documentation commit is separate; read the live PR head for the final comparison.
- The original 436-row Onyx workbook is still unavailable as a binary fixture; no authenticated admin import/apply test is proven. Product snapshot application remains fail-closed pending P2's secure server upsert. Supplier/order/independent-price-list/movement application remains blocked pending owner-approved server contracts.
- Next action: P1 re-reviews this exact fix and accepts the PR only after exact-final-head CI completes. P5 does not merge, deploy, or write to production.
