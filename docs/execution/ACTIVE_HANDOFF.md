# NASR1 — ACTIVE EXECUTION HANDOFF
**Updated:** 2026-12-01  
**Repository:** `Report-Engainall/Nasr1`  
**Integration branch:** `main`  
**This is the only live session handoff.** Read this file first; do not start from old reports.

## 1. Start here — maximum 30 seconds
1. Read this file only. Fetch the current `main` head once and record the SHA. Latest verified application/integration merges: `4a25e70f4608da6f10be7e7b154ea982823adb8e` (P3 PR #700, evidence-integrity intelligence base) and `07f28b3a0c7ca53fefbf461d49e8d383153a7a29` (P1 PR #709, inventory-transfer endpoint replay/FEFO PostgreSQL 17 acceptance). Main head immediately before this handoff checkpoint update: `a05cc54dbf7e62e5b1392b64ff5c1afe2370ad3f` (includes the preceding P1-only execution-handoff update). Execution-control PRs #706 and #708 remain merged. P1 alone maintains this handoff. Fetch `main` once at the next launch and record its live SHA.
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
- **Shared-control-file cleanup:** #700 was merged with a code/test/config-only diff. #703's latest diff no longer includes `ACTIVE_HANDOFF.md` or a dated checkpoint, but still requires normal synchronization with new main `4a25e70f`. #686 and #701 still include P1-owned global handoff/archive and dated checkpoint edits; remove these before acceptance. P1 alone maintains global control files thereafter.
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
- Main inspected at launch: `1955180fd4b48c528a01a03f16474a96440af2b1`. Latest verified application merges remain #700 `4a25e70f4608da6f10be7e7b154ea982823adb8e` and #709 `07f28b3a0c7ca53fefbf461d49e8d383153a7a29`.
- #699 — [PR](https://github.com/Report-Engainall/Nasr1/pull/699), branch `p1/customer-financial-source-ui-guard-20261127-r2`, current head `1bcab228cad013960e604841ad695d14ce61ef69`, still based on `c2186eed849052703efebaf002c7c3065df65d94`; do not merge before normal synchronization and exact-head acceptance. New commits: component `f1d2caf168674e29ad37d77484524ff7d4f9e4bd`; regression tests/final head `1bcab228cad013960e604841ad695d14ce61ef69`. Changed only `src/components/CustomerExternalAccountStatement.tsx` and its test. Root cause fixed: filtered invoice/payment views previously claimed “none exist” when the API had only returned the newest 500 rows; the view now states that older matching rows may exist when `details_partial=true`. Also relabelled `source_as_of` as a source snapshot time, not a synchronization-completion time. Both blobs verified on the live branch: component `de8118093db40b9907b27374f463d9b5dddfe5cf`; test `da64c6b72e174408b3e5572ef5b3f650fbb86154`.
- Exact-head checks for #699 head `1bcab228...`: P1 run [46546118699] IN_PROGRESS (Vitest/strict TypeScript job [142297178499] IN_PROGRESS); P2 run [46546118673] QUEUED; shopping-list PostgreSQL 17 run [46546118724] SUCCESS on this exact head. These are not PASS. Earlier #699 P1 PASS/P2 FAIL belongs to old head `e695fad8...` and is not transferable.
- Dependency #697 (P2) latest observed head `ac178d55355d8d1b64ec37c3265c63139028fa33`: P1 run [46546101995] SUCCESS; P2 run [46545101821] IN_PROGRESS. P2 owns the SQL/RPC repair and PostgreSQL 17 acceptance; P1 does not modify its migrations.
- Dependency #686 (P4) remains at `231535a6a4f1141304ae955590c1b95f775314ee`, Draft, mergeable=false, with no exact-head workflow runs. P4 must sync current main, repair the known durable-checkpoint migration syntax defect, remove P1-owned global-control-file edits, and prove local PostgreSQL 17 replay before #699 can consume its connector contract. No live ERP transport is enabled.
- Next P1 action: verify the current #699 exact-head P1 run; then synchronize #699 normally with the accepted P2/P4 contracts and live main, rerun exact-head P1/P2/PG17 checks, and keep the PR Draft until every required gate is terminal SUCCESS. No production database write, deployment, live ERP call, or Vercel operation performed.

**P2 — Database/transactions/inventory**
- State: active
- Current PRs: #697, #701; reconcile #585; support #686
- Last completed slice / exact SHA:
- Focused acceptance actually run:
- Blocker (if any):
- Next concrete file/action:

**P3 — Intelligence/decision systems**
- State: active; continue existing PR #703 only. #700 is merged; #702 is closed/superseded. Do not create duplicate decision, forecast or retention engines.
- Current PR: [#703](https://github.com/Report-Engainall/Nasr1/pull/703), branch `p3/growth-opportunity-decision-actions-20261128`; latest P3 code/test head `39557eb39068ab4988ac39dad62dbb1a004648d2`. Merge base `d6607c5c2fb2d94158c5e67e98f15cd4839e93d4`; current compared `main` head `3ced110a6fe7520454a0853f403eb44a509dc3ea`: main is 13 commits ahead, branch is 327 ahead. The 13 main-side commits modify seven paths only: `.github/workflows/p1-admin-context-verification.yml`, `docs/execution/ACTIVE_HANDOFF.md`, `e2e/public-storefront-smoke.spec.ts`, `package.json`, `package-lock.json`, `src/components/store/BannerSlider.tsx`, `src/components/ui/chart.tsx`, `src/lib/error-capture.ts`, `src/routeTree.gen.ts` (some paths were touched more than once across the 13 commits). P1 owns normal synchronization/final merge; preserve all main-side changes.
- Last completed P3 slice: strict demand-scenario snapshot/adjacent-period validation; exact six-decimal BigInt reconciliation of all 7/30/90 baseline/scenario bands, stock balances, shortfalls, supplier lead-time projections and reorder thresholds; source-snapshot search in the daily action queue; daily Decision Board `omittedCount` means every matched result outside the visible page; customer-retention candidate creation verifies queue/source snapshot identity, re-derives action age from normalized UTC dates, checks activity/priority bands, and reconciles loaded/total/omitted queue coverage counts before creating proposals.
- Latest source/test blobs: `src/lib/intelligence/demand-scenario-decision.ts` `00ff269d4d24e97166ebb65ce98ad7299f0629e5`; `src/lib/intelligence/demand-scenario-decision.test.ts` `98d5f92631295e74fd9c609cd6e2ce6ba9e43fdd`; `src/lib/intelligence/demand-scenario-stock-impact.test.ts` `a46b69ee3a172dd0f6664e802ee95e70ea0d15a4`; `src/lib/intelligence/customer-retention.ts` `8aa7f928ab3e6c96c9ec06c4d6e0acc4f7a63578`; `src/lib/intelligence/customer-retention.test.ts` `e96da6cf3299df6d511032b5ec8edba590fe37c6`; `src/components/intelligence/DailyDecisionBoard.tsx` `350a74544b168b775c127dee03d5ca28d8f11e7b`; `src/components/intelligence/DailyDecisionBoard.test.tsx` `1ffc033a64b4f2466667c481c14a104b6deca858`; `src/components/intelligence/DemandForecastCard.test.tsx` `72a85c0280a31385a9df2d53395e34558e0f9313`; `src/components/intelligence/IntelligenceWorkspace.test.tsx` `28afea5b067612f4eb050122c7864d2d4306cbcf`; existing daily-action queue/source-snapshot search blobs remain `a71c39378e2952b5d9bacb2de387c0cc340a3dc9`, `e1993b01809c72ef7c245c448ce463b5452a2cae`, `6b3c9da99a848c8655c39adaba36591d31ce36dd`, `c5a160941d581812349f206102c9576ce4d0918c`.
- P1 prior exact-head run `46552321194` on `04c774b...`: Vitest 2,454/2,456 (two failures later fixed), P1 strict TypeScript SUCCESS, P4 strict TypeScript SUCCESS, production build SUCCESS. This does not transfer.
- Retention boundary additions after that run: reject queue/input snapshot mismatch, altered elapsed days, inconsistent action activity/priority, future/invalid last-order timestamp and malformed no-date action; derive UTC day after timezone conversion; require safe integer `totalActionable` and exact `omittedCount = totalActionable - actions.length`. Added coverage tests for correctly truncated queues and inconsistent/unsafe counts.
- CI status: P1 `46553765952` and P2 `46553766212` were QUEUED on earlier code head `0bc0615...`; PostgreSQL 17 `46553440565` reached SUCCESS on checkpoint `ed417312...` but is the Customer Shopping Lists/tenant workflow, not a demand/retention P3 acceptance gate. No exact-head workflow run exists yet for latest code/test head `39557eb...`; no PASS is claimed. No local test execution claimed.
- Guardrails: financial impact remains WITHHELD; no RPC, DB, RLS, inventory, purchase, price or ledger writes. Main requires P1-owned synchronization of 13 commits including shared workflow/package/lockfile/generated-route/UI/runtime changes; then exact-head P1/P2/required PG17 acceptance. P3 does not merge to `main`.
- Next action: run exact-head P1/P2/PG17 acceptance after the last retention guard change; fix only reproducible P3 failures; P1 owns sync/integration/merge.
**P4 — ERP connector/synchronization**
- State: active
- Current PR: #686
- Last completed slice / exact SHA:
- Focused acceptance actually run:
- Blocker (if any):
- Next concrete file/action:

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
- النتيجة: `IN_PROGRESS` حتى ينتهي تشغيل P1 [46546118699] على SHA المسجل؛ P2 [46546118673] في QUEUED، وPostgreSQL 17 [46546118724] في SUCCESS على SHA نفسه.
- العيب والمعالجة: رسالة نفي وجود الحركات كانت تتجاهل `details_partial`؛ أضيفت رسالة حذرة واختبارا partial/full.
- الإجراء التالي: قبول نتائج CI على الرأس نفسه، ثم مزامنة #699 مع عقود P2/P4 وmain قبل أي قرار دمج.

### مراجعات P2
- يحدّث P2 هذا القسم فقط عند مراجعة SQL/RPC/RLS/المعاملات؛ لا يُسجل PASS دون SHA ورقم تشغيل فعلي.
- لا توجد مراجعة جديدة مسجلة من P2 في هذا التحديث.

### مراجعات P3
- المجال: تكامل قائمة القرارات اليومية وجودة دليل الاحتفاظ بالعملاء واختبارات توقع الطلب.
- المالك: P3؛ الفرع/PR: `p3/growth-opportunity-decision-actions-20261128` / #703؛ الرأس: `bfce1a7b240ddff33350430efeead85a6d9db6b2`.
- الملفات والبصمات: `src/components/intelligence/DailyDecisionBoard.tsx` = `350a74544b168b775c127dee03d5ca28d8f11e7b`; `src/components/intelligence/DemandForecastCard.test.tsx` = `86d545785e384942849b698a889822c9d2becb19`; `src/components/intelligence/CustomerRetentionActionQueuePanel.tsx` = `208837d0060fa318392e79a7dc0e9a8d4c0fd7c5`; `src/components/intelligence/CustomerRetentionActionQueuePanel.test.tsx` = `b568543753d7d65b4ea7b141cf6dd5113e4995ec`.
- النطاق/العقد: عدّ كل النتائج المطابقة خارج الصفحة الحالية؛ حصر إثبات آفاق 7/30/90 داخل بطاقة المنتج؛ عدم ادعاء قيمة أو أثر مالي للاحتفاظ دون مدخلات ومعادلة مثبتتين؛ كشف الأدلة ومفاتيح القياس وإصدارات المعادلات فقط عبر `canCreateDecision`؛ إظهار `queue.asOf` كوقت لقطة المصدر لا كوقت اكتمال مزامنة، وحفظه في CSV تحت `source_as_of`. لا تغييرات RPC/DB/RLS/مخزون/دفتر أستاذ.
- السبب الجذري والمعالجة: كان `omittedCount` يحسب السجلات بعد الصفحة الحالية فقط؛ أُصلح إلى إجمالي المطابقات ناقص عناصر الصفحة المرئية. كان اختبار التوقع يلتبس مع جدول السيناريو، وتعبير 0% مزدوج الهروب؛ حُصر الاختبار في بطاقة المنتج وصُحح التعبير. كانت بطاقة الاحتفاظ تعرض عدد الأدلة دون بيان حجب الأثر أو تفاصيل الدليل للمخول؛ أضيفت حالة WITHHELD وتفاصيل مشروطة بالصلاحية ووقت اللقطة مع اختبارات.
- النتيجة: `IN_PROGRESS`؛ تشغيل P1 القديم `46546501117` على `7d96cfc8...` أظهر 2,444/2,448 اختباراً ناجحاً و4 إخفاقات أصلحت في الرأس اللاحق، فلا يُنقل PASS. تشغيلات الرأس الحالي `ee11f308...`: P1 `46547573536` QUEUED؛ P2 `46547573587` QUEUED؛ PostgreSQL 17 `46547573565` QUEUED. لم يُثبت PASS بعد.
- الإجراء التالي: فحص نتائج CI للرأس نفسه ثم معالجة أي فشل P3 متبقٍ؛ تسليم قرار الدمج إلى P1 فقط.

- المجال: سلامة توقيت وفترة الدليل عند تحويل محاكاة الطلب إلى مقترح قرار دائم.
- الملفات والبصمات: `src/lib/intelligence/demand-scenario-decision.ts` = `44a2537b17a14520f0b8cd607c72bb6c68091534`; `src/lib/intelligence/demand-scenario-decision.test.ts` = `6f25d0e70923336fd6414b2084dbdae521103f50`.
- المالك: P3؛ الفرع/PR: `p3/growth-opportunity-decision-actions-20261128` / #703؛ رأس الكود والاختبار: `37899fdb1bc8d719ab3016e03d9b92ee0dfed408`.
- التبعيات والعقد: محلل `timestamp-precision.ts` المشترك؛ عقد فترة توقع الطلب الحالية والسابقة. لا تغييرات قاعدة بيانات أو RPC أو RLS أو مخزون أو دفتر أستاذ.
- النطاق والسبب الجذري: حد حفظ السيناريو كان يستخدم `Date.parse` وحده ويتحقق من وجود الفترتين فقط، بينما محرك التوقع يقبل لحظات ISO صارمة وفترتين متساويتين متجاورتين. عالج P3 اختلاف الحدّين بتحقق UTC صارم، وصحة الأيام التقويمية، والتجاور، وتطابق يوم نهاية الفترة مع يوم لقطة المصدر.
- المعالجة والاختبارات: اختبارات رفض للوقت المحلي بلا منطقة زمنية، تاريخ مستحيل، إزاحة `+14:01`، يوم فترة غير صالح، نهاية لقطة مختلفة، بداية فترة غير متصلة، وفترتي أساس غير متساويتين/غير متجاورتين.
- النتيجة: `IN_PROGRESS`؛ P1 `46548875911` QUEUED، P2 `46548875996` QUEUED، PostgreSQL 17 `46548875944` QUEUED على SHA الكود/الاختبار نفسه. لم يُسجل PASS.
- الإجراء التالي: فحص التشغيلات الدقيقة وإصلاح سبب P3 فقط عند ظهور فشل؛ مزامنة P1 وقبول الدمج النهائي ملك P1.

- المجال: سلامة قرار محاكاة الطلب، مطابقة أثر المخزون، والبحث في قائمة إجراءات القرار بحسب وقت لقطة الدليل.
- المالك والفرع/PR: P3؛ `p3/growth-opportunity-decision-actions-20261128` / #703؛ رأس الكود/الاختبار `3e30a5dbe0239ecc3bb83d3d905480b22ecd7660`.
- الملفات والبصمات: `demand-scenario-decision.ts` `4e27807b496ac895c1e965ea218da2ec53a46884`; `demand-scenario-decision.test.ts` `c555da1ede699fbba44e1a715925bc4979aba1ff`; `demand-scenario-stock-impact.test.ts` `38f608c83cdc96dd6cf834ee8b8732c52b7862b1`; `daily-decision-action-queue.ts` `a71c39378e2952b5d9bacb2de387c0cc340a3dc9`; `daily-decision-action-queue.test.ts` `e1993b01809c72ef7c245c448ce463b5452a2cae`; `DailyDecisionActionQueue.tsx` `6b3c9da99a848c8655c39adaba36591d31ce36dd`; `DailyDecisionActionQueue.test.tsx` `c5a160941d581812349f206102c9576ce4d0918c`.
- التبعيات والعقد: `timestamp-precision.ts` و`financial-precision.ts` (ست خانات عشرية دقيقة) وعقد `DecisionCandidate.proof.asOf`. لا تغييرات على RPC/DB/RLS أو صلاحيات أو عمليات مخزون/مالية.
- السبب الجذري والمعالجة: كان تحقق محاكاة الطلب أضعف من عقد التوقع في الزمن والفترة؛ كان هامش `0.000001` يسمح بقبول فرق يساوي وحدة الدقة نفسها في رصيد/عجز المخزون؛ والبحث اليومي لم يفهرس `proof.asOf`. صار الحفظ يرفض اللقطات والفترات غير الصالحة، والمقارنة الدقيقة تستخدم BigInt minor units عند ست خانات، والبحث يشمل يوم/توقيت لقطة الدليل، وتم توصيل التلميح المرئي واختبار المكوّن المركّب فعلياً. طُبقت مطابقة الرصيد والعجز بطرح BigInt minor units مباشرة، واختُبر المثال العشري 0.3 ناقص 0.2 لمنع انحراف IEEE-754.
- نطاق الاختبارات: رفض التوقيت المحلي والتاريخ المستحيل والإزاحة `+14:01` والفترات غير المتجاورة/غير المتساوية؛ رفض فرق وحدة micro واحدة في أفق الطلب ومهلة المورد والعجز؛ إيجاد القرار عبر يوم `asOf`.
- النتيجة: **IN_PROGRESS / CI QUEUED**؛ P1 `46550144377`, P2 `46550144569`, PostgreSQL 17 `46550144396` كانت QUEUED على الرأس المرصود `0d59418b...` قبل تحديث نقطة الاستئناف الحالي؛ لا تُنقل النتائج إلى الرأس اللاحق، ولا يوجد PASS بعد.
- الإجراء التالي: فحص نتائج exact-head، إصلاح إخفاق P3 مثبت فقط، ثم تسليم الرأس المتزامن إلى P1 للقبول والدمج.

- المجال: سلامة اتساق بيانات محاكاة الطلب وإسقاط تغطية المخزون قبل تحويلها إلى مقترح قرار.
- المالك/الفرع/PR: P3؛ `p3/growth-opportunity-decision-actions-20261128` / #703؛ الرأس `c803c2b97f205e4a58bd08a5c6a95bd0a07a6025`.
- الملفات والبصمات: `src/lib/intelligence/demand-scenario-decision.ts` = `ed6c5f0eebd59d2eb71f56af1b92692caacf0a01`; `src/lib/intelligence/demand-scenario-decision.test.ts` = `d4441a521d452d8908fb0d2b9aa1fe3375babb32`.
- العقد والنطاق: مصدر `buildDemandScenario` يحسب كميات الأساس/السيناريو بست منازل عشرية؛ مصدر أثر المخزون يستهلك نفس كميات الطلب ودليل التوقع؛ قرار الحفظ لا يكتب إلا مقترحاً ويُبقي الأثر المالي WITHHELD. لا صلاحيات أو RPC/DB/RLS أو حركات مخزون/مالية/شراء.
- السبب الجذري والمعالجة: كان التحقق يقارن فقط `scenarioDemand.expected` في أفق المخزون، مع أنه لم يثبت تطابق low/high ولا تطابق نطاق الأساس مع مصدر السيناريو. كما كان يمكن قبول نطاق مهلة مورد لا يعكس نسبة التغيير نفسها أو فرق متوقع متلاعب به. أضيفت مطابقة BigInt دقيقة لكل نطاقات 7/30/90، إعادة احتساب نسبة التغيير والفرق، والتحقق من نطاق مهلة المورد وحد إعادة الطلب بالمقارنة الدقيقة.
- الاختبارات المضافة: اختلاف baseline low، scenario high، expected delta، changePercent، نطاق سيناريو مخزون، ونطاق مهلة المورد؛ كما عُدّل fixture micro-unit ليطابق فرضية 100% المصرح بها.
- النتيجة: **IN_PROGRESS / NO EXACT-HEAD RUN**؛ تشغيلات الرأس السابق `792861c...`: P1 [46550212119] IN_PROGRESS، P2 [46550212068] QUEUED، PostgreSQL 17 [46550212131] QUEUED. لا تشغيل ولا Combined Status على الرأس `c803c2b...` حتى آخر تحقق؛ لم تُشغّل الاختبارات محلياً؛ لا PASS.
- الإجراء التالي: مزامنة P1 العادية للـhandoff، ثم إعادة P1/P2/PostgreSQL 17 على SHA موحد؛ فحص أي فشل جذري على الملفات المملوكة لـP3 فقط.

- المجال: دفعة إصلاحات قبول P3 المكتشفة من سجل Vitest وStrict TypeScript السابق.
- المالك/الفرع/PR: P3؛ `p3/growth-opportunity-decision-actions-20261128` / #703؛ رأس الكود/الاختبار `619f6e0c256d38baf95811d92ffa89a9ff2decf4`.
- الملفات والبصمات: `demand-scenario-decision.ts` `00ff269d4d24e97166ebb65ce98ad7299f0629e5`; `demand-scenario-decision.test.ts` `98d5f92631295e74fd9c609cd6e2ce6ba9e43fdd`; `demand-scenario-stock-impact.test.ts` `a46b69ee3a172dd0f6664e802ee95e70ea0d15a4`; `DailyDecisionBoard.tsx` `0a0b2898907aa3f69bfe6fcf8e3949b39e61639f`; `DemandForecastCard.test.tsx` `72a85c0280a31385a9df2d53395e34558e0f9313`; `IntelligenceWorkspace.test.tsx` `2e155cba2b68b7e8b7ff980e9549a7033a2963e6`.
- السبب الجذري والمعالجة: كان `omittedCount` يعيد عدّ السجلات الموجودة في صفحات سابقة عند الانتقال للصفحة الثانية؛ صار يحسب السجلات المتبقية بعد الصفحة الحالية. استعلام اختبار توضيح توقع الطلب كان واسعاً ويطابق نصاً مكرراً بين البطاقة والملخص؛ قُصر على بطاقة المنتج. اختبار الاحتفاظ كان يبحث عن نص تغطية قديم، بينما المكوّن يعرض عدّادات عدد المحمّل والإجمالي خارج حد المصدر؛ حُدّث إلى العقد المعروض فعلياً. نُقل/حذف اختبار خاطئ من ملف إسقاط المخزون كان يشير إلى `stockImpact` وقرار غير مستوردين؛ اختبار الدقة نفسه موجود في suite قرار السيناريو. أضيف تضييق صريح لنطاقات الفترة والتوقيت وأُصلحت أنواع fixtures الاختبارية.
- نطاق الاختبارات: اختبار الصفحات الأولى/الثانية والنتائج المتبقية؛ حصر نص التوقع داخل بطاقة المنتج؛ إثبات coverage الفعلي لقائمة الاحتفاظ؛ تشغيل suite السيناريو مع period variants الصحيحة نوعياً.
- النتيجة: **IN_PROGRESS / WAITING EXACT-HEAD CI**. التشغيل القديم P1 `46550212119` على `792861c...` FAILURE (5 ملفات اختبار فاشلة / 2,450 passed) وStrict TS كشف الأنواع المذكورة؛ لا ينقل. على رأس الكود/الاختبار `619f6e0...` كانت P1 `46551882666`, P2 `46551882660`, PostgreSQL 17 `46551882647` QUEUED. لم تُشغّل الاختبارات محلياً؛ لا PASS.
- الإجراء التالي: متابعة تشغيلات الرأس نفسه، التقاط فشل P3 المتبقي فقط، وعدم تغيير مسارات P4/P1/P2.
 
- المجال: إصلاح دلالات صفحات لوحة القرارات وتكامل حفظ إجراءات الاحتفاظ ثم تقوية حد إنشاء مرشح قرار الاحتفاظ.
- المالك/الفرع/PR: P3؛ `p3/growth-opportunity-decision-actions-20261128` / #703؛ رأس الكود/الاختبار `d746688090e4301874087d8e0d73c8415dc79717`.
- الملفات والبصمات: `src/lib/intelligence/customer-retention.ts` = `f6e96a6f2318432581a59403947b35b212aabf38`; `src/lib/intelligence/customer-retention.test.ts` = `22b55878fdeee68b6871cfb6eb938ae54bc22913`; `src/components/intelligence/DailyDecisionBoard.tsx` = `350a74544b168b775c127dee03d5ca28d8f11e7b`; `src/components/intelligence/DailyDecisionBoard.test.tsx` = `1ffc033a64b4f2466667c481c14a104b6deca858`; `src/components/intelligence/IntelligenceWorkspace.test.tsx` = `28afea5b067612f4eb050122c7864d2d4306cbcf`.
- السبب الجذري والمعالجة: سجل P1 exact-head السابق كشف أن `omittedCount` يجب أن يحسب كل نتائج البحث خارج الصفحة المعروضة، لا نتائج الصفحات التالية فقط؛ أعيدت الصيغة الأصلية المتوافقة مع اختبار 23 نتيجة/3 صفحات، وعُدّل اختبار الصفحة الثانية ليؤكد وجود 10 قرارات خارجها. اختبار حفظ الاحتفاظ افتقد `actionQueue.asOf`، وكان يبحث عن اسم زر قديم؛ أضيف وقت اللقطة للمصدر الاختباري وصُحح الاسم إلى النص الظاهر. وكشف الفحص أن تحويل طابور الاحتفاظ إلى مرشح يثق في `queue.status` فقط ولا يطابق وقت الطابور أو يحسب العمر من `lastOrderAt`؛ أضيفت إعادة مطابقة توقيت المصدر والعمر والنشاط والأولوية، إضافة إلى قواعد حالة بلا تاريخ.
- نطاق الاختبارات: اختلاف وقت الطابور عن لقطة الإنشاء؛ تاريخ طلب لاحق للّقطة؛ يوم انقطاع معدّل؛ أولوية أو نشاط متعارض؛ وحالة لا تاريخ طلب غير المتسقة مع العدادين. لا تغييرات على واجهة المستخدم التشغيلية إلا تحديث fixtures/الاختبارات؛ لا DB/RPC/RLS أو أثر تجاري.
- النتيجة: **IN_PROGRESS / NEW SHA NOT YET TESTED**. P1 run [46552321194](https://github.com/Report-Engainall/Nasr1/actions/runs/46552321194) على الرأس السابق `04c774b...`: Vitest 2,454/2,456 (فشل اختبارا اللوحة والاحتفاظ المذكوران أعلاه)، P1 strict TS SUCCESS، P4 strict TS SUCCESS، build SUCCESS. P2 [46552321072] وPG17 [46552321006] QUEUED على الرأس السابق؛ لا تنقل أي نتيجة إلى `d746688...`. الاختبارات غير مشغلة محلياً؛ لا PASS.
- الإجراء التالي: تحقق exact-head CI على `d746688...`، ثم أي إصلاح P3 مثبت فقط؛ P1 يزامن تغييرات main الأحد عشر ويدير الدمج.
 
- المجال: إصلاح قبول الصفحات وسياج قرار الاحتفاظ، بما في ذلك تطبيع اليوم المرجعي إلى UTC.
- المالك/الفرع/PR: P3؛ `p3/growth-opportunity-decision-actions-20261128` / #703؛ رأس الكود/الاختبار `75989b4944634a5255f6d3800b0164c194954539`.
- الملفات والبصمات: `customer-retention.ts` = `0eaf5c35c18e18c4e26f0aeb4e79460d3b2588c0`; `customer-retention.test.ts` = `35381bf728c131bd1b5065d81a64f33d123ee1de`; `DailyDecisionBoard.tsx` = `350a74544b168b775c127dee03d5ca28d8f11e7b`; `DailyDecisionBoard.test.tsx` = `1ffc033a64b4f2466667c481c14a104b6deca858`; `IntelligenceWorkspace.test.tsx` = `28afea5b067612f4eb050122c7864d2d4306cbcf`.
- السبب الجذري والمعالجة: اختبار P1 الدقيق بيّن أن `omittedCount` يعني جميع النتائج خارج الصفحة الظاهرة؛ أعيد العقد الأصلي بعد أن فسرت النسخة السابقة هذا الحقل على أنه نتائج الصفحات اللاحقة فقط. اختبار حفظ الاحتفاظ افتقد لقطة المصدر في queue fixture وتم تحديثه. في حارس العمر اتضح أن اقتطاع أول 10 محارف من timestamp لا يطابق حساب التقرير عندما تعبر الإزاحة UTC منتصف الليل؛ صار الحارس يحوّل اللحظة إلى ISO UTC أولاً، ثم يحسب اليوم والعمر، بما يطابق المحرك المصدر حرفياً.
- الاختبارات: 23 قراراً على 3 صفحات (الصفحة الثالثة تحمل 20 غير ظاهر)، و10 غير ظاهرة في الصفحة الثانية من 11؛ fixture لزر الحفظ مع `asOf` مطابق؛ رفض snapshot mismatch والعمر/الأولوية/النشاط المعدّل والطلب المستقبلي؛ وقبول سجل صحيح `2026-07-01T23:30:00-02:00` بعمر UTC 147 يوماً عند لقطة 26 نوفمبر 2026.
- النتيجة: **IN_PROGRESS / EXACT-HEAD NOT RUN**. تشغيل P1 `46552321194` على SHA سابق `04c774b...`: Vitest 2,454/2,456، P1 strict TS SUCCESS، P4 strict TS SUCCESS، build SUCCESS. تشغيل P1/P2/PG17 [46553194219/46553194354/46553194264] كان QUEUED على SHA وسيط `13cffb...` قبل اختبار UTC؛ لم تُشغل الاختبارات محلياً؛ لا PASS للرأس `75989b...`.
- الإجراء التالي: قبول exact-head CI الجديد بعد هذا checkpoint؛ P1 يملك مزامنة main الاثني عشر والدمج.
 
- المجال: حماية تحويل طابور متابعة العملاء إلى قرارات من اختلاف اللقطة وبيانات العمر/التغطية المتلاعب بها.
- المالك/الفرع/PR: P3؛ `p3/growth-opportunity-decision-actions-20261128` / #703؛ رأس الكود/الاختبار `39557eb39068ab4988ac39dad62dbb1a004648d2`.
- الملفات والبصمات: `src/lib/intelligence/customer-retention.ts` = `8aa7f928ab3e6c96c9ec06c4d6e0acc4f7a63578`; `src/lib/intelligence/customer-retention.test.ts` = `e96da6cf3299df6d511032b5ec8edba590fe37c6`.
- العقد/السبب الجذري: كان محول queue-to-candidate يثق في حالة VERIFIED وبعض الحقول، دون أن يتحقق من تطابق لقطة المصدر مع لقطة المرشح أو يعيد اشتقاق العمر/النشاط/الأولوية من آخر طلب. كما لم يكن يتحقق من اتساق أعداد الطابور المحمل والمستبعد والإجمالي عند حد إنشاء المقترح.
- المعالجة: التحقق من `queue.asOf === input.asOf`؛ التحقق من timestamp مؤهل؛ اشتقاق day بعد تحويل الوقت إلى UTC؛ رفض طلب بعد اللقطة أو age/activity/priority غير متوافق؛ حصر `VERIFY_ORDER_HISTORY` في null date/age وعددي طلبات صفريين؛ ثم التحقق من أن `totalActionable` عدد صحيح آمن لا يقل عن العناصر المحملة، وأن `omittedCount` عدد صحيح آمن يساوي الفرق بالضبط. الطابور المحدود الصحيح يظل يسمح بإنشاء قرارات الصفوف المحملة فقط دون الادعاء بأن القائمة كاملة.
- الاختبارات المضافة: snapshot mismatch؛ altered age/priority/activity؛ future last-order timestamp؛ no-date with malformed order count/date; UTC rollover with `2026-07-01T23:30:00-02:00`; valid queue limit (3 total/1 loaded/2 omitted); bad omitted/total counters and unsafe total.
- النتيجة: **IN_PROGRESS / EXACT-HEAD CI MISSING**. P1 run `46552321194` on prior `04c774b...`: 2,454/2,456 Vitest; strict TS/P4 TS/build SUCCESS, two UI/integration test defects fixed afterwards. P1 `46553765952` and P2 `46553766212` were QUEUED on earlier source head `0bc0615...`; PG17 `46553440565` SUCCESS on `ed417312...` is shopping-list tenant acceptance, not retention/demand engine coverage. No local tests run and no PASS on `39557eb...`.
- الإجراء التالي: بدء P1/P2/PG17 exact-head على `39557eb...`; متابعة الفشل الجذري في ملفات P3 فقط. P1 يملك دمج 13 commit من main.
 
### مراجعات P4
- يحدّث P4 هذا القسم فقط عند مراجعة موصلات ERP والنقل والمزامنة؛ لا يُسجل PASS دون SHA ورقم تشغيل فعلي.
- لا توجد مراجعة جديدة مسجلة من P4 في هذا التحديث.

---

---
**Historical record policy:** `docs/bolt-source-reconciliation/CURRENT_EXECUTION_STATE.md` (837 KB, last live header 2026-11-28) is legacy evidence only. Never read it at session start and never copy its old queue/status into a new launch. Consult a narrow historical section only when a current source change or failing test explicitly requires it. The canonical screen matrix is also historical acceptance evidence; fetch only the directly affected row(s), never scan the full 530 KB file at every launch.
