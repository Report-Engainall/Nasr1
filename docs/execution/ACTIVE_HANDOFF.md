# NASR1 — ACTIVE EXECUTION HANDOFF
**Updated:** 2026-12-01  
**Repository:** `Report-Engainall/Nasr1`  
**Integration branch:** `main`  
**This is the only live session handoff.** Read this file first; do not start from old reports.

## 1. Start here — maximum 30 seconds
1. Read this file only. Fetch the current `main` head once and record the SHA. Last code-bearing main commit observed: `e736b4aca848fef0eaaa99c5342bfba81522dee0` (PR #583, 2026-11-28 09:27:55 UTC). Latest main head observed 2026-12-01: `c2186eed849052703efebaf002c7c3065df65d94` (P1 handoff metadata checkpoint; no code paths changed). Execution-control PR #706 was merged at `c2a1f4bcde99727308f55603d4128087efad0b72`.
2. Refresh the state/head of the PRs listed below. A PR being open, mergeable, or having an old PASS does not mean it is accepted. Use the current PR head and exact-head checks.
3. Take the next unblocked implementation item from your owner lane and start editing. Do not repeat repository discovery, full architecture scans, old audits, or reread the master specification. Read only the task's code, direct callers, server contract and focused tests.
4. Do not redo anything already merged into main. Do not open a second PR for an outcome already covered below.

## 2. Work already merged — excluded from the backlog
These outcomes are already in main and must not be rebuilt: **#583** recurring shopping-list scheduler; **#673** safe Arabic RPC error messages for product facts; **#674** public product-image privacy in predictive search; **#676** cart recovery when catalogue detail lookup fails; **#678** PostgREST offset pagination/search acceptance; **#679** payment chronology and immutable receipt reprints; **#683** truthful Onyx connector-readiness states in the existing workspace; **#687** consolidated retention/decision/dead-stock/system-health capabilities.  
Also preserve all previously accepted work already named in AGENTS.md: customer returns/amendments/version history, ExecutiveLiquidityCommandCenter, replenishment recommendations and PO draft, AccountPersonalizationSettings, TaskQualityReviewCenter, supplier finance/due-date controls, opening-balance/bank reconciliation, product-image upload recovery, and PWA update recovery. Extend these only for a reproducible missing behavior; never rebuild them.

**Important boundaries:** #683 is a truthful readiness UI, not proof of live Onyx sync. #687 merged code, but any explicitly outstanding exact-head/local-PG17 acceptance item must be completed without rebuilding its implementation. Merged source is not evidence of hosted customer/tenant acceptance.

## 3. Active work queue — execute in parallel

| Owner | Existing PR / work | Required implementation outcome | Dependency / guard |
|---|---|---|---|
| **P1** Product/UI/integration + sole merger | **#699** customer finance, Customer 360 and mounted ERP-read UI; **#705** structured ERP document references in Customer Service Desk, print and XLSX | Finish both existing user flows in their current screens: customer sees only own source-authorized documents/receipts; staff resolves the selected customer's source safely; service-desk ERP references remain explicitly customer-supplied/unverified and render safely in reports/print/export. Integrate accepted P2/P4 contracts; complete responsive/RTL/role-visible UI. | Coordinate with P2 #697 and P4 #686. No duplicate routes, panels, source selectors or ERP readers. Refresh each PR head before accepting. |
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
- **P1:** while completing #699/#705, map the existing route/navigation registry to its real screens and user journeys. Surface already-built but unreachable functions in their existing screens; verify customer/admin/staff visibility, RTL/mobile layout, loading/empty/error/success states and functional print/export actions. Do this by targeted route and caller tracing, not a full-repository scan.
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
- State: active. Two existing user-flow PRs are synchronized to code-bearing main `c2186eed` with normal two-parent merge commits and no force-push. They are two metadata-only handoff commits behind current main `61bb6195`; no feature code is missing from the code base. #602 inventory acceptance is synchronized to main `f8dfa691` (one metadata-only handoff commit behind). No PR has been merged yet.
- Current P1 PR heads:
  - #699 [PR](https://github.com/Report-Engainall/Nasr1/pull/699), branch `p1/customer-financial-source-ui-guard-20261127-r2`, latest head `e695fad869935c8ba5d0e1040e6d7ba7ca016301`.
  - #705 [PR](https://github.com/Report-Engainall/Nasr1/pull/705), branch `p1/customer-service-document-review-context-20261128`, head `6e87112c98465c99575c77a7c8f7507a5e2a52e1`.
- Latest implementation:
  - #699: added the saved-receipt success message to the existing customer receipt screen; stabilized popup tests by retaining the JSDOM document before close; scoped ERP staged-preview pagination to its named control group; corrected foreground refresh deduplication expectations. A second test repair now asserts the preview request refreshes receipt history at the same offset, and explicitly simulates a stale `APP_ONLY` statement response after a cutover to MUTAKAMEL so the client rejects the previous ledger. Latest source/test commits: `3ff877807e32365e6c02d1bbb16e19ec174262cd` and `e695fad869935c8ba5d0e1040e6d7ba7ca016301`. The existing server-source snapshot checks and customer-only RPC contract remain unchanged.
  - #699 already mounts `ErpReadSyncPanel` in the existing Data Center. Staff can inspect read-only state; only admin/manager can execute. Unverified ERP remains disabled; no live connection is claimed.
  - #705 parses the customer's submitted ERP document reference as untrusted text, mounts it inside the existing Service Desk case card, and projects only approved fields to print and XLSX. It clearly labels the reference as customer-supplied/unverified and excludes the narrative/internal identifiers from exports.
- Exact-head acceptance evidence:
  - #699 latest P1 [run 46533381608](https://github.com/Report-Engainall/Nasr1/actions/runs/46533381608) completed **SUCCESS** on exact head `e695fad`: Vitest, P1 strict TypeScript, P4 observability strict TypeScript and production application build all passed. The earlier synced head `fe4bef1` had 2 Vitest failures; both test contracts were corrected on `e695fad` and this new run proves the correction.
  - #699 latest P2 [run 46533381536](https://github.com/Report-Engainall/Nasr1/actions/runs/46533381536) is **IN_PROGRESS** on `e695fad`: infra gate passed, read-only public Storefront smoke is running, authenticated E2E is explicitly **SKIPPED**, not passed. The earlier supplementary Customer Shopping Lists PostgreSQL 17 run `46531733988` passed on `fe4bef1`; it does not prove customer-finance source routing or ERP checkpoint storage.
  - #705 P1 [run 46531740750](https://github.com/Report-Engainall/Nasr1/actions/runs/46531740750) **SUCCESS** on `6e87112`: Vitest, P1 strict TypeScript, P4 observability strict TypeScript and production app build passed.
  - #705 P2 [run 46531740824](https://github.com/Report-Engainall/Nasr1/actions/runs/46531740824) remains **IN_PROGRESS** on `6e87112`: infrastructure and public UI smoke passed; authenticated order/customer-tenant E2E was **SKIPPED**; isolated local Supabase/Chromium acceptance has progressed to category-role, price/stock privacy and archive lifecycle checks. The remaining image/AI/admin acceptance steps are still pending.
  - No local checkout or local test command was available in this session. All PASS claims above refer only to the cited exact SHA; QUEUED/IN_PROGRESS/SKIPPED are not acceptance.
- P1 acceptance lane — #602:
  - [PR #602](https://github.com/Report-Engainall/Nasr1/pull/602), branch `p2/inventory-transfer-replay-endpoint-pg17-20261126`, exact synchronized head `d2d24edd1fc80d4f508c4c0d045018decafce1b2`; compare against main reports 0 commits behind and only the scoped acceptance workflow, test and checkpoint files.
  - P1 [run 46532703766](https://github.com/Report-Engainall/Nasr1/actions/runs/46532703766) **SUCCESS**. Dedicated Inventory PostgreSQL 17 [run 46532704076](https://github.com/Report-Engainall/Nasr1/actions/runs/46532704076) **SUCCESS**, including the endpoint replay/FEFO lot lineage test. The endpoint migration already exists in main; this PR adds no production migration/RPC or stock mutation.
  - P2 [run 46532704000](https://github.com/Report-Engainall/Nasr1/actions/runs/46532704000) is **IN_PROGRESS**. Infra gate and public UI smoke passed; authenticated customer/order E2E is **SKIPPED**; local Supabase order/tenant acceptance is now running after Chromium setup. Do not merge until this P2 run is terminal and successful, then recheck PR head and required checks before merging with expected head `d2d24ed`.
- Cross-lane blockers:
  - P2 #697 head `13a58fed8b7235506d9f44674b42b87e2cc79a33`: P1 passed; P2 [run 46530310108](https://github.com/Report-Engainall/Nasr1/actions/runs/46530310108) remains IN_PROGRESS at APP_ONLY/ONYX/MUTAKAMEL source cutover, Maker/Checker and no-ledger-fallback tests. #699 remains unaccepted until the financial-source server contract is proven.
  - P4 #686 head `f54dfe8218131edce05070c8579e18b5ea9ebb7d`: P1 passed; P2 [run 46532725289](https://github.com/Report-Engainall/Nasr1/actions/runs/46532725289) **FAILED** on exact head `f54dfe8` while starting isolated Supabase services and applying migrations. The same SQLSTATE `42601`, “cannot insert multiple commands into a prepared statement”, statement 29, recurred at `persist_erp_sync_page_atomically`; migration blob remains `e65da166808af683056386fec893254a876824e1`. I reported the repeated exact-head failure to #686 comment `7294786158` (original note `7294512069`). P1 has not modified P2/P4-owned migration or store code. Live ERP remains blocked.
- Next concrete actions: finish #699 P2 on `e695fad`; finish #705 local Chromium run on `6e87112`; finish #602 local PostgreSQL 17/Chromium acceptance on `d2d24ed` and merge only after P2 success; coordinate #697 with P2 on the financial cutover acceptance; keep #699 dependent on #697 and the P4-owned #686 store fix. No production Supabase writes, deployment or Vercel quota use.
 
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
- State: active
- Current PR: #686
- Last completed slice / exact SHA:
- Focused acceptance actually run:
- Blocker (if any):
- Next concrete file/action:

---
**Historical record policy:** `docs/bolt-source-reconciliation/CURRENT_EXECUTION_STATE.md` (837 KB, last live header 2026-11-28) is legacy evidence only. Never read it at session start and never copy its old queue/status into a new launch. Consult a narrow historical section only when a current source change or failing test explicitly requires it. The canonical screen matrix is also historical acceptance evidence; fetch only the directly affected row(s), never scan the full 530 KB file at every launch.
