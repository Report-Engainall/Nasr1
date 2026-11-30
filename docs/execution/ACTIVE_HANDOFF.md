# NASR1 — ACTIVE EXECUTION HANDOFF
**Updated:** 2026-12-01  
**Repository:** `Report-Engainall/Nasr1`  
**Integration branch:** `main`  
**This is the only live session handoff.** Read this file first; do not start from old reports.

## 1. Start here — maximum 30 seconds
1. Read this file only. Fetch the current `main` head once and record the SHA. Last code-bearing main commit observed: `e736b4aca848fef0eaaa99c5342bfba81522dee0` (PR #583, 2026-11-28 09:27:55 UTC). Execution-control PR #706 was merged at `c2a1f4bcde99727308f55603d4128087efad0b72`; later ACTIVE_HANDOFF updates are metadata-only. Fetch `main` once at next launch and refresh this line if code has moved.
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
- State: active; implementation fixes pushed to both existing PRs; exact-head CI is running, not yet accepted
- Current PRs: #699 (`p1/customer-financial-source-ui-guard-20261127-r2`), #705 (`p1/customer-service-document-review-context-20261128`)
- Last completed slice / exact SHA:
  - #699: closed the nullable-source TypeScript guard in invoice pagination; removed undeclared `@testing-library/user-event` reliance from the two customer UI test suites; corrected source-mode and Arabic-money assertions/fixtures; normalized external ERP decimal digits to Latin consistently; corrected the partial-ledger fixture to keep visible running balances arithmetically continuous. Head: `89a274d5d8bb8a8cd21104212d8875d153c9f85c`.
  - #705: corrected the literal-newline print fixture; displayed ERP movement references in isolated LTR `bdi`; added an explicit per-row `مرجع عميل غير معتمد — مراجعة فقط` status in the XLSX export. Head: `eff756cf6a3e232caeef73a7752998f39713f5a0`.
- Focused acceptance actually run: old #705 head `64626eb` had P1 failure in two print/export assertions, P2 checks subsequently passed on its prior head; fixes are on the newer SHA above. New exact-head GitHub checks currently running: #699 P1 run `46528929004` / P2 run `46528929252`; #705 P1 run `46529057154` / P2 run `46529057101`. Do not transfer results from earlier SHAs. No local test command was run in this session.
- Blocker (if any): both PRs still target the older merge base `12b0db37a97128a19073f907ba12fb700251802b`, which is 11 commits behind `main` observed at `c2a1f4bcde99727308f55603d4128087efad0b72`. Rebase/update-branch is required before merge; this session's GitHub connector exposes no safe update-branch/tree-read operation. #699/#705 remain Draft. P2/Playwright exact-head runs are not yet complete.
- Next concrete file/action: inspect exact-head P1/P2 jobs on the four run IDs above; fix only newly failing assertions on the affected PR branch, then hand #699/#705 to programmer 1 for safe synchronization/review against current `main`. After synchronization, rerun only required exact-head checks; do not merge or deploy from this lane.

**P2 — Database/transactions/inventory**
- State: active
- Current PRs: #697, #701; reconcile #585; support #686
- Last completed slice / exact SHA:
- Focused acceptance actually run:
- Blocker (if any):
- Next concrete file/action:

**P3 — Intelligence/decision systems**
- State: active; shared microsecond parser extracted; exact-head regression fixes pushed to #700; independent decision-transition syntax/immutability fix pushed to #703; CI verification still running/failing in separate suites; no acceptance or merge claimed
- Current PRs: #700 (`p3/intelligence-evidence-integrity-batch-20261128`, head `af666ff09677921b445d1d3f58e2e477fbb40d49)); #703 (`p3/growth-opportunity-decision-actions-20261128`, head `54639c4359f5d79dc1e606c9c1532a7a99772721)); #702 remains open for the distinct daily decision work-queue slice; reconcile #680/#698 only after P1 accepts #700
- Last completed slices / exact SHAs:
  - #700 — `af666ff09677921b445d1d3f58e2e477fbb40d49`: shared parser `src/lib/intelligence/timestamp-precision.ts`; moved 21 intelligence consumers away from the mockable product-revenue RPC client; kept compatibility re-export and precision/offset/invalid-input tests. Also fixed read-after-write visibility of server-created Decision Policy Learning candidates, duplicate BusinessHealthMap rendering, decision-reason accessible labels, saved-action test scoping, assignment assertion, CSV empty-output contract, and explicit thrown-RPC transport mapping.
  - #703 — `54639c4359f5d79dc1e606c9c1532a7a99772721`: repaired the literal `\\n` token that made `src/lib/intelligence/decision-outcome.ts` invalid TypeScript; removed duplicate `proposedBy` object key while retaining deep-copy semantics. Existing `decision-outcome.test.ts` already checks immutable actor and measurement snapshots.
- Exact-head verification (do not transfer results between SHAs):
  - #700 / `af666ff`: P1 run `46530327314`; Vitest step FAILED (failure logs currently return GitHub BlobNotFound/404); P1 strict TypeScript PASS; P4 strict TypeScript IN_PROGRESS at last check; production build PENDING. P2 run `46530327264`: authenticated E2E infrastructure PASS; public UI smoke IN_PROGRESS; credential-dependent customer/tenant isolation SKIPPED. Full P1/P2 acceptance is NOT established.
  - #703 / `54639c4`: P1 run `46530624932` with Vitest IN_PROGRESS; P2 run `46530624896` with public UI smoke IN_PROGRESS and authenticated infrastructure queued. No exact-head PASS is established yet.
  - Previous #700 head `5053fd2`: 2,256 tests passed / 10 failed; those failures were used to target the #700 fixes now on `af666ff`, but are not the current head result.
- Blockers / ownership:
  - #700 still targets stale base `202bb107545fd70db454d5cd6f6923cc76e9f0b4`; current `main` observed at `c3f8bfdfbaf35ee72c5e186d1828b640ca4e8d7d`. P1 must synchronize/rebase and remove stale shared-control-file edits before accepting/merging.
  - #703 currently targets stale base `12b0db37a97128a19073f907ba12fb700251802b`; P1 must synchronize it after the #700 evidence base is accepted.
  - #702 and #703 overlap in `DailyDecisionBoard.tsx`. #702 contributes 10 focused selector/export regression cases; #703 provides the broader state/owner/priority/due filters, workload counters, pagination/export and timeline behavior. These 10 cases have NOT yet been ported; preserve/adapt them before retiring #702. Do not edit overlapping UI files until the evidence base is synchronized.
  - #680's currency identity guard and #698's exact-as-of precision behavior are represented in #700; do not close either until P1 verifies the chosen implementation and exact-head checks.
  - P1 alone owns all merges into `main`; P3 does not merge.
- Next concrete actions:
  1. Recheck #700 runs `46530327314` / `46530327264` on exact head `af666ff`; retrieve Vitest diagnostics once available (the log endpoint returned 404 at checkpoint), repair only remaining root causes, then confirm P4 strict typecheck and production build.
  2. Recheck #703 runs `46530624932` / `46530624896` on exact head `54639c4`; resolve only exact-head failures.
  3. After P1 synchronizes/accepts #700, rebase/reconcile #703, port #702's 10 queue selector/export tests into the chosen #703 API, and only then retire duplicate PR scope.
  4. Keep the next handoff update within this P3 owner block only; never replace global `main` SHA or other owners' sections.

**P4 — ERP connector/synchronization**
- State: active
- Current PR: #686
- Last completed slice / exact SHA:
- Focused acceptance actually run:
- Blocker (if any):
- Next concrete file/action:

---
**Historical record policy:** `docs/bolt-source-reconciliation/CURRENT_EXECUTION_STATE.md` (837 KB, last live header 2026-11-28) is legacy evidence only. Never read it at session start and never copy its old queue/status into a new launch. Consult a narrow historical section only when a current source change or failing test explicitly requires it. The canonical screen matrix is also historical acceptance evidence; fetch only the directly affected row(s), never scan the full 530 KB file at every launch.
