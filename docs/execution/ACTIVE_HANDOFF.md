# NASR1 — ACTIVE EXECUTION HANDOFF
**Updated:** 2026-12-01  
**Repository:** `Report-Engainall/Nasr1`  
**Integration branch:** `main`  
**This is the only live session handoff.** Read this file first; do not start from old reports.

## 1. Start here — maximum 30 seconds
1. Read this file only. Fetch the current `main` head once and record the SHA. Latest application/integration merge: `07f28b3a0c7ca53fefbf461d49e8d383153a7a29` (P1 PR #709, unique inventory-transfer endpoint replay/FEFO acceptance SQL and dedicated PostgreSQL 17 workflow). Latest live `main` head fetched before this handoff refresh: `89283c5716b6d273fd38f9c36cd69bc350cab046`; this refresh is documentation-only. Execution-control PRs #706 and #708 remain merged. P1 alone maintains this handoff. Fetch `main` once at the next launch and record its live SHA.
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
These outcomes are already in main and must not be rebuilt: **#709** inventory transfer endpoint replay/FEFO-lineage acceptance: 705-line PostgreSQL 17 test plus isolated database workflow step (merge `07f28b3a`); **#705** customer-supplied/unverified ERP document-review reference in Service Desk, print and XLSX (merge `b270ad56`); **#583** recurring shopping-list scheduler; **#673** safe Arabic RPC error messages for product facts; **#674** public product-image privacy in predictive search; **#676** cart recovery when catalogue detail lookup fails; **#678** PostgREST offset pagination/search acceptance; **#679** payment chronology and immutable receipt reprints; **#683** truthful Onyx connector-readiness states in the existing workspace; **#687** consolidated retention/decision/dead-stock/system-health capabilities.  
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
- **#602** is CLOSED/SUPERSEDED by #709. Its unique 705-line PostgreSQL 17 endpoint replay/FEFO-lineage test and dedicated workflow execution were preserved byte-for-byte/behavior-for-behavior in #709 and merged to main as `07f28b3a`. The old feature branch was not deleted. Do not reopen or rebuild #602.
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
- State: #709 merged; #602 closed/superseded with all unique acceptance preserved; #699 active but blocked by P2's customer-source test fixture. P1 is sole merger and owns this handoff.
- Latest integration merge: #709 `07f28b3a0c7ca53fefbf461d49e8d383153a7a29`, based on parent `7180720dd7b296919cd0873bd6b211c735cbd445`. Latest live main fetched immediately before this handoff-only refresh: `89283c5716b6d273fd38f9c36cd69bc350cab046`. Use live GitHub to fetch the current main SHA at next launch.
- #709 — [merged](https://github.com/Report-Engainall/Nasr1/pull/709), head `0895b8cdba2c1f12fc5dfcfcb140756a1a1e7c18`; exact-head P1 [46536085598] SUCCESS, P2 infra/public/local Supabase+Chromium [46536086135] SUCCESS, and dedicated PostgreSQL 17 [46536092846] SUCCESS. Hosted customer/order tenant E2E was SKIPPED. The 705-line test exists in main at blob `70c65ce6fc6070efd39de0d6c463a921ca94b677`, byte-identical to #602's branch; main workflow includes its triggers and isolated `inventory_transfer_endpoint_test` execution. #602 is CLOSED/SUPERSEDED; its branch was not deleted.
- #699 — [PR](https://github.com/Report-Engainall/Nasr1/pull/699), head `e695fad869935c8ba5d0e1040e6d7ba7ca016301`, Draft. P1 [46533381608] SUCCESS and customer-shopping-list PG17 [46533381398] SUCCESS; P2 [46533381536] FAILED. Artifact evidence shows finance receipt and Customer 360 source gates correctly fail closed because synthetic customer `P2 Local E2E Customer A` lacks a server-resolved approved source binding. P1 comments [#699 7295241322](https://github.com/Report-Engainall/Nasr1/pull/699#issuecomment-7295241322) and [#697 7295242189](https://github.com/Report-Engainall/Nasr1/pull/697#issuecomment-7295242189) require an explicit tenant/customer-scoped binding for this synthetic fixture only. No APP_ONLY fallback, local-data print fallback or production backfill.
- **P2 #697** current head `0f9f94566dd8930816201809bf4388c0051aafc1`, Draft, based on old `12b0db37...`. The previous exact-head P2 failure 42501 was diagnosed: test queries referenced the deliberately ungranted invoice-line `organization_id` column. P2 removed that predicate and added a foreign-customer zero-row assertion while leaving RLS to enforce the tenant boundary. New P1 [46538277279] and P2 [46538277615] runs are IN_PROGRESS; no new-head PASS is claimed. P1 requested a normal sync with live main after these focused tests and before final acceptance.
- **P2 #701** current head `8312598949b7d6389fbf04b13f76dff557f08733`, Draft, based on `7180720d`. Previous exact-head P2 failure identified the unresolvable schema-qualified multi-array UNNEST call. P2 replaced it with `ROWS FROM (pg_catalog.unnest(uuid_array), pg_catalog.unnest(numeric_array))`, preserving typed snapshot arrays and assertions. New P1 [46538145006], P2 [46538144873], and Storefront PostgreSQL 17 [46538144863] are IN_PROGRESS; the local migration replay was at step 17 and no new-head terminal result is yet confirmed.
- **P4 #686** current head `231535a6a4f1141304ae955590c1b95f775314ee`, Draft; P2's migration syntax repair adds the missing `END;` terminators to five PL/pgSQL functions and one DO block. There are zero exact-head workflow runs; compare to live main `89283c57` is diverged, 231 ahead / 25 behind. The diff still carries P1-owned handoff/archive/API-register/date-checkpoint edits plus shared workflows. P4 must sync current main normally, narrow the diff to connector-owned files and minimum workflow wiring, then run exact-head P1/P2/P4 with local PostgreSQL 17. No ERP transport is enabled.
- **P3 #700/#703:** #700 head `c30eb6822a5fb18dc66ebd8d2b6a71dbe92f5256` has prior-head P1 [46535393816] and P2 [46535393811] SUCCESS, but is diverged from current main (129 ahead / 25 behind) and its diff still differs in control files. P3 was asked to sync main normally and rerun exact-head checks before P1 review. #703 latest head `54e0ff5f4c8fe1caf7709330e685a88d3495dc38` has zero workflow runs, remains diverged (193 ahead / 25 behind), and still includes P1-owned `ACTIVE_HANDOFF.md`. It must be synchronized after #700, with the 11 overlapping #700 paths composed rather than overwritten. #702 is CLOSED/SUPERSEDED by #703; its unique board selectors/search/filter/pagination/CSV behavior and regression coverage are recorded as carried forward in #703. The prior #702 exact-head failures are historical only; no acceptance is claimed for #703.
- #705 remains merged at `b270ad56f556d94e0b04843e89b774fe450587f1`; retain its Service Desk/print/XLSX reference behavior. #706/#708 execution-control changes remain merged.
- Next P1 actions: validate the newly running exact-head #697/#701 checks; integrate #699 after P2 source fixtures/contracts are accepted; review #686 after normal sync and exact PG17 proof; then review P3's single synchronized intelligence branch. Do not merge old or stale heads. No production DB, deployment, live ERP, or Vercel action has been performed.
 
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
