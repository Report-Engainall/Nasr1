# P5 — Unified Data Center Import Center Handoff

> **Start here.** This is the private execution checkpoint for programmer 5. Read this file first in every new session and continue from the recorded branch/PR/next action. Do not restart repository-wide audits, repeat completed work, or take over P1–P4 workstreams.

## 1. Live execution pointer

- Repository: Report-Engainall/Nasr1
- Main branch: main (truth; never code directly on it)
- P5 branch: p5/unified-import-wizard
- Current PR: #710 — automatic/manual unified import mapping wizard: https://github.com/Report-Engainall/Nasr1/pull/710
- PR base SHA at creation: 1955180fd4b48c528a01a03f16474a96440af2b1
- Latest P5 implementation SHA (code + authored tests): `50f2c5f8b68b953a8de54d4a27cd7c686ef8621e`. The execution-policy/checkpoint update was committed separately as `6269ef1561bbab36a83d6b0edd825f7c5af92978`; always fetch the live branch ref rather than treating either historical SHA as the next branch HEAD.
- Current main observed in the same session: `d6607c5c2fb2d94158c5e67e98f15cd4839e93d4`. PR #710 still has the original base `1955180fd4b48c528a01a03f16474a96440af2b1`; branch comparison reports 25 commits ahead / 2 behind. A normal, non-destructive sync with current main is required before final acceptance; do not force-push.
- PR status: open, draft, unmerged. Runs P1 `46547434909` and P2 Playwright `46547434924` were QUEUED for implementation SHA `50f2c5f...`; after the policy-only commit, P2 run `46547634312` was QUEUED for `6269ef1...`. No terminal PASS is recorded for these latest runs. Re-fetch live state before execution.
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

## 6. Next action — execution is gated by the owner

**Current mode: STANDBY / POLICY SETUP.** Do not edit source code, create commits, rebase, launch tests, open PRs, run deployments, or contact P2–P4 merely because a new session started. The bootstrap message below only loads this policy and synchronizes the live cursor. Wait until the owner sends a separate, explicit instruction such as `ابدأ التنفيذ` or names a concrete task.

After that explicit instruction only:
1. Refresh the current P5 branch head, PR #710, current `main`, and exact-head CI once. Compare the branch with current `main`; preserve existing commits and sync normally without force-push.
2. Read only the files directly involved in the requested outcome and their callers/tests. Do not restart the importer, rebuild mapping, or scan the whole repository.
3. Continue the existing P5 PR/branch; change only P5-owned paths. Run the smallest relevant tests first, repair root causes, then run required exact-head CI.
4. Keep update-existing products blocked until P2 provides an approved tenant-scoped, idempotent, audited upsert RPC. Keep unsupported suppliers, standalone price lists, orders and ledger/movement imports blocked until their own approved apply contracts exist.
5. The real 436-row XLSX is a required acceptance fixture once the owner attaches the actual binary file and an authorized non-production test path exists. Never say it was tested based on copied screen text.
6. Update this checkpoint with the verified result and stop. P1 alone decides/executes merge to `main`.

## 7. Current code changes awaiting validation — do not call complete

After the earlier mapping wizard implementation, these additional P5 changes were committed before the owner clarified the desired session gate:
- `7f8052f`: CSV encoding and delimiter detector (UTF-8/BOM, UTF-16 BOM, Arabic Windows-1256 fallback, and consistent `;`, tab, pipe, or comma delimiter detection); configurable streaming CSV parser and Excel `sep=` support.
- `81e6045`: focused CSV tests for delimiter detection, BOMs, Windows-1256, `sep=`, quoted delimiters/newlines and split chunk boundaries.
- `0b7086d`: wired detected CSV encoding/delimiter into file header preview, sample preview, full-file processing and persisted processing fingerprint; raw file hash remains byte-for-byte.
- `7ff2943`: changed XLSX worksheet reading to consume decompressed XML chunks and emit rows from a bounded row buffer instead of joining the full worksheet XML string.
- `a6c5f03`: handles a UTF-8 multibyte character split exactly at the bounded dialect-sniff prefix without misclassifying the file.
- `50f2c5f`: added a synthetic stored-ZIP XLSX regression fixture with a large inter-row XML segment.

**Validation status:** these changes are source edits and authored tests only. No local test run is recorded. Exact-head P1 `46547434909` and P2 Playwright `46547434924` were QUEUED on SHA `50f2c5f...`; no terminal CI result is available in this checkpoint. Review/execute tests before calling any of this PASS. The XLSX test is synthetic and does not substitute for the original Onyx 436-row workbook.

## 8. P5 execution policy — authoritative operating rules

### 8.1 Session discipline and control
- This checkpoint is P5's persistent source of truth. The user's bootstrap message means **load, synchronize, and wait** — it is not permission to implement.
- Never begin code changes until the user explicitly asks for execution in the current session. Do not infer approval from a pasted bootstrap, memory refresh, a status request, or a question about architecture.
- Once execution is authorized, start from the latest real branch/PR/CI state and the exact requested gap. Preserve all accepted code. No duplicate importer, second mapping wizard, parallel PR, unrelated cleanup, or full rebuild.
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

هذه الرسالة للتجهيز والمزامنة فقط وليست إذنًا بالتنفيذ. لا تعدّل كودًا، ولا تنشئ commit، ولا تعِد تأسيس الفرع، ولا تشغّل أعمالًا واسعة، ولا تبدأ أي مهمة حتى أرسل لك في رسالة مستقلة أمرًا صريحًا مثل: «ابدأ التنفيذ» أو أحدد المهمة المطلوبة.

عند صدور أمر التنفيذ: تابع من رأس الفرع الحقيقي والملفات والاختبارات المتعلقة بالمهمة فقط، وحافظ على جميع الأعمال المقبولة، ونفّذ تحسينًا فعليًا ضمن ملكية P5 فقط. لا تتدخل في P1/P2/P3/P4. لا تكتب إلى Supabase الإنتاجي، ولا تشغّل migrations أو RPC اعتماد إنتاجي، ولا تنشر، ولا تدمج إلى main؛ الدمج من اختصاص P1. لا تستخدم Bolt أو Lovable أو Vercel كبيئة تطوير أو اختبار، ولا تستخدم خدمات أو ذكاء اصطناعي مدفوع.

التزم بسياسة التقنية في checkpoint: قراءة ملفات محدودة الذاكرة، CSV بترميز وفاصل مكتشفين مع الحفاظ على بصمة البايتات، XLSX بتدفق ZIP/XML إلى صفوف محدودة الذاكرة، كشف نوع كل ورقة وتعيين كل عمود دون تخمين، إبقاء الأسعار الثلاثة منفصلة، عدم تحويل المفقود إلى صفر، وحجر كميات المخزون حتى تسوية P2. لا تضف مكتبة أو تستبدل المحرك إلا بدليل توافق/ترخيص/أداء واختبار فعلي.

تظل مطابقة الصنف الموجود وتحديثه بدل تجاوزه محظورة حتى يسلّم P2 عقد upsert آمنًا ومعتمدًا. الموردون وقوائم الأسعار المستقلة والطلبات والقيود تبقى محظورة حتى تتوفر معاملات اعتماد خادمية آمنة. لا تدّعِ اختبار ملف 436 صفًا ما لم أرفق ملف XLSX الأصلي وتُشغّل عليه اختبارًا موثقًا.

بعد المزامنة فقط، أجبني: «P5 جاهز وعلى وضع الاستعداد. الفرع/الطلب/آخر SHA وحالة CI: ...». ثم انتظر أمر التنفيذ ولا تبدأ من تلقاء نفسك.
```