# NASR1 — ACTIVE EXECUTION HANDOFF
**Updated:** 2026-12-01  
**Repository:** `Report-Engainall/Nasr1`  
**Integration branch:** `main`  
**This is the only live session handoff.** Read this file first; do not start from old reports.

## 1. Start here — maximum 30 seconds
1. Read this file only. Fetch the current `main` head once and record the SHA. Latest verified application/integration merges: `4a25e70f4608da6f10be7e7b154ea982823adb8e` (P3 PR #700, evidence-integrity intelligence base) and `07f28b3a0c7ca53fefbf461d49e8d383153a7a29` (P1 PR #709, inventory-transfer endpoint replay/FEFO PostgreSQL 17 acceptance). Main head immediately before this handoff checkpoint update: `d6607c5c2fb2d94158c5e67e98f15cd4839e93d4` (latest exact-head P1 acceptance checkpoint). Execution-control PRs #706 and #708 remain merged. P1 alone maintains this handoff. Fetch `main` once at the next launch and record its live SHA.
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
- State: active; #699 remains Draft/open and unmerged. P1 delivered a scoped customer ERP financial-view correctness fix on the existing P1 branch; current exact-head acceptance is running.
- Main inspected immediately before this checkpoint update: `65e0d878dfaf59e29b2aeb3540b9050124122eff`. Latest verified application merges remain #700 `4a25e70f4608da6f10be7e7b154ea982823adb8e` and #709 `07f28b3a0c7ca53fefbf461d49e8d383153a7a29`.
- #699 — [PR](https://github.com/Report-Engainall/Nasr1/pull/699), branch `p1/customer-financial-source-ui-guard-20261127-r2`, current head `1bcab228cad013960e604841ad695d14ce61ef69`, still based on `c2186eed849052703efebaf002c7c3065df65d94`; do not merge before normal synchronization and exact-head acceptance. New commits: component `f1d2caf168674e29ad37d77484524ff7d4f9e4bd`; regression tests/final head `1bcab228cad013960e604841ad695d14ce61ef69`. The complete #699 PR currently contains 29 changed paths: existing customer-finance screens and source gates (`AdminCustomer360`, `CustomerExternalAccountStatement`), customer service portal/document-review links, customer payment receipt self-service, ERP read-sync/Onyx workspace UI, typed source/statement contracts, focused tests, styles and workflow/typecheck configuration. The partial-500-row correction is specifically in `CustomerExternalAccountStatement.tsx` and its regression test; the PR must not be described as a two-file change. Root cause fixed: filtered invoice/payment views previously claimed “none exist” when the API had only returned the newest 500 rows; the view now states that older matching rows may exist when `details_partial=true`. Also relabelled `source_as_of` as a source snapshot time, not a synchronization-completion time. Both blobs verified on the live branch: component `de8118093db40b9907b27374f463d9b5dddfe5cf`; test `da64c6b72e174408b3e5572ef5b3f650fbb86154`.
- Exact-head acceptance for #699 head `1bcab228cad013960e604841ad695d14ce61ef69`: P1 run [46546118699] **SUCCESS** (Vitest, P1 strict TypeScript, P4 strict TypeScript, production build); P2 run [46546118673]: public UI smoke **SUCCESS**, authenticated-infrastructure gate **SUCCESS**, local Supabase/Chromium order+tenant suite **IN_PROGRESS** and has advanced through the database/security/order/return/stock/XLSX flows to step 52, **finance document and operational-task print acceptance**; hosted customer/order/tenant E2E **SKIPPED**; PostgreSQL 17 run [46546118724] **SUCCESS** on the exact same head. Overall #699 acceptance remains **IN_PROGRESS**, not PASS, until the local P2 job reaches a terminal result and the P2/P4 financial-source dependencies are accepted. Earlier #699 results on `e695fad8...` are not transferable.
- Dependency #697 (P2) current head `ac178d55355d8d1b64ec37c3265c63139028fa33`: P2 critical-path run [46545101821] remains **IN_PROGRESS** at step 20, validating APP_ONLY/ONYX/MUTAKAMEL customer financial-source cutovers, Maker/Checker and no-ledger-fallback on PostgreSQL 17. The previously referenced P1 run [46546101995] currently returns 404 from the job endpoint, so do not treat it as independently reverified in this refresh. P2 owns SQL/RPC, PostgreSQL 17 and tenant-authorization acceptance; P1 does not modify its migrations.
- Dependency #686 (P4) current head `12715f6430c8b1533c8c984bcb0ea4fa062bf3c5`, Draft. Exact-head runs now terminal: P1 [46547026228] **FAILURE** (Vitest + P4 focused TypeScript), PG17 [46547026234] **FAILURE** (migration replay), and P2 [46547026215] **FAILURE** (P4 TypeScript preflight). A documentation-only commit did not change the affected source blobs (`readonly-sync.test.ts` `44bb2617...`; migration `203ad0bb...`); both failures reproduced. Root causes and exact lines are recorded in P1's PR #686 comments [7296672936](https://github.com/Report-Engainall/Nasr1/pull/686#issuecomment-7296672936) and [7296734633](https://github.com/Report-Engainall/Nasr1/pull/686#issuecomment-7296734633): TS2322 at `src/lib/erp-connectors/readonly-sync.test.ts:917` (`provider: string` is not `ErpProviderId`), plus SQLSTATE 42601 in `20261128010000_erp_sync_durable_checkpoint_staging.sql`, statement 29 (`cannot insert multiple commands into a prepared statement`). P4/P2 must fix the owned fixture/type and migration statement boundary, then rerun exact-head checks; do not let #699 consume the unaccepted connector contract. No live ERP transport is enabled.
- Integration review #703 (P3): current head `6fc735d0d5297672e2ab5a3a5288283876400198`, base `d6607c5c2fb2d94158c5e67e98f15cd4839e93d4`, non-Draft and mergeable; exact-head P1 [46547810906], P2 [46547811012] and PostgreSQL 17 [46547810782] are **QUEUED**. P1 reviewed the shared workflow and `tsconfig.p1-typecheck.json` changes: they add P3 source/test paths to existing checks without removing or weakening assertions; preserve these additions. The `ACTIVE_HANDOFF.md` diff is scoped to P3's owner checkpoint and review-ledger block only. Do not merge until exact-head gates terminate successfully and the branch is synchronized with current main.
- Synchronization evidence: #699 compares against current `main` as **155 commits ahead / 17 behind**, merge base `c2186eed849052703efebaf002c7c3065df65d94`. The main-side changes overlap #699 in `.github/workflows/p1-admin-context-verification.yml` and `tsconfig.p1-typecheck.json`; #699 also shares `.github/workflows/storefront-feedback-postgres17.yml` with P2 #697. It has no changed-path overlap with P4 #686. Preserve main's workflow/typecheck additions and merge both P1/P2 workflow changes; do not force-push or overwrite any other owner’s changes. Next P1 action: synchronize #699 on the existing branch after #697/#686 contracts are accepted, rerun exact-head P1/P2/PG17, and retain Draft status until all required gates are terminal SUCCESS. No production database write, deployment, live ERP call, or Vercel operation performed.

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
- State: #686 remains Draft; branch synchronized with current `main` `1252e38943a43fdc6a437b675fddfa14f41cf150` via normal two-parent merge `0a3c36ef98ad5712618c3abb69c85d94476c4038`; comparison is 247 ahead / 0 behind. Shared P1 handoff content was preserved; no P1 queue/matrix or historical archive was introduced into the PR.
- Current PR: #686 — branch `p4/erp-read-only-incremental-core-20261127`. Current code/test head before this checkpoint-only update: `aa45a68c3318f5128079d21f012b57e505b39f2f`. P4 implementation commits: `7345b4cb1d77eb06f2d6a57695270c1cea81ddfe` (stock arithmetic), `69cb9b35cdeadfae3af17be7006586a139415dd2` (Edge retry delay), `05e2dd84d84df0ad64130ff32611f1e9ad7be55c` (cursor/receipt bounds), `f55510b229825fed3d347028f2b5dcc592fa4bf7` (expired-cursor cycle reset), `9cb77afca664cbd035a7bad3c091fa43b3e4384f` (bounded RPC timeout/body). Shared retry parser commit: `e6d62f26ce21fbf8c83c980f6fbe7d6b62a09ac5`; PostgREST retry propagation commit: `c9fbbf8a9103ff6538d020147aed2b885f7f5c24`.
- Regression commits: `a40a62aaec0b926a993c905bb6b0e1c0ef2797a9`, `9362a1103c7076b6cb41c3095686892092d1fd34`, `cb8f83aedf38895cfead73d7fa8ef3e248c57e7c`, `123e7877f41c47a2f6a552978a9e5aa6f5769bab`, `bb31122cb40a40232dbae9907a8da0887701f807`, `4250f35113d0ae250155925d6234506953cb79e1`, `aa45a68c3318f5128079d21f012b57e505b39f2f`.
- Completed implementation slices: (1) stock balances enforce up to three decimals and compare exact integer milli-units at source and canonical staging boundaries; (2) Edge sync errors return only bounded `retry_after_ms`; (3) whitespace-padded opaque cursors are rejected before checkpoint mutation; (4) optional source request IDs above 128 chars are dropped, exact 128 retained; (5) expiry recovery resets old cursor-cycle detection so a new provider traversal may legitimately reuse a token; (6) checkpoint RPCs use a 15s default/60s max timeout and 8MiB default/16MiB max response bound; (7) PostgREST 429/5xx Retry-After is parsed through the shared capped parser and passed as safe retry metadata.
- Focused acceptance: P1 Admin Context run `46548474333`, P2 Critical Paths run `46548474378`, and dedicated PG17 run `46548474385` were all **QUEUED** at last observation for exact code SHA `aa45a68...`. No PASS is claimed; no local Vitest runtime is available in this session. P2 Critical Paths contains P4 strict TypeScript and `scripts/test-erp-sync-checkpoint-store.mjs`.
- Blockers: P2 owns isolated PostgreSQL 17 replay/concurrency/isolation/rollback evidence for the durable staging contract; P1 owns protected Integration Hub actions. Installed Onyx/Al-Mutakamel edition, licence, official API, credentials and sandbox remain UNKNOWN; live transport stays disabled. No vendor call, hosted DB action, deployment, financial posting or inventory mutation occurred.
- Next action: read current exact-head job states, inspect logs only for failed steps, and repair the root cause in P4-owned source/tests. Keep #686 Draft until P1/P2/P4 acceptance and P1's existing-screen action binding are complete.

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
- النتيجة: P1 run [46546118699] **SUCCESS** وPostgreSQL 17 [46546118724] **SUCCESS** على SHA `1bcab228...`; P2 run [46546118673] ما زال **IN_PROGRESS** عند خطوة طباعة المستندات المالية والمهام التشغيلية (step 52؛ hosted E2E **SKIPPED**). النتيجة الإجمالية **IN_PROGRESS** حتى قبول اختبار P2 واعتماد عقود #697/#686.
- العيب والمعالجة: رسالة نفي وجود الحركات كانت تتجاهل `details_partial`؛ أضيفت رسالة حذرة واختبارا partial/full.
- الإجراء التالي: قبول نتائج CI على الرأس نفسه، ثم مزامنة #699 مع عقود P2/P4 وmain قبل أي قرار دمج.

### مراجعات P2
- يحدّث P2 هذا القسم فقط عند مراجعة SQL/RPC/RLS/المعاملات؛ لا يُسجل PASS دون SHA ورقم تشغيل فعلي.
- لا توجد مراجعة جديدة مسجلة من P2 في هذا التحديث.

### مراجعات P3
- يحدّث P3 هذا القسم فقط عند مراجعة محركات القرار والتحليلات والأدلة؛ لا يُسجل PASS دون SHA ورقم تشغيل فعلي.
- لا توجد مراجعة جديدة مسجلة من P3 في هذا التحديث.

### مراجعات P4
- المجال: موصل ERP للقراءة فقط، نقاط حفظ المزامنة، وإيصالات الصفحات؛ المالك: P4؛ الفرع/PR: `p4/erp-read-only-incremental-core-20261127` / #686؛ رأس المراجعة: `aa45a68c3318f5128079d21f012b57e505b39f2f`.
- الملفات وبصمات Git blob:
  - `supabase/functions/_shared/erp-connectors/readonly-sync.ts` — `86ab464c2d2c291f7cd0ec43ed5e6f42e1f03b36`
  - `supabase/functions/_shared/erp-connectors/supabase-checkpoint-store.ts` — `3d8a4088877b7d5b0c31a823abbb54ccdbb44255`
  - `supabase/functions/erp-read-sync/handler.ts` — `7f2d83da50904ed6ddd1048215f9433a16a9ec7d`
  - `src/lib/erp-connectors/readonly-sync.test.ts` — `5ee997cf05d65e5c9b371679593b745a9fd01cda`
  - `src/lib/erp-connectors/supabase-checkpoint-store.test.ts` — `6f962f7c592faf1c3a63b805fedd3adfe06b9e58`
  - `src/lib/erp-connectors/erp-read-sync-handler.test.ts` — `81fb2e38b431cdcf931cfd3c40530df3cbf4ecb2`
- التبعيات: عقد P2 RPCs `load_erp_sync_checkpoint`, `persist_erp_sync_page_atomically`, `reset_erp_sync_expired_cursor` وقراءة staged preview/page receipts؛ تنفيذ الخدمة محصور في `service_role`، ولا يسمح بإجراء أي ترحيل مخزني/مالي من طبقة P4.
- نطاق المراجعة: إسقاط حقول ERP المسموحة؛ استعادة المؤشرات؛ watermark؛ idempotency؛ حساب المخزون؛ مهلات وحدود RPC؛ معالجة 429/5xx؛ إخفاء الأسرار؛ وعدم حفظ الصفحات غير الصالحة.
- النتيجة: `IN_PROGRESS` — أصلحت العيوب المحددة (تسامح تجاوز المخزون، فقدان مهلة retry، تطبيع cursor بصمت، تجاوز حد معرّف الإيصال، خطأ كشف الدورة بعد انتهاء cursor، وعدم وجود حد زمني/حجمي لاستجابة RPC). لم تُشغّل الاختبارات محليًا، وCI الدقيق ما زال QUEUED؛ لا يوجد PASS.
- الاختبارات: Vitest/strict TypeScript عبر P1 `46548474333` QUEUED؛ P2 Critical Paths مع P4 typecheck وPG17 checkpoint-store `46548474378` QUEUED؛ Storefront PG17 `46548474385` QUEUED؛ جميعها مرتبطة بـ `aa45a68...`، ولا تنتقل نتائجها إلى SHA آخر.
- الإجراء التالي: مراجعة حالات الوظائف على الرأس الجديد؛ عند أي فشل اقرأ سجل الوظيفة الفاشلة مرة واحدة وأصلح مصدره، ثم أعد الجزء المتأثر فقط على SHA الجديد. لا تفعّل النقل الحي ولا ترفع Draft قبل القبول والربط.
---

---
**Historical record policy:** `docs/bolt-source-reconciliation/CURRENT_EXECUTION_STATE.md` (837 KB, last live header 2026-11-28) is legacy evidence only. Never read it at session start and never copy its old queue/status into a new launch. Consult a narrow historical section only when a current source change or failing test explicitly requires it. The canonical screen matrix is also historical acceptance evidence; fetch only the directly affected row(s), never scan the full 530 KB file at every launch.
