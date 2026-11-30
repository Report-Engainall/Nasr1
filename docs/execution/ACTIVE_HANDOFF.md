# NASR1 — ACTIVE EXECUTION HANDOFF
**Updated:** 2026-12-01  
**Repository:** `Report-Engainall/Nasr1`  
**Integration branch:** `main`  
**This is the only live session handoff.** Read this file first; do not start from old reports.

## 1. Start here — maximum 30 seconds
1. Read this file only. Fetch the current `main` head once and record the SHA. Latest main head observed: `9a04c07735b1bd47f8e03fc9a3c37b152fc8a072` (PR #708, execution-control-only; no application code paths changed). Latest code-bearing main commit remains `b270ad56f556d94e0b04843e89b774fe450587f1` (PR #705, merged 2026-12-01). Execution-control PRs #706 (`c2a1f4bcde99727308f55603d4128087efad0b72`) and #708 (`9a04c07735b1bd47f8e03fc9a3c37b152fc8a072`) are merged; P1 alone maintains this handoff. Fetch `main` once at the next launch and refresh this line if code has moved.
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
These outcomes are already in main and must not be rebuilt: **#705** customer-supplied/unverified ERP document-review reference in Service Desk, print and XLSX (merge `b270ad56`); **#583** recurring shopping-list scheduler; **#673** safe Arabic RPC error messages for product facts; **#674** public product-image privacy in predictive search; **#676** cart recovery when catalogue detail lookup fails; **#678** PostgREST offset pagination/search acceptance; **#679** payment chronology and immutable receipt reprints; **#683** truthful Onyx connector-readiness states in the existing workspace; **#687** consolidated retention/decision/dead-stock/system-health capabilities.  
Also preserve all previously accepted work already named in AGENTS.md: customer returns/amendments/version history, ExecutiveLiquidityCommandCenter, replenishment recommendations and PO draft, AccountPersonalizationSettings, TaskQualityReviewCenter, supplier finance/due-date controls, opening-balance/bank reconciliation, product-image upload recovery, and PWA update recovery. Extend these only for a reproducible missing behavior; never rebuild them.

**Important boundaries:** #683 is a truthful readiness UI, not proof of live Onyx sync. #687 merged code, but any explicitly outstanding exact-head/local-PG17 acceptance item must be completed without rebuilding its implementation. Merged source is not evidence of hosted customer/tenant acceptance.

**Execution-control repair merged:** PR #708 adds the no-memory-only-startup rule to `AGENTS.md` and this handoff. Memory/context refresh is setup only; each unblocked owner must take a concrete implementation or acceptance action in the same launch. This PR changes no application code.

## 3. Active work queue — execute in parallel

| Owner | Existing PR / work | Required implementation outcome | Dependency / guard |
|---|---|---|---|
| **P1** Product/UI/integration + sole merger | **#699** customer finance, Customer 360 and mounted ERP-read UI; **#705 merged** structured ERP document references in Service Desk/print/XLSX | Finish the remaining customer financial-source flows in the existing screens: the customer sees only their own source-authorized documents/receipts; staff resolves the selected customer's source safely. Integrate accepted P2/P4 contracts; complete responsive/RTL/role-visible UI. | #705 is merged at `b270ad56`; do not rebuild it. Coordinate #699 with P2 #697 and P4 #686. No duplicate routes, panels, source selectors or ERP readers. |
| **P2** Database, transactions, inventory and security | **#697** customer financial-source routing; **#701** FEFO reservation reconciliation and shipment integrity; reconcile **#585** secure product-detail contract; support durable staging/checkpoint contract for #686 | Fix the known PostgreSQL 17 syntax failure in `record_customer_financial_source_reconciliation_evidence` (last recorded SQLSTATE 42601, statement 30); finish APP_ONLY/ONYX/MUTAKAMEL source isolation, idempotency and fail-closed behavior. Finish expired-lot reallocation, short/excess reservation repair, audit/replay safety and exact shipment settlement. Reconcile #585 once against current product-detail implementation and finish only genuinely missing secured fields/relationships and mounted edit/view behavior. | P2 owns schema/RPC/RLS/PG17. Do not mutate production or guess the active Supabase target. Do not build ERP transport/scheduler or duplicate UI. P2 supplies a stable typed staging/checkpoint contract to P4. |
| **P3** Intelligence, analytics and decisions | **#700** evidence integrity; **#702** daily-decision work queue; **#703** growth opportunities, decision proposals and demand what-if/stock coverage | Finish the source-backed intelligence capabilities in existing workspace/engines: valid timestamps/currencies/units/precision, searchable and fully paginated decision queue, evidence-backed growth proposals and demand scenarios with 7/30/90-day coverage. Keep missing evidence WITHHELD; never invent money, profit, stockouts or actual outcomes. | **One-time overlap resolution is mandatory before more parallel edits:** #700 overlaps intelligence engines/components in #703; #702 overlaps `DailyDecisionBoard.tsx` and its tests in #703. Compare the exact diffs once, select one implementation per path, preserve unique tests/behavior, then close only proven duplicates. Merge the evidence-integrity base before rebasing any additive follow-up. Do not create another intelligence PR for these same outcomes. |
| **P4** ERP connectors and synchronization | **#686** read-only incremental ERP connector | Complete the existing provider-neutral connector: server-side read transport, safe mapping, incremental cursor, durable atomic staging/checkpoints, replay-safe retries, receipts, health and reconciliation handoff. Continue all local work even while vendor access is blocked. | P2 supplies and proves the durable store/authorization contract. Real transport remains disabled until the actual installed ERP edition/version, licensed module, official interface/template, approved credentials and sandbox are verified. No guessed endpoints or fake live-sync status. |

### Merge/acceptance lane — P1
- **#602** is an inventory transfer replay acceptance PR, not a feature delivery. Its body records successful checks on an older exact head; verify current head, base and required checks. If current exact-head checks pass and the unique guard remains needed, merge it; otherwise synchronize once and rerun only the required exact-head jobs. Do not treat its older PASS as current.
- **#605** is closed. Do not reopen it or repeat its investigation unless a current failing behavior proves the unique guard is absent.
- **Shared-control-file cleanup is mandatory:** #686 currently carries edits to `CURRENT_EXECUTION_STATE.md` and the old acceptance matrix; #700 carries edits to `AGENTS.md` and `CURRENT_EXECUTION_STATE.md`. Before either PR is accepted, remove those stale/global-control-file edits from its diff and retain only the feature-owned implementation/tests. The handoff PR owns the new AGENTS pointer and archive banner. P1 alone maintains global control files thereafter.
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
- State: #705 is merged to `main`; its exact-head P1 and P2 suites passed. #699 remains the active P1 implementation PR. #602 remains an acceptance-only PR awaiting its P2 local Supabase/Chromium run. P1 alone owns final merge decisions.
- Main integration head: `b270ad56f556d94e0b04843e89b774fe450587f1` (squash merge of #705). P1/P2 post-merge runs are active on this exact main SHA: P1 [46534383671](https://github.com/Report-Engainall/Nasr1/actions/runs/46534383671), P2 [46534383636](https://github.com/Report-Engainall/Nasr1/actions/runs/46534383636). Main should not be treated as post-merge accepted until both finish.
- Current active P1 PR:
  - #699 [PR](https://github.com/Report-Engainall/Nasr1/pull/699), branch `p1/customer-financial-source-ui-guard-20261127-r2`, exact head `e695fad869935c8ba5d0e1040e6d7ba7ca016301`.
- Latest #699 implementation:
  - Added the saved-receipt success message to the existing customer receipt screen; stabilized popup tests by retaining the JSDOM document before close; scoped ERP staged-preview pagination to its named control group; corrected foreground refresh deduplication expectations.
  - Corrected the next two exact-head regressions: staged-preview requests also refresh receipt-history page zero, and customer cutover test now deliberately returns a stale `APP_ONLY` statement payload after source change so the client proves it rejects the old ledger instead of hiding the unified statement read.
  - Latest test commits `3ff877807e32365e6c02d1bbb16e19ec174262cd` and `e695fad869935c8ba5d0e1040e6d7ba7ca016301`. The existing financial-source snapshot revalidation, customer-only receipt RPC contract, and fail-closed source cutover remain unchanged.
  - #699 already mounts `ErpReadSyncPanel` in the existing Data Center. Staff can inspect read-only state; only admin/manager can execute. Unverified ERP remains disabled; no live connection is claimed.
- #699 exact-head acceptance:
  - P1 [run 46533381608](https://github.com/Report-Engainall/Nasr1/actions/runs/46533381608) **SUCCESS** on exact head `e695fad`: Vitest, P1 strict TypeScript, P4 observability strict TypeScript and production application build all passed. This is the corrected head after two failures on earlier head `fe4bef1`; do not transfer older states.
  - P2 [run 46533381536](https://github.com/Report-Engainall/Nasr1/actions/runs/46533381536) is **IN_PROGRESS** on `e695fad`: infra gate and public Storefront smoke passed; authenticated customer/order E2E was **SKIPPED**; isolated local Supabase/tenant acceptance has started. No P2 PASS is claimed yet.
- #705 completed/merged:
  - PR #705 [merged](https://github.com/Report-Engainall/Nasr1/pull/705), former head `6e87112c98465c99575c77a7c8f7507a5e2a52e1`; merge commit `b270ad56f556d94e0b04843e89b774fe450587f1`.
  - It mounts the customer-supplied/unverified ERP reference inside the existing Service Desk case card and projects only safe structured fields to print/XLSX; narrative/internal identifiers remain excluded. The reference has no ERP file read/download/reprint authority.
  - Exact-head P1 [run 46531740750](https://github.com/Report-Engainall/Nasr1/actions/runs/46531740750) **SUCCESS** and P2 [run 46531740824](https://github.com/Report-Engainall/Nasr1/actions/runs/46531740824) **SUCCESS** on `6e87112`. Infrastructure/public smoke and full isolated local Supabase/Chromium job passed. The separate hosted customer/order/tenant browser job was explicitly **SKIPPED**, not passed. Post-merge main P1/P2 runs are listed above.
- #602 inventory replay acceptance:
  - [PR #602](https://github.com/Report-Engainall/Nasr1/pull/602), branch `p2/inventory-transfer-replay-endpoint-pg17-20261126`, synced head `d2d24edd1fc80d4f508c4c0d045018decafce1b2`; it adds the unique acceptance workflow/test/checkpoint only. The production endpoint guard migration already exists in main.
  - P1 [run 46532703766](https://github.com/Report-Engainall/Nasr1/actions/runs/46532703766) **SUCCESS**. Dedicated inventory PostgreSQL 17 [run 46532704076](https://github.com/Report-Engainall/Nasr1/actions/runs/46532704076) **SUCCESS**, including endpoint replay and single/batch FEFO lot lineage. P2 [run 46532704000](https://github.com/Report-Engainall/Nasr1/actions/runs/46532704000) is **IN_PROGRESS**: infra and public smoke passed, hosted customer/order E2E was **SKIPPED**, and local Supabase/Chromium is executing the remaining acceptance steps. Do not merge until P2 concludes SUCCESS and the PR head is unchanged.
- Cross-lane blockers:
  - P2 #697 head `13a58fed8b7235506d9f44674b42b87e2cc79a33`: P1 passed; P2 [run 46530310108](https://github.com/Report-Engainall/Nasr1/actions/runs/46530310108) remains IN_PROGRESS at APP_ONLY/ONYX/MUTAKAMEL source cutover, Maker/Checker and no-ledger-fallback PostgreSQL 17 acceptance. #699 remains unaccepted until this server contract is proven.
  - P4 #686 head `f54dfe8218131edce05070c8579e18b5ea9ebb7d`: P1 passed; P2 [run 46532725289](https://github.com/Report-Engainall/Nasr1/actions/runs/46532725289) **FAILED** during isolated Supabase startup/migration application. SQLSTATE `42601` “cannot insert multiple commands into a prepared statement”, statement 29 at `persist_erp_sync_page_atomically`, recurred on this exact head; migration blob is still `e65da166808af683056386fec893254a876824e1`. Exact repeated failure reported in #686 comment `7294786158` (original `7294512069`). P1 has not modified P2/P4-owned migration or store code. Live ERP remains blocked.
- Next concrete actions: finish #602's local Supabase/Chromium P2 run and merge only after success; finish #699 P2 on `e695fad`; verify both post-merge main runs on `b270ad56`; coordinate #697 source-routing acceptance and require P4 to fix #686's durable-store migration blocker. No production Supabase writes, deployments or Vercel quota use.
 
**P2 — Database/transactions/inventory**
- State: ACTIVE — #697 and #701 remain under exact-head acceptance; no P2 acceptance PASS is claimed. #585 backend reconciliation is complete against main by exact file blobs. P2 has reviewed the durable database checkpoint contract in #686; that migration is still not in main and P4's PR has no exact-head workflow runs.
- Current PRs: #697 (APP_ONLY/ONYX/MUTAKAMEL customer financial source routing), #701 (expired-lot FEFO reservation repair and shipment settlement); P2 review support for #686. #585 remains reconciliation-only because its P2 backend artifacts are already byte-identical to main.
- Last completed slice / exact SHA:
  - #701 branch `p2/expired-order-fefo-reallocation-20261128`, current code SHA `436459a074bd93ed4ccf80898a878229cac085f4`. Fixed the negative aggregate fixture so it isolates the only authorized in-date replacement lot, verifies the aggregate-availability rejection and zero movement/ reservation side effects, then restores unrelated lot snapshots. Corrected the JSON snapshot alias to `quantity_on_hand` so the restore mapping reads the actual saved value. This is a test-harness correction; the inventory SQL guard was not weakened or broadened.
  - #697 branch `p2/customer-financial-source-routing-pg17-20261127`, current code SHA `3102cd9c42d73756e6ed83aec999915cfeb6dfc1`. Corrected the remaining authenticated-caller negative test to invoke the exact eight-argument `record_customer_financial_source_reconciliation_evidence(uuid,timestamptz,text,text,text[],jsonb,jsonb,text)` signature, so the assertion reaches the service-role-only ACL boundary instead of failing with an undefined-function error.
  - #585: product-facts migration blob `e5bc961af0202f5c8fc946216b810103cd0d5ec7`, Authorization V2 details migration blob `02d13d6ec16ff7bc2cc6f8b5ae4da167b63b0f2c`, and PostgreSQL acceptance blob `91c61ff60d76316e75a827199602c2bab1c5091f` are identical between its branch and main; no duplicate P2 implementation is needed.
  - #686 P2 contract review: branch SHA `231535a6a4f1141304ae955590c1b95f775314ee`; migration blob `203ad0bb026fa4886d2da1b7b7510787b6b04dff`. Reviewed service-role-only checkpoint/page/replay RPCs, tenant+provider+company+branch+warehouse+currency+object scope binding, allowlisted staging, page receipts/outcomes, CAS/idempotency, watermark guards, immutable transaction rollback and restricted receipt preview. The handler derives organization from verified active profile and checks provider tenant/scope configuration. SQL contract is not yet present in main; P4 must synchronize/narrow the PR and run exact-head PostgreSQL 17 acceptance.
- Focused acceptance actually run:
  - #701 current SHA `436459a074bd93ed4ccf80898a878229cac085f4`: P1 run `46539559080`, P2 run `46539558942`, and PostgreSQL 17 run `46539559155` were IN_PROGRESS at last fetch. Migration application was still running; no PASS is recorded.
  - #697 current SHA `3102cd9c42d73756e6ed83aec999915cfeb6dfc1`: P1 run `46539108694` SUCCESS; P2 run `46539108754` IN_PROGRESS. Its infrastructure gate passed, public UI smoke was still running, and hosted customer/order E2E was SKIPPED; local Supabase persistence job in the preceding attempt was cancelled. The earlier P2 failure on SHA `8685f39aaabd9ec1e658eac2627d664435f08824` was the stale seven-argument test call, not proof of a production RPC failure; the exact signature is now used on the current SHA, pending rerun result.
  - #686 current SHA `231535a6a4f1141304ae955590c1b95f775314ee`: zero exact-head workflow runs returned. The staging migration is absent from main. P4 still needs to remove P1-owned global-control-file changes and sync to current main before review.
- Blocker: #697 and #701 still require terminal P2/PostgreSQL 17 results on their current exact heads. #686 cannot be accepted until P4 synchronizes and narrows its diff and exact-head migration/acceptance workflows pass. #585 has no outstanding P2 backend work identified.
- Next concrete file/action: poll #697 run `46539108754` and #701 runs `46539558942` / `46539559155`; inspect only a newly failed step on its exact SHA and fix its root cause on the owning branch. Recheck #686 after P4 sync. P2 does not merge to `main`.
 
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

---
**Historical record policy:** `docs/bolt-source-reconciliation/CURRENT_EXECUTION_STATE.md` (837 KB, last live header 2026-11-28) is legacy evidence only. Never read it at session start and never copy its old queue/status into a new launch. Consult a narrow historical section only when a current source change or failing test explicitly requires it. The canonical screen matrix is also historical acceptance evidence; fetch only the directly affected row(s), never scan the full 530 KB file at every launch.
