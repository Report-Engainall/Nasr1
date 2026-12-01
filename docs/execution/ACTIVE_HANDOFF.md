# NASR1 — ACTIVE EXECUTION HANDOFF
**Updated:** 2026-12-01  
**Repository:** `Report-Engainall/Nasr1`  
**Integration branch:** `main`  
**This is the only live session handoff.** Read this file first; do not start from old reports.

## 1. Start here — maximum 30 seconds
1. Read this file only. Fetch the current `main` head once and record the SHA. Latest verified application/integration merges: `4a25e70f4608da6f10be7e7b154ea982823adb8e` (P3 PR #700, evidence-integrity intelligence base) and `07f28b3a0c7ca53fefbf461d49e8d383153a7a29` (P1 PR #709, inventory-transfer endpoint replay/FEFO PostgreSQL 17 acceptance). Live `main` head verified for this handoff update: `3b7ddf9d150e7c61ec8ff12cfbc9bb7f94deae69` (P1 checkpoint refresh; latest verified application merges remain #700 `4a25e70f4608da6f10be7e7b154ea982823adb8e` and #709 `07f28b3a0c7ca53fefbf461d49e8d383153a7a29`). Execution-control PRs #706 and #708 remain merged. P1 alone maintains this handoff. Fetch `main` once at the next launch and record its live SHA.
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
- State: active. PR #699 implementation is complete on its current P1 branch and remains Draft/open/unmerged. The customer finance, Customer 360 and read-only ERP integration stay in the existing screens; no duplicate route or receipt-print component is required. P1 exact-head source checks passed, but end-to-end acceptance is blocked until P2 #697 and P4 #686 dependencies are merged/accepted and #699 is synchronized with current main.
- Live main head inspected for this checkpoint: \`3b7ddf9d150e7c61ec8ff12cfbc9bb7f94deae69\`. Latest verified application merges remain #700 \`4a25e70f4608da6f10be7e7b154ea982823adb8e\` and #709 \`07f28b3a0c7ca53fefbf461d49e8d383153a7a29\`.
- #699 — [PR](https://github.com/Report-Engainall/Nasr1/pull/699), branch \`p1/customer-financial-source-ui-guard-20261127-r2\`, head \`1bcab228cad013960e604841ad695d14ce61ef69\`, merge base \`c2186eed849052703efebaf002c7c3065df65d94\`, Draft/open. Exact-head P1 run [46546118699](https://github.com/Report-Engainall/Nasr1/actions/runs/46546118699) **SUCCESS** (Vitest, P1/P4 strict TypeScript and production build). P2 run [46546118673](https://github.com/Report-Engainall/Nasr1/actions/runs/46546118673) **FAILURE** in local authenticated E2E job [142298884477]: Customer 360 and multi-invoice receipt requests returned PostgREST 404/PGRST202 for \`get_customer_financial_source_for_staff(uuid)\`. This was a sequencing failure: the P1 branch checkout did not yet contain P2 migration #697, which was still unmerged. The function is present in the current #697 branch (see below); do not label it as missing from P2 source and do not add a client fallback. Run [46546118724] is **Customer Shopping Lists PostgreSQL 17**, not finance-source acceptance for #699. Hosted authenticated E2E was **SKIPPED**; no hosted customer/tenant pass is claimed.
- #699 scope remains 29 changed paths: existing Customer 360, customer invoice/statement/payment and service-portal screens, read-only ERP/Onyx workspace UI, customer-only receipt self-service, typed source/statement parsers, focused tests/styles and P1 workflow/typecheck coverage. The existing \`CustomerPaymentReceiptSelfServiceActions\` is already mounted in \`CustomerPayments\` behind the APP_ONLY source guard; do not mount it again. Source changes are revalidated around reads/prints, and ONYX/MUTAKAMEL never fall back to APP_ONLY ledger data.
- Dependency #697 (P2) — [PR](https://github.com/Report-Engainall/Nasr1/pull/697), branch \`p2/customer-financial-source-routing-pg17-20261127\`, latest head \`b7fac37d4546b6653e846f7a50c741989fb08474\`, Draft/open. Its current migration \`supabase/migrations/20261127230000_customer_financial_source_routing.sql\` (blob \`caa95e5d84964c1477bc1b8c275e519eb5d4240b\`) defines \`get_customer_financial_source_for_staff(uuid)\`, checks the authenticated profile and \`finance.workspace.manage\`, derives the active organization server-side, scopes the binding to that organization/customer, revokes PUBLIC/anon and grants execution to authenticated. This confirms the contract exists in the P2 branch; it does not prove the migration is in main or that runtime/PostgREST acceptance passed. Current exact-head P1 run [46551239517] and P2 Playwright/local-PostgreSQL run [46551239322] are both **QUEUED**. Prior P2 run [46545101821] was **CANCELLED** on superseded head \`ac178d55355d8d1b64ec37c3265c63139028fa33\`; do not reuse it as a pass.
- Dependency #686 (P4) — [PR](https://github.com/Report-Engainall/Nasr1/pull/686), branch \`p4/erp-read-only-incremental-core-20261127\`, current head \`b0248878b7290b4f03e379ad4626915059a68af8\`, base/current main \`3b7ddf9d150e7c61ec8ff12cfbc9bb7f94deae69\`, Draft/open. Exact-head PG17 run [46551001011] **QUEUED**, P1 run [46551000972] **IN_PROGRESS**, and P2 Playwright run [46551001050] **CANCELLED**. No merge until P4 reruns the necessary checks against the current exact head and all required gates reach terminal SUCCESS. Live ERP transport remains disabled pending verified vendor contract/licence/endpoint/sandbox and approved credentials.
- #701 (P2 FEFO) current head \`b888d2af8bc861eb2909142d865ba42886daab6b\`, Draft/open. Exact-head P1 [46548630852], PG17 [46548630804] and P2 [46548630911] are **SUCCESS**. Its authenticated order/tenant/finance-print tests are not transferable to #699 because #701 predates the #699 financial-source UI guard. Hosted customer/tenant E2E remains **SKIPPED**. Fixture review is documented in [7296887473](https://github.com/Report-Engainall/Nasr1/pull/701#issuecomment-7296887473); P1's non-transferability clarification is [7297048283](https://github.com/Report-Engainall/Nasr1/pull/701#issuecomment-7297048283). Remains Draft/unmerged.
- #703 (P3) current head \`792861c2140e5507052f6687d336f4ffa9b80455\`, open/non-Draft. Current exact-head P1 run [46550212119] **FAILURE**, P2 [46550212068] **QUEUED**, and PostgreSQL 17 run [46550212131] **SUCCESS** (Customer Shopping Lists workflow, not the P3 product's complete acceptance). P3 owns root-cause repair and source acceptance; P1 does not alter P3-owned files. Existing P1 review of workflow/typecheck changes is in [7296885389](https://github.com/Report-Engainall/Nasr1/pull/703#issuecomment-7296885389). No merge until P3 resolves the P1 failure, all exact-head gates pass and the branch is synchronized with current main.
- #710 (P5 unified import wizard) latest PR head \`1fa86c145e3acc27a50c750e52c0ffea67ee186c\`, Ready/open. Exact-head P1 [46551007742] **SUCCESS**; P2 Playwright [46551007744] **QUEUED**. Do not merge while product apply can skip existing item codes or coerce absent/invalid prices to zero; safe update-or-insert must be supplied by P2, or the apply action must be disabled fail-closed while parsing/mapping/preview/staging remain usable. No authentic Onyx 436-row workbook/apply E2E PASS is claimed.
- #699 synchronization: comparing its head \`1bcab228...\` with current main \`3b7ddf9...\` shows **155 commits ahead / 21 commits behind**, merge base \`c2186eed849052703efebaf002c7c3065df65d94\`. The 21 main-side commits include changes to shared P1 workflows/typecheck and current customer-service/P3 files; preserve those changes. Do not blindly merge or overwrite shared files. After #697 and #686 pass and are merged, synchronize #699 with current main using a normal non-force update, resolve only actual conflicts, then rerun exact-head P1 and authenticated P2 finance/Customer 360/receipt flows. No production DB writes, live ERP calls, secrets changes, deployment, Vercel, Bolt or Lovable operations were performed.
**P2 — Database/transactions/inventory**
- State: active; P2 owns PostgreSQL/RPC/RLS, transactional and tenant acceptance. No merge to main, no remote database writes and no production/hosted mutations.
- Current PRs: #697 (customer financial-source routing; Draft), #701 (FEFO reservation reconciliation; P2 slice accepted, awaiting P1), reconcile #585 (P2 data contract already in main; P1 owns remaining UI PR disposition), support #686 (P2 staging-contract review; P4 owns ERP connector).
- Last completed slice / exact SHA: #701 branch `p2/expired-order-fefo-reallocation-20261128`, commit `b888d2af8bc861eb2909142d865ba42886daab6b`; corrected no-stock FEFO acceptance by depleting every eligible manager-authorized in-date free batch, preserving reservations and recording matching adjustment movements.
- Focused acceptance actually run: #701 exact-head P2 workflow `46548630911` **SUCCESS**; PG17 migration replay, FEFO step 37 and downstream steps 38–61 **SUCCESS**; public UI smoke and P1 exact-head workflow **SUCCESS**. Hosted customer/order E2E **SKIPPED**, not PASS.
- #697 current code head: `4b0e89b95723d39570c01d904ab513366f91fdde`; current test blob `89fca1cae1d92f2030e262d5070126832dcf2188`; current migration retains blob `8435f9e05c91c284712fd71ca8e503e3e7d0cf87`. Implemented: (1) a dedicated independent PG session for all three NOWAIT lock probes, closing the max:1 pool self-deadlock; (2) canonical `source_reference` trimming before validation/storage/idempotency comparison for reconciliation and sync evidence, with padded-replay and whitespace-only rejection tests; (3) distinct tests for accountant EXECUTE-ACL denial and the SECURITY DEFINER service-role JWT guard; (4) diagnostic assertions for the false-match scalar metadata envelope; (5) `cancel-in-progress: false` so newer PR commits do not cancel the in-flight financial acceptance run. The last completed exact-head run `46553436259` on `cb69c12b...` failed at step 20 with the generic metadata-envelope rejection before the balance-equality assertion; it did not prove a financial mutation. P1 run on that head passed. Current #697 runs `46554499162` (head `3fe8f734...`) is still queued and `46554583972` (head `4b0e89b9...`) is pending; no exact-head PG17 PASS has been established on current head.
- #585 P2 scope: the product facts/authorization migrations, PostgreSQL acceptance SQL and admin command matched main byte-for-byte; the main-side product-details RPC helper is newer and safer (normalizes raw database errors). Storefront and AdminProducts consumers are mounted. P2 review comment `6123408541`; P1 owns remaining UI/workflow reconciliation and final PR disposition.
- #686 P2 scope: reviewed checkpoint/page-receipt/record-outcome schema and P2 financial statement reader contract; currency/object scope, version/watermark, and reciprocal trigger attachment support either migration order. Current P4 head `4d8faec132d918150564b9e4980e0541c6b39dbd`; dedicated P4 PG17 workflow `46555076304` is **QUEUED**. On prior head `2ecc3683...`, PostgreSQL 17 migrations and fixtures succeeded, but the dedicated script failed before execution due duplicate `const statementScope` declarations at lines 394/977. P4 corrected the second declaration to `financeStatementScope` and references; latest exact-head result is pending. P2 reported the source defect in #686 comment `7297752869`; P2 did not edit P4-owned files.
- Blocker: #697 current false-match fixture’s initial reconciliation metadata guard rejects before reaching the intended numeric equality check; diagnostic assertions on current head must identify which envelope predicate is actually true. #697 PG17/P2 current-head acceptance remains pending/queued. #686 current dedicated PG17 result remains queued after P4 syntax repair. No release/production acceptance is implied.
- Next concrete file/action: poll #697 P2 run on `4b0e89b95723d39570c01d904ab513366f91fdde`; when step 20 runs, inspect `P2_RECONCILIATION_ENVELOPE_INVALID` and fix only the field proven invalid, then rerun exact-head PG17. In parallel poll #686 run `46555076304` for `scripts/test-erp-sync-checkpoint-store.mjs`; if P4 test passes, record the P2/P4 contract acceptance, otherwise send the exact failure to P4. Then coordinate P1’s normal main synchronization and exact-head acceptance; no P2 merge to main.

**P3 — Intelligence/decision systems**
- State: active
- Current PRs: #700, #702, #703; reconcile #680/#698
- Last completed slice / exact SHA:
- Focused acceptance actually run:
- Blocker (if any):
- Next concrete file/action:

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
- المجال: اعتماد واجهة مصدر الحساب المالي للموظفين — مراجعة تسلسل P1 #699 مع عقد P2 #697.
- الملفات: \`src/lib/customer-financial-source.ts\`; \`supabase/migrations/20261127230000_customer_financial_source_routing.sql\`.
- المالك/الفرع/PR: مستهلك P1 على \`p1/customer-financial-source-ui-guard-20261127-r2\` / #699؛ عقد قاعدة البيانات P2 على \`p2/customer-financial-source-routing-pg17-20261127\` / #697.
- SHA والبصمات: P1 #699 head \`1bcab228cad013960e604841ad695d14ce61ef69\`, client blob \`410f7c74c5560c9b55c0b344c294da3fac604a39\`; P2 #697 current head \`b7fac37d4546b6653e846f7a50c741989fb08474\`, migration blob \`caa95e5d84964c1477bc1b8c275e519eb5d4240b\`.
- العقد/التبعيات: يستدعي \`fetchStaffCustomerFinancialSource\` الدالة \`get_customer_financial_source_for_staff(p_customer_id uuid)\`. الترحيل الحالي على فرع P2 يعرّف الدالة بصلاحية \`SECURITY DEFINER\` و\`search_path=''\`، يتحقق من جلسة المستخدم وقدرة \`finance.workspace.manage\`، يشتق المؤسسة من ملف المستخدم النشط، ويقيّد binding بالمؤسسة والعميل، ثم يسحب التنفيذ من PUBLIC/anon ويمنحه إلى authenticated. تمت ملاحظة إشعار إعادة تحميل PostgREST ضمن الترحيل. هذه مراجعة وجود العقد وحدوده الظاهرة، وليست بديلًا عن قبول P2 الكامل أو إثبات تشغيله على قاعدة الاختبار.
- نطاق التحقق: فحص مستهلك P1 ودالة RPC كاملة من ترحيل P2 على أحدث رأس متاح؛ مقارنة سبب PGRST202 في أثر Chromium مع كون ترحيل P2 غير موجود في checkout الخاص برأس #699 المختبَر. لا تغيير لأي ملف SQL مملوك لـP2.
- الحالة: **BLOCKED** لتكامل الإصدار حتى دمج #697 وإعادة تشغيل قبول #699 على رأس متزامن. P1 run [46546118699] **SUCCESS**؛ P2 run [46546118673] **FAILURE** لأن المخطط المحلي في فرع #699 لم يتضمن ترحيل #697؛ run [46546118724] هو اختبار Customer Shopping Lists PG17 وليس قبولًا ماليًا. على الرأس الحالي لـ#697، P1 [46551239517] وP2 [46551239322] كلاهما **QUEUED**.
- العيب/السبب الجذري: ترتيب دمج/اختبار بين PRs منفصلة، لا غياب تنفيذ RPC من فرع P2. فشل PostgREST PGRST202 في checkout P1 الذي لم يضم ترحيل P2.
- المعالجة: عدم تخفيف fail-closed في الواجهة، وعدم إضافة fallback إلى APP_ONLY، وعدم نسخ ترحيل P2 إلى فرع P1.
- الإجراء التالي: انتظار terminal SUCCESS على رأسي #697 الدقيقين؛ بعد نجاحها يراجع P1 شروط الدمج ويدمج #697، ثم يزامن #699 مع main، ويعيد اختبارات مسار Customer 360 ومصادر الفواتير والسندات/الطباعة على SHA جديد.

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
- النتيجة: **REVIEWED / ACCEPTANCE SUCCESS** على الرأس نفسه: P1 [46548630852] SUCCESS، PG17 [46548630804] SUCCESS، P2 [46548630911] SUCCESS؛ hosted E2E **SKIPPED**. يظل الإثبات خاصًا بفرع #701 السابق لبوابة مصدر الحساب في #699. تعليق P1 [7296887473](https://github.com/Report-Engainall/Nasr1/pull/701#issuecomment-7296887473) وتوضيح عدم نقل PASS [7297048283](https://github.com/Report-Engainall/Nasr1/pull/701#issuecomment-7297048283). لا تعديل لأي Migration أو RPC مملوك لـP2.
- الإجراء التالي: قبول تشغيل P2 المحلي exact-head فقط عند terminal SUCCESS.

- المجال: مراجعة موصل ERP واعتماد checkpoint.
- الملفات: `src/lib/erp-connectors/readonly-sync.test.ts`, `supabase/migrations/20261128010000_erp_sync_durable_checkpoint_staging.sql`.
- المالك/المصدر: P4 PR #686، الرأس الحالي `e4927a3f5455e444fae8d4c50f9c77e2ac54fb9d`.
- النتيجة: **SOURCE FIX PRESENT / CI QUEUED**؛ function/REVOKE/GRANT تم تقسيمها إلى migrations مستقلة (blobs: function `fbbd4140...`, revoke `9d3ca248...`, grant `b084e4dc...` في مراجعة المصدر). على الرأس الحالي [66dec680...] P1 run [46550569384] وPG17 [46550569580] QUEUED؛ تشغيل P2 السابق [46550569415] CANCELLED بعد استبدال الرأس. السبب السابق SQLSTATE 42601 محفوظ كتاريخ، ولا يُغلق إلا بتمرير PG17 الحالي.
- الإجراء التالي: انتظار تعديل migration المملوك لـP4 وإعادة قبول exact-head.


- المجال: مراجعة قبول واجهة مركز البيانات الموحد (P5).
- الملفات: `src/components/UnifiedImportEngine.tsx`, `src/lib/unified-import.ts`, `src/lib/onyx-snapshot-preview.ts`.
- المالك/المصدر: P5 PR #710، الرأس `fb30f91ad15b7958846784ee7e03cc56a59f2528`.
- النطاق: generic `price` يبقى غير معيّن؛ شرائح التسعير منفصلة؛ تصنيف المورد/الطلب/قائمة الأسعار المستقلة لا يمر عبر مسار المنتجات؛ أرصدة المخزون تبقى لقطة للتسوية؛ معاينة العميل/الصنف تعرض حقول allowlist فقط.
- النتيجة: **BLOCKED FOR PRODUCT APPLY**؛ زر اعتماد الأصناف ما زال يستدعي RPC قديمًا يتخطى `item_code` الموجود ويحوّل الأسعار المفقودة/غير الصالحة إلى صفر؛ يخالف unknown-is-not-zero. P1 comment [7296924375](https://github.com/Report-Engainall/Nasr1/pull/710#issuecomment-7296924375) يطلب RPC آمن update-or-insert أو تعطيل اعتماد المنتجات fail-closed مع إبقاء الرفع والقراءة والتعيين والمعاينة.
- الاختبارات: P1 [46550045356] **SUCCESS**؛ P2 [46550045345] **QUEUED**. لا اعتماد إنتاجي ولا دمج حتى إغلاق حاجز الكتابة.
- الإجراء التالي: انتظار تعديل P5 للواجهة/التكامل واعتماد P2 لعقد الكتابة الآمن، ثم إعادة فحوص exact-head.

### مراجعات P2
- المجال: إصلاح قبول المخزون FEFO عند اختبار استنفاد المخزون البديل.
- الملفات: `scripts/test-inventory-batch-fefo.mjs`، blob `8b2893cd8d56e658251cc1c3538257b6dd118fbb`.
- المالك/الفرع/PR: P2 / `p2/expired-order-fefo-reallocation-20261128` / #701.
- SHA: `b888d2af8bc861eb2909142d865ba42886daab6b`.
- النطاق: إزالة كل المخزون الحر الصالح عبر المستودعات النشطة المصرح بها، دون المساس بالمحجوزات، مع حركات تسوية مطابقة وإثبات انعدام البديل؛ سبب الجذر كان افتراض الاختبار الخاطئ `92.125 !== 0`.
- النتيجة: **VALID** لهذا النطاق؛ P2 run `46548630911` **SUCCESS**، FEFO step 37 والخطوات اللاحقة 38–61 **SUCCESS**، hosted E2E **SKIPPED**.
- الإجراء التالي: P1 يراجع التكامل ويقرر الدمج؛ لا تعاد مراجعة هذا الاختبار دون تغير بصمته أو اعتماد مؤثر.

- المجال: توجيه المصدر المالي للعميل APP_ONLY/ONYX/MUTAKAMEL، Maker/Checker، أدلة التسوية والمزامنة، منع fallback إلى APP_ONLY وحواجز دفتر المدفوعات والفواتير.
- الملفات: `supabase/migrations/20261127230000_customer_financial_source_routing.sql` blob `8435f9e05c91c284712fd71ca8e503e3e7d0cf87`; `scripts/test-customer-financial-source-routing.mjs` blob `89fca1cae1d92f2030e262d5070126832dcf2188`.
- المالك/الفرع/PR: P2 / `p2/customer-financial-source-routing-pg17-20261127` / #697.
- SHA: `4b0e89b95723d39570c01d904ab513366f91fdde`.
- التبعيات: RPCs `request_customer_financial_source_change`, `record_customer_financial_source_reconciliation_evidence`, `record_customer_financial_source_sync`, `review_customer_financial_source_change`; source bindings/evidence; P2 ERP statement reader/P4 durable staging.
- النطاق والمعالجة: dedicated connection لفحوص NOWAIT الثلاثة؛ canonical trimmed source_reference للكتابة وإعادة التشغيل؛ رفض blank-only references؛ فصل اختبار ACL المحاسبي عن حارس JWT الداخلي لـservice_role؛ تشخيص metadata envelope للحالة false-match؛ إيقاف إلغاء تشغيلات P2 الجارية عند وصول commits أحدث.
- نتيجة CI: على SHA `cb69c12b...` run `46553436259` فشل step 20 عند metadata validation (SQLSTATE 22023) قبل أن يصل إلى مقارنة تساوي أرصدة العملات؛ التشخيص أظهر رسالة `valid provider reconciliation evidence metadata is required`. رأس أحدث `4b0e89b9...` أضاف diagnostic flags ولم يُنفذ بعد: runs `46554499162` queued و`46554583972` pending. P1 Vitest/TypeScript على رأس cb69 **SUCCESS**؛ لا PG17 PASS على رأس 4b0e89b9.
- قرار الأمان: لا تغيير في الصلاحيات أو شرط مساواة الأرصدة؛ تُحدد قيمة metadata غير الصالحة من مخرجات `P2_RECONCILIATION_ENVELOPE_INVALID` قبل أي تعديل. لا بيانات مالية وهمية ولا عمليات إنتاج.
- الإجراء التالي: تحليل flags على current-head PG17، إصلاح الحقل المثبت فقط، ثم تشغيل نفس acceptance على SHA جديد.

- المجال: عقد تفاصيل حقائق المنتج الآمن وعزل المؤسسات.
- الملفات: `supabase/migrations/20261120070000_storefront_product_facts_and_relations.sql`, `supabase/migrations/20261120153000_staff_product_freshness_projection.sql`, `supabase/migrations/20261126120000_catalog_product_details_authorization_v2.sql`, `supabase/tests/storefront_product_facts_and_relations_acceptance.sql`, `src/lib/admin-catalog-commands.ts`.
- المالك/الفرع/PR: P2 reconciliation لـ#585؛ الفرع الأصلي `p2/storefront-product-contract-20261120`.
- بصمات main/PR المطابقة: الترحيلات `e5bc961af0202f5c8fc946216b810103cf953feb` (تتحقق عند الحاجة)، `abfb7ee4cd800a4c7ef8005952fc13cb032a6604`, `02d13d6ec16ff7bc2cc6f8b5ae4da167b63b0f2c`; اختبار PG17 `91c61ff60d76316e75a827199602c2bab1c5091f`; admin command `f2e7267b6fb194a0b31ac68f4c38b357de5ad85b`.
- النطاق: مطابقة migrations/RPC/PG17 مع main؛ helper main أحدث ويطبّع أخطاء RPC؛ التحقق من تركيب Storefront وAdminProducts.
- النتيجة: **VALID** لهذا النطاق فقط؛ لا نقص P2 مثبت. تعليق P2 `6123408541`. بقية #585 تتضمن واجهات P1 ولم تُغلق.
- الإجراء التالي: P1 يحسم مصير ما تبقى من #585 بعد حفظ كل عمل UI فريد.

- المجال: عقد ERP durable staging/checkpoint الذي يستهلكه قارئ كشف حساب العميل.
- الملفات: P4 migration `20261128010000_erp_sync_durable_checkpoint_staging.sql` blob `09993ea45798d99dc717157e0b54e4ede76d0a22`; P2 reader `20261128043000_customer_erp_statement_staging_reader.sql` ضمن #697.
- المالك/الفرع/PR: P2 contract review لدعم #686؛ لا تعديل لملفات P4.
- SHA المراجع: P4 `2ecc36834ac131523c3e9da05d474cf6e22a69a7`، ثم الإصلاح الحالي `4d8faec132d918150564b9e4980e0541c6b39dbd`.
- النطاق: checkpoint/page-receipt/record-outcome schema؛ `customer_statement_entries` بنطاق عملة؛ watermark/version/receipt scope؛ trigger attachment في كلا اتجاهي ترتيب migrations.
- نتيجة الاختبار: على رأس `2ecc3683...` migrations وfixtures نجحت في PostgreSQL 17، لكن dedicated acceptance script لم يُنفذ بسبب SyntaxError من duplicate `statementScope` في السطرين 394 و977. P2 علّق على #686 بالرقم `7297752869`; P4 غيّر تعريف الثاني إلى `financeStatementScope` وحدّث مستهلكيه. اختبار P4 الجديد `46555076304` **QUEUED**؛ لا PASS بعد.
- الإجراء التالي: تحقق من dedicated run `46555076304` على head `4d8faec...`; إذا نجح فاقبل عقد P2/P4، وإذا فشل أرسل إلى P4 السبب والسطر.

### مراجعات P3
- يحدّث P3 هذا القسم فقط عند مراجعة محركات القرار والتحليلات والأدلة؛ لا يُسجل PASS دون SHA ورقم تشغيل فعلي.
- لا توجد مراجعة جديدة مسجلة من P3 في هذا التحديث.

### مراجعات P4
- يحدّث P4 هذا القسم فقط عند مراجعة موصلات ERP والنقل والمزامنة؛ لا يُسجل PASS دون SHA ورقم تشغيل فعلي.
- لا توجد مراجعة جديدة مسجلة من P4 في هذا التحديث.

---

---
**Historical record policy:** `docs/bolt-source-reconciliation/CURRENT_EXECUTION_STATE.md` (837 KB, last live header 2026-11-28) is legacy evidence only. Never read it at session start and never copy its old queue/status into a new launch. Consult a narrow historical section only when a current source change or failing test explicitly requires it. The canonical screen matrix is also historical acceptance evidence; fetch only the directly affected row(s), never scan the full 530 KB file at every launch.
