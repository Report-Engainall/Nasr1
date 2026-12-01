# NASR1 — ACTIVE EXECUTION HANDOFF
**Updated:** 2026-12-01  
**Repository:** `Report-Engainall/Nasr1`  
**Integration branch:** `main`  
**This is the only live session handoff.** Read this file first; do not start from old reports.

## 1. Start here — maximum 30 seconds
1. Read this file only. Fetch the current `main` head once and record the SHA. Latest verified application/integration merges: `4a25e70f4608da6f10be7e7b154ea982823adb8e` (P3 PR #700, evidence-integrity intelligence base) and `07f28b3a0c7ca53fefbf461d49e8d383153a7a29` (P1 PR #709, inventory-transfer endpoint replay/FEFO PostgreSQL 17 acceptance). Main head immediately before this handoff checkpoint update: `1252e38943a43fdc6a437b675fddfa14f41cf150` (latest live main head verified for this P1 checkpoint). Execution-control PRs #706 and #708 remain merged. P1 alone maintains this handoff. Fetch `main` once at the next launch and record its live SHA.
2. Refresh the state/head of the PRs listed below. A PR being open, mergeable, or having an old PASS does not mean it is accepted. Use the current PR head and exact-head checks.
3. Take the next unblocked implementation item from your owner lane and start editing. Do not repeat repository discovery, full architecture scans, old audits, or reread the master specification. Read only the task's code, direct callers, server contract and focused tests.
4. Do not redo anything already merged into main. Do not open a second PR for an outcome already covered below.


## 1.1. No memory-only startup or silent stop — mandatory

**A memory/context update is setup, not execution.** The phrase `تم تحديث الذاكرة` (or its English equivalent) must never be the only response or the final action of a launch.

1. Use this file as the only project-state memory. Do not create another memory/checkpoint file or spend the launch repeatedly refreshing/summarizing context.
2. After reading the start section and the assigned owner block, continue immediately in the same launch. Do not wait for the user to say "continue", repeat the prompt, or approve an already-authorized task.
3. The next action must be operational: inspect the exact assigned PR/source diff and then edit/repair code, run the required exact-head acceptance, or complete a ready merge. Reading files, updating memory, and announcing intent do not count as the action.
4. Do not end the launch with only a memory acknowledgement, a plan, a report, or "I will start". An unblocked owner must deliver a substantive implementation slice or complete a concrete acceptance/integration action.
5. If the main task is externally blocked, complete all independent local work for that task and continue other unblocked work in the owner's lane. Record only the precise blocker, supporting evidence, and next file/action.
6. Before ending, update the owner's checkpoint with the actual code/acceptance result and exact SHA. Never update the checkpoint merely to say that memory was updated.
7. If a tool or platform interrupts the session immediately after a context update, the next response must resume from this section and the existing owner checkpoint; do not repeat initialization.

**A launch is not considered started until its first concrete execution action has been performed.**

## 2. Work already merged — excluded from the backlog
These outcomes are already in main and must not be rebuilt: **#700** evidence-integrity intelligence base: P1 261 test files / 2,290 tests and strict TypeScript; broad P2 local authenticated Chromium/Supabase acceptance; dedicated PG17 acceptance (merge `4a25e70f`); **#709** inventory transfer endpoint replay/FEFO-lineage acceptance: 705-line PostgreSQL 17 test plus isolated database workflow step (merge `07f28b3a`); **#705** customer-supplied/unverified ERP document-review reference in Service Desk, print and XLSX (merge `b270ad56`); **#583** recurring shopping-list scheduler; **#673** safe Arabic RPC error messages for product facts; **#674** public product-image privacy in predictive search; **#676** cart recovery when catalogue detail lookup fails; **#678** PostgREST offset pagination/search acceptance; **#679** payment chronology and immutable receipt reprints; **#683** truthful Onyx connector-readiness states in the existing workspace; **#687** consolidated retention/decision/dead-stock/system-health capabilities.  
Also preserve all previously accepted work already named in AGENTS.md: customer returns/amendments/version history, ExecutiveLiquidityCommandCenter, replenishment recommendations and PO draft, AccountPersonalizationSettings, TaskQualityReviewCenter, supplier finance/due-date controls, opening-balance/bank reconciliation, product-image upload recovery, and PWA update recovery. Extend these only for a reproducible missing behavior; never rebuild them.

**Important boundaries:** #683 is a truthful readiness UI, not proof of live Onyx sync. #687 merged code, but any explicitly outstanding exact-head/local-PG17 acceptance item must be completed without rebuilding its implementation. Merged source is not evidence of hosted customer/tenant acceptance.

**Execution-control repair merged:** PR #708 adds the no-memory-only-startup rule to `AGENTS.md` and this handoff. Memory/context refresh is setup only; each unblocked owner must take a concrete implementation or acceptance action in the same launch. This PR changes no application code.

## 3. Active work queue — execute in parallel

| Owner | Existing PR / work | Required implementation outcome | Dependency / guard |
|---|---|---|---|
| **P1** Product/UI/integration + sole merger | **#699** customer finance, Customer 360 and mounted ERP-read UI; **#705 merged** structured ERP document references in Service Desk/print/XLSX | Finish the remaining customer financial-source flows in the existing screens: the customer sees only their own source-authorized documents/receipts; staff resolves the selected customer's source safely. Integrate accepted P2/P4 contracts; complete responsive/RTL/role-visible UI. | #705 is merged at `b270ad56`; do not rebuild it. Coordinate #699 with P2 #697 and P4 #686. No duplicate routes, panels, source selectors or ERP readers. |
| **P2** Database, transactions, inventory and security | **#697** customer financial-source routing; **#701** FEFO reservation reconciliation and shipment integrity; reconcile **#585** secure product-detail contract; support durable staging/checkpoint contract for #686 | Fix the known PostgreSQL 17 syntax failure in `record_customer_financial_source_reconciliation_evidence` (last recorded SQLSTATE 42601, statement 30); finish APP_ONLY/ONYX/MUTAKAMEL source isolation, idempotency and fail-closed behavior. Finish expired-lot reallocation, short/excess reservation repair, audit/replay safety and exact shipment settlement. Reconcile #585 once against current product-detail implementation and finish only genuinely missing secured fields/relationships and mounted edit/view behavior. | P2 owns schema/RPC/RLS/PG17. Do not mutate production or guess the active Supabase target. Do not build ERP transport/scheduler or duplicate UI. P2 supplies a stable typed staging/checkpoint contract to P4. |
| **P3** Intelligence, analytics and decisions | **#700 merged** evidence-integrity base; **#703** additive growth opportunities, decision proposals and demand what-if/stock coverage; #702 superseded | Finish the source-backed intelligence capabilities in existing workspace/engines: valid timestamps/currencies/units/precision, searchable and fully paginated decision queue, evidence-backed growth proposals and demand scenarios with 7/30/90-day coverage. Keep missing evidence WITHHELD; never invent money, profit, stockouts or actual outcomes. | **One-time overlap resolution is mandatory before more parallel edits:** #700 overlaps intelligence engines/components in #703; #702 overlaps `DailyDecisionBoard.tsx` and its tests in #703. Compare the exact diffs once, select one implementation per path, preserve unique tests/behavior, then close only proven duplicates. Merge the evidence-integrity base before rebasing any additive follow-up. Do not create another intelligence PR for these same outcomes. |
| **P4** ERP connectors and synchronization | **#686** read-only incremental ERP connector | Complete the existing provider-neutral connector: server-side read transport, safe mapping, incremental cursor, durable atomic staging/checkpoints, replay-safe retries, receipts, health and reconciliation handoff. Continue all local work even while vendor access is blocked. | P2 supplies and proves the durable store/authorization contract. Real transport remains disabled until the actual installed ERP edition/version, licensed module, official interface/template, approved credentials and sandbox are verified. No guessed endpoints or fake live-sync status. |

### Merge/acceptance lane — P1
- **#602** is CLOSED/SUPERSEDED by #709. Its unique 705-line PostgreSQL 17 endpoint replay/FEFO-lineage test and dedicated workflow execution were preserved byte-for-byte/behavior-for-behavior in #709 and merged to main as `07f28b3a`. The old feature branch was not deleted. Do not reopen or rebuild #602.
- **#605** is closed. Do not reopen it or repeat its investigation unless a current failing behavior proves the unique guard is absent.
- **Shared-control-file ownership:** P1 owns the global handoff structure, queue, merge ledger and main SHA; each owner may update only their own checkpoint/review-ledger block. Current #703 modifies only the P3 owner block in `ACTIVE_HANDOFF.md`; current #686 modifies only the P4 owner block; current #701 has no `ACTIVE_HANDOFF.md` change. Preserve these owner-scoped updates, remove any unrelated archive/dated-checkpoint changes if they reappear, and never replace the file wholesale from an old branch. P1 alone edits global structure, queue and merge decisions.
- Date-stamped files such as `docs/execution/P1_CUSTOMER_FINANCE_DELIVERY_CHECKPOINT_2026-11-28.md`, `P2_ERP_SYNC_DURABLE_CHECKPOINT_STORE_2026-11-28.md`, `P4_ERP_READ_SYNC_EDGE_CONFIGURATION_2026-11-28.md`, and the P3 task checkpoints are supporting task evidence, not session entry points. Read one only when the exact active task needs a technical detail; do not chain-read them or start a session from them. Keep one global session handoff only.
- **#680/#698** are older P3 evidence fixes potentially represented in #700. Compare once; preserve any unique missing assertions, then retire duplicate PRs only after verifying the selected code contains them.
- Older open PRs not named in the four owner lanes are **reconciliation-only**, not automatic work. In one pass, compare each against current main and the active PRs; carry forward only a real, unique missing behavior. Close/supersede only after its unique code and tests are preserved. Never revive an old PR merely because it remains open.
- Do not copy stale head SHAs or CI states from this file or a PR description. Fetch current PR metadata and exact-head workflow status immediately before merge.

### Product visibility and end-to-end completeness — mandatory in every owner lane
- An implemented service, RPC, route, engine, export or permission is **not complete** while the authorized user cannot reach and use it in the application. Expose existing hidden capabilities in the correct existing customer/admin screen and role-based navigation; wire every visible action to its real handler and server contract. Remove dead buttons, inert placeholders and unmounted components.
- **P1:** finish #699's customer financial flows in the existing routes and Data Center; #705's Service Desk, print and XLSX reference flow is merged. Surface any remaining already-built capability only in its existing screen; verify role visibility, RTL/mobile layout and loading/empty/error/success states by targeted route/caller tracing.
- **P2:** expose existing authorized database workflows through usable screen actions; verify RLS/RPC/tenant/warehouse boundaries and transaction outcomes. Never expose protected financial or stock fields to the wrong role.
- **P3:** mount existing intelligence engines in the established IntelligenceWorkspace or their existing role-appropriate surfaces, with source coverage, evidence, timestamp, unit/currency and WITHHELD states visible. Never create parallel engines or claim unsupported predictions.
- **P4:** make connector readiness, last successful read, source, watermark, failures and next permitted action visible in the existing Integration Hub. Keep unverified live transport and all ERP writes disabled.
- Prioritize core B2B journeys first: catalog/product details and prices, cart/checkout/order lifecycle, customer account/documents, product/inventory/procurement, supplier/finance, ERP import/read/sync and decision/analytics. Add a missing capability only as a complete vertical slice grounded in the canonical specification and actual user workflow; do not turn suggestions into disconnected widgets or documentation tasks.

## 4. Operating rules — result first, no loops
- All four owners work **at the same time** on disjoint paths. Every unblocked owner must complete at least one substantial, usable vertical slice per launch; complete multiple related user-visible outcomes in the same launch whenever they can be finished safely without shared-file collisions. Do not stop after writing a plan or report.
- A vertical slice includes the real UI/consumer, typed contract, service behavior, server authorization/data path where applicable, failure/retry states and focused regression proof. A route, button, test-only PR, placeholder, disconnected component or unmounted API is not delivery.
- Start from the existing PR/code. Do not restart architecture discovery. Do not rebuild accepted work. Do not split one feature into serial UI-only/API-only/test-only micro-PRs.
- P1 assigns exact file ownership before concurrent work. One programmer owns each source file per launch. Shared control files have one coordinator; no P2/P3/P4 branch may rewrite AGENTS.md, the global queue, or the global acceptance matrix.
- Resolve each failing test at its root in the same workstream. Do not rerun unchanged code, inflate timeouts, run unrelated full suites, or transfer PASS between SHAs. Run the smallest changed-flow tests plus mandatory security/finance/inventory invariants.
- Before starting a different task, commit and push the completed coherent slice to its existing feature branch/PR. Update your owner checkpoint below after each completed slice and before ending/handing off. If disconnected, commit locally and push/update the shared checkpoint as the first action after reconnection. Never leave the next session guessing.
- Update only your owner block below using the latest file SHA; if another update wins the race, refetch and reapply only your block. Never replace or erase another owner's checkpoint. P1 alone updates the global main SHA, queue order and merged/excluded section after integration.
- Each handoff must include: outcome now usable; PR/branch; exact commit SHA; focused commands/checks actually run and result; any precise blocker; the next concrete source file/action. No diary and no generic “continue testing”.
- No more than one unchanged retry. After a failure, inspect the failing assertion/log once, fix its root cause, then run the affected check on the changed SHA.
- Do not claim PASS for QUEUED/IN_PROGRESS/SKIPPED/CANCELLED jobs, mergeability flags, authored-but-unrun tests, or a different SHA. Do not claim a feature is live because a route, RPC, table or adapter exists; prove its user journey and server boundary.

## 5. Technical and safety boundaries
- Keep the existing TanStack Start/TypeScript application architecture. Use strict TypeScript, typed domain contracts, PostgreSQL 17, deterministic Decimal/BigInt-safe arithmetic where required, tenant-scoped RLS/RPC, idempotency and immutable audit. Do not introduce a new framework/language/database just to appear “more advanced”; change stack only for a proven performance/security/maintenance gain.
- B2B pricing remains server-authoritative. Never expose cost, margin, base price, another tier's price, supplier financials, another tenant's data, or protected identifiers to unauthorized client roles.
- Unknown values remain unknown, not zero. No fabricated balances, invoices, payments, tax, FX, stock, supplier dates, delivery status, expected profit or AI results.
- No production Supabase SQL/migrations/RPC/Edge writes, no secret changes, and no deployment until the exact running application's Supabase project is independently verified and the owner explicitly authorizes that operation.
- No Vercel build/deploy/preview/agent/quota use for routine work. Preserve hosting quota for the explicitly authorized final verification only. Bolt New, Lovable/Lovable Cloud and paid AI are prohibited.
- Local/isolated PostgreSQL 17, GitHub Actions, Vitest, strict TypeScript and Chromium are the default free checks. No Vercel deployment is implied by a GitHub merge.
- ERP facts: existing Aghbari XLSX/CSV exports are not a live ERP connection. Do not claim live sync or invoke external ERP until vendor/version/licence/interface/credentials/sandbox are verified. Keep external write flows disabled.
- Release stays **NO-GO** until real customer/admin journeys, security/finance/inventory checks, exact-SHA CI, post-merge checks, actual runtime target and owner-authorized hosted verification are complete.

## 6. Owner checkpoints — update your block, do not append a new report

**P1 — Product/UI/integration**
- State: active; #699 remains Draft/open and unmerged. P1 implementation and focused P1/PG17 acceptance are complete on its exact head; full acceptance remains blocked by the local P2 finance-print job and source dependencies. No duplicate route or receipt-print component is needed.
- Main inspected immediately before this checkpoint update: `1252e38943a43fdc6a437b675fddfa14f41cf150`. Latest verified application merges remain #700 `4a25e70f4608da6f10be7e7b154ea982823adb8e` and #709 `07f28b3a0c7ca53fefbf461d49e8d383153a7a29`.
- #699 — [PR](https://github.com/Report-Engainall/Nasr1/pull/699), branch `p1/customer-financial-source-ui-guard-20261127-r2`, head `1bcab228cad013960e604841ad695d14ce61ef69`, base `c2186eed849052703efebaf002c7c3065df65d94). P1 run [46546118699] **SUCCESS** (Vitest, P1/P4 strict TS and production build); PostgreSQL 17 run [46546118724] **SUCCESS**. P2 run [46546118673] has public UI smoke and authenticated infrastructure **SUCCESS**, while local Supabase job [142298884477] remains **IN_PROGRESS** at step 52 (finance-document and operational-task print in Chromium); hosted customer/order/tenant E2E **SKIPPED**. Do not transfer results from another SHA.
- #699 scope is 29 changed paths: existing Customer 360, customer invoice/statement/payment and service-portal screens, read-only ERP/Onyx workspace UI, customer-only receipt self-service, typed source/statement parsers, tests, styles and focused workflow/typecheck configuration. P1 verified the customer source is resolved from the server and revalidated around reads/prints; external ONYX/MUTAKAMEL reads do not fall back to APP_ONLY ledger data. `CustomerPaymentReceiptSelfServiceActions` is already mounted in `CustomerPayments` behind the APP_ONLY source guard and has tests for source changes during list/print and final delayed printing; do not add a duplicate mount. The 500-row partial-details correction and source snapshot timestamp clarification remain valid.
- Dependency #697 (P2) current head `ac178d55355d8d1b64ec37c3265c63139028fa33`: P2 run [46545101821] remains **IN_PROGRESS** at step 20, testing APP_ONLY/ONYX/MUTAKAMEL cutovers, Maker/Checker and no-ledger-fallback on PostgreSQL 17. Public UI and auth infrastructure jobs are **SUCCESS**; hosted E2E **SKIPPED**. P2 owns its SQL/RPC/RLS and database acceptance; P1 made no migration edits.
- Dependency #686 (P4) current head `e4927a3f5455e444fae8d4c50f9c77e2ac54fb9d`, based on current main `1252e389...`, Draft. Exact-head P1 [46548832952] and PG17 [46548833183] are **QUEUED**; P2 run [46548832951] public UI smoke **SUCCESS**, auth infrastructure gate **QUEUED**, and local Supabase order/tenant job [142308449747] **QUEUED**. Latest inspected test blob is `5ee997cf05d65e5c9b371679593b745a9fd01cda`; the durable-checkpoint migration remains unchanged at blob `203ad0bb026fa4886d2da1b7b7510787b6b04dff`, identical to the version that failed PG17 with SQLSTATE 42601 at statement 29 in `persist_erp_sync_page_atomically`. P1's latest blocker comment is [7296873712](https://github.com/Report-Engainall/Nasr1/pull/686#issuecomment-7296873712); no P4 acceptance is claimed until the migration changes and exact-head PG17 passes. Live ERP transport remains disabled.
- #701 (P2 FEFO) current head `b888d2af8bc861eb2909142d865ba42886daab6b`, Draft, still based on `1955180fd4b48c528a01a03f16474a96440af2b1`. P1 [46548630852] **SUCCESS** and PG17 [46548630804] **SUCCESS**. P2 run [46548630911] public smoke **SUCCESS**, auth infrastructure **SUCCESS**, and local Supabase/order/tenant job [142305878036] **IN_PROGRESS** at step 45 (authenticated order persistence and cross-tenant denial in Chromium); hosted customer/tenant test **SKIPPED**. P2's latest fixture-only correction is script blob `8b2893cd8d56e658251cc1c3538257b6dd118fbb`: it depletes all eligible free FEFO lots within authorized active warehouses with matching aggregate adjustments and immutable movements, then asserts zero eligible free stock. P1 reviewed this approach in comment [7296887473](https://github.com/Report-Engainall/Nasr1/pull/701#issuecomment-7296887473); keep Draft until the exact-head local P2 suite is terminal SUCCESS.
- #703 (P3) current head `37899fdb1bc8d719ab3016e03d9b92ee0dfed408`, non-Draft but still based on `d6607c5c2fb2d94158c5e67e98f15cd4839e93d4`. Exact-head P1 [46548875911], P2 [46548875996], and PostgreSQL 17 [46548875944] are **QUEUED**. P1 reviewed the additive shared workflow/typecheck coverage and narrowly scoped DailyDecisionBoard keyboard test in the existing E2E harness; see comment [7296885389](https://github.com/Report-Engainall/Nasr1/pull/703#issuecomment-7296885389). This is an integration review, not merge approval. Synchronize normally with current main and obtain exact-head terminal results before merge.
- #710 (P5 unified data-center import wizard) — [PR](https://github.com/Report-Engainall/Nasr1/pull/710), head `fb30f91ad15b7958846784ee7e03cc56a59f2528`, based on `1955180fd4b48c528a01a03f16474a96440af2b1`, Draft. P1 [46549170705] and P2 [46549170566] are **QUEUED**. P1 reviewed the file-first mapping/preview allowlists and found an unsafe product-apply dependency: existing apply RPC skips existing item codes and casts missing/invalid base/tier prices to zero. P1 acceptance comment [7296924375](https://github.com/Report-Engainall/Nasr1/pull/710#issuecomment-7296924375) requires a safe P2 update-or-insert RPC preserving unknown prices or fail-closed disablement of product snapshot apply while leaving read/detect/map/review/stage available. No production import acceptance claimed.
- #699 synchronization evidence: **155 commits ahead / 18 behind** current main, merge base `c2186eed849052703efebaf002c7c3065df65d94`. Changed paths overlap current-main P1 workflow/typecheck files and P2's PostgreSQL workflow. Preserve both owners' additions; do not overwrite shared checks, force-push, or merge the stale base. No production database write, deployment, live ERP call, or Vercel operation performed.

**P2 — Database/transactions/inventory**
- State: active
- Current PRs: #697, #701; reconcile #585; support #686
- Last completed slice / exact SHA:
- Focused acceptance actually run:
- Blocker (if any):
- Next concrete file/action:

**P3 — Intelligence/decision systems**
- State: active
- Current PRs: #700, #702, #703; reconcile #680/#698
- Last completed slice / exact SHA:
- Focused acceptance actually run:
- Blocker (if any):
- Next concrete file/action:

**P4 — ERP connector/synchronization**
- State: #686 remains Draft/open and unmerged. Current P4 implementation checkpoint: `088600452b3fb284c5b7f1c7e6ba7acec241b2c2`.
- PR/branch: [#686](https://github.com/Report-Engainall/Nasr1/pull/686), `p4/erp-read-only-incremental-core-20261127`. Latest main observed at checkpoint: `ba9e3ab0a040b6d4be780201bf9b7f48512a3638`; compare status before this handoff update: 261 ahead / 2 behind, merge base `1252e38943a43fdc6a437b675fddfa14f41cf150`. No force-push or branch-history rewrite; current main's handoff content is preserved, but an ancestry merge with the two new main commits remains outstanding.
- Last completed implementation slice: removed `persist_erp_sync_page_atomically` and its ACL statements from the parser-sensitive staging migration; moved the unchanged RPC signature/body into a single-statement migration `20261128010100_erp_sync_durable_checkpoint_persist_fn.sql`, with isolated REVOKE and service-role GRANT migrations `20261128010200...` and `20261128010300...`. Added an in-function `auth.role() = service_role` guard before validation/writes. Fixed the canonical fixture's widened provider/object literals and updated five denied-response assertions for `retry_after_ms: null`.
- Current changed-file blobs: staging migration `09993ea45798d99dc717157e0b54e4ede76d0a22`; persistence function migration `fbbd4140bf7a26a5a0d60425201bbe126c202f52`; REVOKE `9d3ca248fb9179c4171c7394836c2d69fbb22f26`; GRANT `b084e4dc9948ba990925b46360a2e13f0f311206`; strict fixture test `ae40d1f849149143918b1dde36a9c69f74f8a7ba`; handler test `39f512d6d9c0b47ec8cb99eb93feae0da4a74b5e`.
- Focused acceptance on exact code SHA `088600452b3fb284c5b7f1c7e6ba7acec241b2c2`: P1 Admin Context run [46550146986] **QUEUED**; dedicated PostgreSQL 17 run [46550146931] **QUEUED**; P2 Critical Paths run [46550147210] **IN_PROGRESS**. No PASS is claimed; outcomes on prior SHAs do not transfer.
- Remaining blockers: exact-head CI; normal ancestry sync with current main; P1's protected Integration Hub action binding; actual Onyx/Al-Mutakamel edition, licensed module, official API contract, approved credentials and sandbox remain unverified. Live provider transport stays disabled.
- Next concrete action: inspect only failed jobs on SHA `0886004...`; fix P4-owned failures and rerun exact-head gates. Complete the normal main ancestry sync when P1's current handoff commits are available for a non-conflicting merge. Keep #686 Draft; P1 alone decides merge.
- Safety: no vendor request, hosted/production DB operation, migration deployment, inventory mutation, financial posting, deployment or secret change was performed.
## SHARED REVIEW LEDGER — فهرس المراجعات الهندسية المشتركة

هذا هو سجل المراجعات الموحد داخل نقطة الاستئناف الوحيدة. لا تُنشأ سجلات أو ملفات مراجعة موازية. يحدّث كل مالك قسمه فقط؛ P1 يملك بنية السجل والفهرس العام وقرار الدمج.

**الحالات:** `CLAIMED` حُجز النطاق؛ `IN_PROGRESS` جارٍ؛ `VALID` نتيجة صالحة للبصمات المسجلة؛ `NEEDS_FIX` عيب مثبت؛ `BLOCKED` تبعية محددة؛ `STALE` تغيّر نطاق أو اعتماد مؤثر؛ `SUPERSEDED` استُبدل بتنفيذ أحدث.

**الحقول الإلزامية لكل سجل:** المجال والملفات؛ المالك؛ الفرع/PR؛ SHA المراجع؛ Git blob SHA لكل ملف؛ المستدعون والعقود والصلاحيات المؤثرة؛ نطاق الفحص؛ الحالة والعيب/السبب الجذري؛ المعالجة؛ الاختبارات ونتائجها ورقم التشغيل وSHA؛ الخطوة التالية. لا يُنقل PASS إلى SHA مختلف.

### مراجعات P1
- المجال: عرض فواتير ومدفوعات ERP للعميل في نافذة التفاصيل الجزئية.
- الملفات: `src/components/CustomerExternalAccountStatement.tsx`, `src/components/CustomerExternalAccountStatement.test.tsx`.
- الفرع/PR: `p1/customer-financial-source-ui-guard-20261127-r2` / #699.
- SHA: `1bcab228cad013960e604841ad695d14ce61ef69`.
- البصمات: المكوّن `de8118093db40b9907b27374f463d9b5dddfe5cf`؛ الاختبار `da64c6b72e174408b3e5572ef5b3f650fbb86154`.
- العقد/النطاق: `CustomerExternalStatement.details_partial` و`source_as_of`؛ اختبار عدم ادعاء غياب الحركات خارج أحدث 500 سجل، والتمييز بين وقت لقطة المصدر ووقت اكتمال المزامنة.
- النتيجة: P1 [46546118699] **SUCCESS** وPG17 [46546118724] **SUCCESS** على SHA `1bcab228...`; P2 [46546118673] ما زال **IN_PROGRESS** في قبول طباعة مستندات المالية والمهام التشغيلية في Chromium (step 52؛ hosted E2E **SKIPPED**). النتيجة الإجمالية **IN_PROGRESS** حتى اكتمال P2 واعتماد #697/#686.
- العيب والمعالجة: رسالة نفي وجود الحركات كانت تتجاهل `details_partial`؛ أضيفت رسالة حذرة واختبارا partial/full.
- الإجراء التالي: إكمال قبول P2 على الرأس نفسه، ثم مزامنة #699 مع عقود P2/P4 وmain قبل أي قرار دمج.

- المجال: مراجعة تكامل P3 لملفات التحكم المشتركة.
- الملفات: `.github/workflows/p1-admin-context-verification.yml`, `tsconfig.p1-typecheck.json`, `e2e/public-storefront-smoke.spec.ts`.
- المالك/المصدر: P1 review لـP3 PR #703، الرأس `37899fdb1bc8d719ab3016e03d9b92ee0dfed408`.
- النطاق: تحققت من أن تسجيل اختبارات P3 في workflow وstrict TypeScript إضافي، دون إزالة ضوابط حالية؛ وراجعت إضافة اختبار keyboard navigation محدود للوحة القرارات.
- النتيجة: **REVIEWED / CI QUEUED**؛ P1 [46548875911] وP2 [46548875996] وPG17 [46548875944] ما زالت QUEUED. تعليق المراجعة [7296885389](https://github.com/Report-Engainall/Nasr1/pull/703#issuecomment-7296885389). لا تمثل المراجعة موافقة دمج.
- الإجراء التالي: انتظار الاختبارات ثم مزامنة الفرع مع main الحالي.

- المجال: مراجعة قبول إصلاح Fixture مخزون FEFO المملوك لـP2.
- الملفات: `scripts/test-inventory-batch-fefo.mjs`، blob `8b2893cd8d56e658251cc1c3538257b6dd118fbb`.
- المالك/المصدر: P2 PR #701، الرأس `b888d2af8bc861eb2909142d865ba42886daab6b`.
- العيب/المعالجة: فشل assertion سابق لأن الاختبار افترض أن سحب دفعة واحدة يصفّر رصيد المنتج/المستودع كله (المتبقي 92.125). الإصلاح يزيل كل المخزون الحر المؤهل ضمن مستودعات المدير النشطة المصرح بها، مع مطابقة أرصدة المجاميع وحركات التسوية، ويثبت صفر المخزون الحر قبل اختبار العجز.
- النتيجة: **REVIEWED / ACCEPTANCE IN_PROGRESS**؛ P1 [46548630852] SUCCESS، PG17 [46548630804] SUCCESS؛ P2 [46548630911] remains **IN_PROGRESS** at authenticated order persistence/cross-tenant denial (step 45; hosted E2E **SKIPPED**). تعليق P1 [7296887473](https://github.com/Report-Engainall/Nasr1/pull/701#issuecomment-7296887473). لا تعديل لأي Migration أو RPC مملوك لـP2.
- الإجراء التالي: قبول تشغيل P2 المحلي exact-head فقط عند terminal SUCCESS.

- المجال: مراجعة موصل ERP واعتماد checkpoint.
- الملفات: `src/lib/erp-connectors/readonly-sync.test.ts`, `supabase/migrations/20261128010000_erp_sync_durable_checkpoint_staging.sql`.
- المالك/المصدر: P4 PR #686، الرأس الحالي `e4927a3f5455e444fae8d4c50f9c77e2ac54fb9d`.
- النتيجة: **BLOCKED**؛ migration blob `203ad0bb026fa4886d2da1b7b7510787b6b04dff` لم يتغير عن نسخة SQLSTATE 42601 statement 29؛ P1 [46548832952] وPG17 [46548833183] QUEUED. P1 أبلغ P4 بالـblob الثابت والتوقف عن إعادة تشغيل PG17 حتى تعديل migration، تعليق [7296873712](https://github.com/Report-Engainall/Nasr1/pull/686#issuecomment-7296873712).
- الإجراء التالي: انتظار تعديل migration المملوك لـP4 وإعادة قبول exact-head.


- المجال: مراجعة قبول واجهة مركز البيانات الموحد (P5).
- الملفات: `src/components/UnifiedImportEngine.tsx`, `src/lib/unified-import.ts`, `src/lib/onyx-snapshot-preview.ts`.
- المالك/المصدر: P5 PR #710، الرأس `fb30f91ad15b7958846784ee7e03cc56a59f2528`.
- النطاق: generic `price` يبقى غير معيّن؛ شرائح التسعير منفصلة؛ تصنيف المورد/الطلب/قائمة الأسعار المستقلة لا يمر عبر مسار المنتجات؛ أرصدة المخزون تبقى لقطة للتسوية؛ معاينة العميل/الصنف تعرض حقول allowlist فقط.
- النتيجة: **BLOCKED**؛ زر اعتماد الأصناف ما زال يستدعي RPC قديمًا يتخطى item_code الموجود ويحوّل الأسعار المفقودة/غير الصالحة إلى صفر؛ هذا يخالف unknown-is-not-zero. P1 comment [7296924375](https://github.com/Report-Engainall/Nasr1/pull/710#issuecomment-7296924375) يطلب RPC آمن update-or-insert أو تعطيل اعتماد منتجات fail-closed مع إبقاء الرفع والقراءة والتعيين والمعاينة.
- الاختبارات: P1 [46549170705] وP2 [46549170566] **QUEUED** على الرأس الدقيق؛ لا PASS حتى الآن. لا اعتماد إنتاجي.
- الإجراء التالي: انتظار تعديل P5 للواجهة/التكامل واعتماد P2 لعقد الكتابة الآمن، ثم إعادة فحوص exact-head.

### مراجعات P2
- يحدّث P2 هذا القسم فقط عند مراجعة SQL/RPC/RLS/المعاملات؛ لا يُسجل PASS دون SHA ورقم تشغيل فعلي.
- لا توجد مراجعة جديدة مسجلة من P2 في هذا التحديث.

### مراجعات P3
- يحدّث P3 هذا القسم فقط عند مراجعة محركات القرار والتحليلات والأدلة؛ لا يُسجل PASS دون SHA ورقم تشغيل فعلي.
- لا توجد مراجعة جديدة مسجلة من P3 في هذا التحديث.

### مراجعات P4
- المجال: إصلاح محلّل ترحيلات Supabase لعقد مخزن ERP الدائم، وحراسة صلاحيات RPC، وتصحيح اختبارات type/response؛ المالك P4؛ PR #686؛ SHA الكود `088600452b3fb284c5b7f1c7e6ba7acec241b2c2`.
- الملفات: `supabase/migrations/20261128010000_erp_sync_durable_checkpoint_staging.sql` (blob `09993ea45798d99dc717157e0b54e4ede76d0a22`); `20261128010100_erp_sync_durable_checkpoint_persist_fn.sql` (`fbbd4140bf7a26a5a0d60425201bbe126c202f52`); `20261128010200_erp_sync_durable_checkpoint_persist_revoke.sql` (`9d3ca248fb9179c4171c7394836c2d69fbb22f26`); `20261128010300_erp_sync_durable_checkpoint_persist_grant.sql` (`b084e4dc9948ba990925b46360a2e13f0f311206`); `src/lib/erp-connectors/readonly-sync.test.ts` (`ae40d1f849149143918b1dde36a9c69f74f8a7ba`); `src/lib/erp-connectors/erp-read-sync-handler.test.ts` (`39f512d6d9c0b47ec8cb99eb93feae0da4a74b5e`).
- السبب الجذري: CLI migration splitter كان يضمّ الأوامر التالية إلى prepared statement واحدة عند رؤية المعرّف `persist_erp_sync_page_atomically` الذي يحتوي `atomic`. الإصلاح يحافظ على توقيع RPC المتفق عليه مع P2 ويعزل CREATE FUNCTION وREVOKE وGRANT في ثلاثة ملفات أحادية العبارة، ويمنع أي caller لا يحمل `service_role` من الوصول إلى جسم SECURITY DEFINER قبل أي كتابة.
- إصلاحات الاختبارات: تثبيت `provider/objectType` كـliteral types في fixture القانوني، وإضافة `retry_after_ms: null` إلى خمسة توقعات الرفض المتأثرة بالعقد الحالي.
- النتيجة: `IN_PROGRESS`؛ إصلاحات المصدر committed، لكن P1 [46550146986] وPG17 [46550146931] QUEUED، وP2 [46550147210] IN_PROGRESS على SHA نفسه. لا PASS.
- الإجراء التالي: مراجعة سجلات حالات الفشل فقط بعد اكتمال الوظائف؛ لا ترفع Draft ولا تُفعّل النقل الحي أو تنفذ ترحيلات إنتاجية.
---

---
**Historical record policy:** `docs/bolt-source-reconciliation/CURRENT_EXECUTION_STATE.md` (837 KB, last live header 2026-11-28) is legacy evidence only. Never read it at session start and never copy its old queue/status into a new launch. Consult a narrow historical section only when a current source change or failing test explicitly requires it. The canonical screen matrix is also historical acceptance evidence; fetch only the directly affected row(s), never scan the full 530 KB file at every launch.
