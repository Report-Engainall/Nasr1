# NASR1 — ACTIVE EXECUTION HANDOFF
**Updated:** 2026-12-04  
**Repository:** `Report-Engainall/Nasr1`  
**Integration branch:** `main`  
**This is the only live session handoff.** Read this file first; do not start from old reports.

## 1. Start here — maximum 30 seconds
1. Latest live `main` head verified before this checkpoint refresh: `b174a3e439201a7669d358547f2643a905180871` (concurrent test-fixture merge; its changed paths are test-only). Earlier in this session, main was `1271c6d33d5fc35e289b383a65ca43ebee618eb7`; the P1 handoff commit `26797ec21665a1ebd37453bace987c8fc9aa35ec` was subsequently advanced by `b174a3e`. The commit returned by this checkpoint update becomes the new main head.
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

## 3. Active work queue — exactly two programmers

| Owner | Existing PR / work | Required implementation outcome | Dependency / guard |
|---|---|---|---|
| **P1 — Product/UI/integration** | **#699** customer finance / Customer 360 / ERP-read UI; **#710** unified import UI | #699: fixed the Vitest contract fixture mismatch in `src/lib/erp-read-sync.test.ts` by explicitly supplying `lastDispositionReason: null` (no parser behavior or assertion weakened). P1 commit/head `bc6cee3ba10ca97d54136c879710185355a739ca` on `p1/customer-financial-source-ui-guard-20261127-r2`. Exact P1 run `47204900160` SUCCESS: 256/256 test files, 2,139/2,139 tests, P1/P4 strict TypeScript checks and production build succeeded. #710: preserve the existing `/admin/data` workspace and mount the importer there; no duplicate route. | #699 P2 Critical Paths run `47204900103` is still IN_PROGRESS on `bc6cee3`: isolated PG17 migration replay and DB checks (steps 20–42), build/launch (43–44), and authenticated order persistence/tenant denial in Chromium (45) succeeded; stock-count XLSX Chromium step 46 is IN_PROGRESS, later finance/print and authorization checks are not yet accepted; separate credential-dependent customer/tenant job is SKIPPED. On prior exact head `a69c5f97`, finance print failed: multi-invoice receipt/reprint timed out after 360 s (exact stalled action not established), and Customer 360 print projection was absent because the source resolver did not supply an APP_ONLY summary. P1 preserves fail-closed behavior; P2 dependency is logged in #697 comment `7392568344`. Current live compare: #699 is 157 ahead / 64 behind main; do not merge. #710 head `d9df33341935459da1109f70a41581ac5a520e4b` has P1/P2 runs `47187579913` / `47187579856` SUCCESS on that exact head, but is 138 ahead / 7 behind main and current mergeability is false; sync and rerun exact-head checks before merge. P1 alone merges; no production Supabase writes or Vercel deployment. |
| **P2 — Systems/data/integrations/intelligence** | **#697** customer financial-source routing; **#686** read-only ERP connector/checkpoint; **#703** growth opportunities/decision lifecycle; **#710** import parsing/staging/mapping; reconcile **#585**, **#681**, and overlapping historical finance/intelligence PRs | Complete P2-owned source routing and PG17 acceptance; complete the durable server-side connector contract and safe incremental-read state; finish evidence-backed growth/decision features; complete import validation/staging/replay/reconciliation contracts with product snapshot application still disabled until separately accepted; reconcile product details, finance/accounting, inventory/procurement and all hidden service contracts against current main. | #686 latest exact-head checks all SUCCESS but its branch/PR state and full diff still need P1's scoped acceptance decision. #697 has no surfaced exact-head workflow result for its latest head. #703 P1 exact-head workflow failed. No external ERP transport/write is enabled until the real installed edition, licence, official interface, credentials and sandbox are verified. No remote Supabase mutation. |

### 3.1. Preserve completed work — excluded from rebuild

- **#701 and #711 — MERGED:** FEFO expired-reservation reallocation, short/excess reservation reconciliation and the existing inventory operator UI are already on main at `27c9bd55ab6651addc68e20e3c362f49ce6471ca`. Do not rebuild them.
- **#700 — MERGED:** evidence-integrity intelligence base. Keep it as the foundation for the #703 additive work; resolve the #702/#703 and #688–#696 overlap by exact path comparison, not by reimplementing engines.
- Preserve the previously accepted customer return/amendment/version-history flows, ExecutiveLiquidityCommandCenter, replenishment/PO draft, AccountPersonalizationSettings, TaskQualityReviewCenter, supplier finance/due-date controls, opening-balance/bank reconciliation code, image-upload recovery, PWA update recovery, category tree, existing Onyx 27-column import/export, async export jobs and cart recovery.
- Keep #683's Onyx readiness UI distinct from a live ERP connection. Keep #687's analytics capabilities distinct from any remaining exact-head/local-PG17 acceptance.

### 3.2. Full product visibility backlog — no hidden backend-only features

Every item below is a reconciliation and completion target, not a claim that the entire module is absent. First trace the current main implementation and its role/contract; preserve what already works and implement only the verified missing parts.

| Existing surface | Capabilities that must be reachable and visible | Ownership and acceptance |
|---|---|---|
| Storefront, catalogue and product detail | Search, filters/facets, categories, brands, sale units and pack conversions, specifications, images/gallery, related/recommended products, stock availability and customer-tier price display. The UI must never expose cost/base/internal prices or another tier. | P2 owns secure projections, price/stock rules and pagination; P1 mounts the visible controls and tests anonymous/customer/staff role behavior at mobile and desktop widths. Product photos require owner-approved source assets; do not invent images or product mappings. |
| Cart, checkout and order lifecycle | Cart recovery and +/- quantity controls, quantity/UOM validation, final invoice/order preview, submit and lost-response recovery, order details/history, customer edit/return-for-edit, cancellation, version history, shipment/receipt state and downloadable order documents. | P2 owns atomic order, stock reservation and idempotency contracts; P1 owns the customer journey, screen states and route continuity. Source migration/grant/test parity for checkout remains a P2 reconciliation item; do not infer it from a client RPC call. |
| Customer account and company workspace | Profile and password, verified company membership/invitations, customer statements/invoices/payments/receipts, quotes, order and return history, notifications, service cases, customer support, reorder and authorized document printing/export. | P2 proves owner/tenant/RPC boundaries and session-safe data; P1 ensures every supported customer role sees the correct entrypoint and no prior account's data, drafts or filters survive A→sign-out→B. |
| Admin catalogue, sales and customer management | Product create/edit/bulk update/publish/archive, images, duplicate and no-unit/no-price alerts, category tree, price tiers/offers, quotes, orders, Customer 360, customer financial-source status and audit/version history. | P2 supplies source-safe writes and projections; P1 connects controls to real actions, validation, progress and audit evidence. Do not recreate existing category or Customer 360 screens. |
| Inventory and warehouse operations | Warehouse and stock balances, movements, transfers, stock count, batch/expiry/FEFO, reservation exceptions, replenishment, purchasing drafts, physical receiving and supplier returns. | Preserve merged #701/#711 FEFO work. P2 proves ledger/balance integrity, tenant/warehouse isolation and PG17 concurrency; P1 exposes the existing operator workflows and truthful unavailable/empty states. |
| Procurement and supplier workspace | Supplier master, quotations and comparison, PO lifecycle, expected/physical receipt, supplier invoice capture, three-way PO/receipt/invoice match, variance review, returns, supplier payments, settlement accounts and supplier statement. | P2 owns procurement/finance state transitions, audit, segregation of duties and balanced posting; P1 mounts the supplier payments and three-way match actions in the existing supplier/finance screens. No action may imply a payment or journal is posted before server confirmation. |
| Finance and accounting | Customer and supplier invoices, payment allocations, receipt reprints, cash/bank accounts, opening balances, statement-line ingestion/matching, bank reconciliation, journal draft/post/reverse, receivable/payable aging, liquidity and cashflow schedules. | P2 must reconcile missing/unmerged migration dependencies before exposing a balance as available; P1 shows currency/as-of/source/completeness and blocks actions where the source is unavailable. Never fabricate balances, FX, tax, payment, due date or journal state. |
| Data Center, exports and ERP Integration Hub | Unified CSV/XLSX import, multi-sheet mapping/preview, data-quality checks, duplicate review, staging, apply/rollback controls, export jobs and live file downloads; Onyx profile/reconciliation; ERP connector status, last successful read, cursor/watermark, failure, receipt and next permitted action. | P2 owns parsing contracts, staged canonical data, checkpoint/replay and read-only provider transport. P1 mounts one Data Center and the existing Integration Hub. Product snapshot application remains disabled until separately accepted. Onyx/Al-Mutakamel external writes and live transport remain blocked until real vendor setup is verified. |
| Intelligence and management decisions | Liquidity, receivable/payable cashflow, dead stock, replenishment, customer retention/concentration, supplier performance, task/process bottlenecks, growth radar, demand what-if, searchable decision queue, decision approval/execution/outcome, decision memory and evidence passport. | P2 owns deterministic, source-backed engines and lifecycle contracts; P1 mounts them in the existing IntelligenceWorkspace and role-specific dashboard. Show source, as-of, period, unit/currency, sample coverage and `WITHHELD/UNAVAILABLE` explanations; never label an estimate as actual profit or completed action. |
| AI assistant and AI governance | In-app deterministic assistant, privacy/data-classification controls, free-provider eligibility and quota status, sequential provider fallback, cooldown/exhaustion, local fallback and admin governance/health visibility. | P2 owns provider registry, proof of zero pricing/no payment method/no auto-billing, quota reservation and privacy gates; P1 displays truthful availability and errors. Until verified quota evidence exists, no external provider is activated and the deterministic local path remains the only assured route. Paid AI is prohibited. |
| Administration, security and operations | Role × page × operation matrix, user/company membership, device/session inventory and revocation, immutable audit, persistent safe error triage, system health, background workers/outbox receipts, notification delivery preferences, PWA updates/offline read-only cache, backups/recovery and operational status. | P2 owns server enforcement, audit, workers and health probes; P1 exposes only the authorized controls in existing admin/security screens. Email/WhatsApp/SMS sends remain disabled until destination verification and explicit consent/official provider configuration are proven. |
| Print, PDF, XLSX and asynchronous exports | Role-appropriate document preview/print/download, exact source-derived totals and safe field allowlists across customer invoices/statements/receipts, orders, returns, supplier/finance reports and Onyx exports; visible queued/running/failed/completed/cancelled export states. | P2 owns safe server projection, job state and tenant-bound download; P1 mounts controls and checks RTL pagination, exact totals and protected-field absence. Header-only export is not a complete export. |

### 3.3. Hard external and data prerequisites

- **Supabase runtime identity:** the actual project ref used by the running Aghbari Commerce app is not independently established from its effective runtime configuration. Do not run remote SQL, migration, Edge deployment, secret change or data write until that exact ref is proven and the owner explicitly authorizes the specific operation.
- **ERP live connection:** the installed Onyx Pro/Al-Mutakamel editions, modules, licence, official interface/template, approved credentials and sandbox are not verified. Continue the safe local adapter/file workflow; do not invent endpoints or claim live sync.
- **Free AI:** no provider is currently admitted by verified zero-cost/no-payment-method/no-auto-billing quota evidence. Keep external AI disabled and local deterministic behavior available.
- **Product images:** original source assets and approved SKU-to-image mappings are not supplied for the current catalogue. Implement upload/validation/placement workflows, but do not fabricate real product identity or source media.
- **Customer messaging and phone authentication:** official provider configuration, verified destination and explicit consent/receipt evidence are required before sending; no fake SENT state.
- **Release:** NO-GO until real role-authenticated customer/admin journeys, security/finance/inventory evidence, exact-SHA CI, post-merge checks, verified runtime target and explicitly authorized hosted acceptance are complete.

### 3.4. Reconciliation-only PR queue — not automatic new work

- #707 is a P3-era handoff-only update; preserve any unique factual checkpoint, fold it into the consolidated P2 checkpoint, then supersede it. It is not a third programmer or application deliverable.
- #702 is closed/unmerged and overlaps #703; compare unique queue behavior once before retaining or retiring it. #688–#696 and other P3-era PRs are to be compared against merged #700 and current #703 by exact changed paths and tests; keep one implementation per behavior.
- #585 is closed/unmerged: compare its product-detail contract, tests and migrations once with current main and retain only a proven missing behavior. #681 is an acceptance-focused replenishment PR; verify its current head and whether its exact PG17 evidence remains necessary after #701/#711.
- Older open PRs for observability, customer assets, cash/bank finance, supplier due-date and analytics are not automatically outstanding features. Compare each against current main and the canonical requirement leaf; preserve unique unmerged behavior before closing anything.
- No work is accepted from a stale branch/PR description alone. Fetch the current head, base, changed files and exact-SHA checks before any merge/closure decision.

## 4. Operating rules — two owners, result first

- Only P1 and P2 are active programmer owners. They may work in parallel only on disjoint paths. Each launch must give a substantial implementation outcome to each unblocked owner; if a source file or contract is shared, sequence that part and keep the other owner moving on independent work.
- P1 assigns exact file ownership and contracts before concurrent edits. P1 owns customer/admin routes, navigation, shared shell, UI state and final integration; P2 owns database/migrations/RPC/RLS/server services/ERP connectors/AI and analytics engines. P2 must not bypass P1's navigation/screen ownership; P1 must not edit P2-owned SQL or authorization paths.
- A vertical slice includes the visible existing screen or integration receipt, typed contract, server authorization/data path, real failure/retry/withheld states and focused regression proof. No placeholder, fake button, unmounted API, disconnected component or test-only PR is delivery.
- Start from the existing PR/source and current main. Preserve accepted work. Do not rebuild, repeat architecture discovery, create new parallel engines or revive old branches without a proven current-main gap.
- Resolve test failures at the root cause on the same workstream. Run changed-flow tests and mandatory high-risk invariants; do not rerun unchanged code, inflate timeouts, run unrelated full suites or transfer PASS between SHAs.
- Commit and push each coherent slice to its existing branch/PR before starting an unrelated task. Update only the assigned P1/P2 checkpoint with the exact SHA and checks actually run. P1 alone updates global queue/main SHA, acceptance rows, merge/exclusion record and final merge decisions.
- Merge independently complete, conflict-free slices immediately after exact-head checks pass; do not batch finished PRs. Never merge Draft/stale/failed/pending PRs or bypass required checks.
- The acceptance CSV must parse to exactly eight columns per row, with unique task IDs and mapped evidence. The current matrix is structurally malformed; until repaired and validated against all canonical DLV/REF/AGH requirements, do not publish a completion percentage or treat old statuses as current.
- End each handoff with the shipped outcome, PR/commit/exact SHA, focused checks actually run, exact blocker and next code action. No activity diary, duplicated reports or generic 'continue testing'.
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

## 6. Owner checkpoints — update your block, do not append a new report

**P1 — Product/UI/integration**
- State: active. P1 owns all customer/admin screen integration, routes/navigation, user-facing workflows, exact-head acceptance coordination, the global queue and all merges to main. Current baseline main SHA: `27c9bd55ab6651addc68e20e3c362f49ce6471ca` (PR #711 merge). No production Supabase writes, remote migrations, secrets changes or deployments were performed.
- **#699 — customer finance / Customer 360 / ERP-read UI:** current PR head `a69c5f97d856619010dbab6bd0a0e59c4b3c5c1f`, base SHA `c2186eed849052703efebaf002c7c3065df65d94` (stale against current main). Exact-head P1 run 3491 = FAILURE; P2 run 7231 = FAILURE; customer shopping-list PG17 run 323 = SUCCESS but is not customer-finance acceptance. Do not merge. Next: inspect the first failing assertions/logs on this exact head, synchronize after P2 #697, then run customer statements, invoices, receipts and Customer 360 with authenticated tenant fixtures.
- **#710 — Unified Import/Data Center UI:** current PR head `d9df33341935459da1109f70a41581ac5a520e4b`, base SHA `4e9d5d6cae86eb89e34c67b01cc087b6011a006c` (one merge behind current main). Exact-head P1 run 3543 and P2 run 7284 = SUCCESS. Import code must remain fail-closed: product snapshot application is disabled until separately accepted. Next: P1 reviews the actual changed UI paths, syncs the branch with current main, and reruns the required exact-head checks before a merge decision.
- **#686 — ERP connector integration:** P1 final review/visibility owner. Latest head `a8e35c47415e1cb3fe305fd563ee98a3b2c9a434` is based on current main SHA `27c9bd55...`; exact-head Storefront PG17 run 931, P1 run 3541, ERP checkpoint PG17 run 26 and P2 Playwright run 7282 = SUCCESS. This is a local provider-neutral read-only connector acceptance, not proof of a real vendor connection. Check the current Draft/open state, exact diff and mergeability before a decision; actual vendor reads remain disabled until the external setup is verified.
- **#701 and #711 are merged:** FEFO backend and inventory operator UI are accepted on current main. No new FEFO UI/backend rebuild.
- **Next concrete P1 action:** diagnose #699's exact-head failures and complete the UI contract/route visibility reconciliation. In parallel review #710 and prepare its normal main synchronization; do not copy backend migrations into P1 paths.

**P2 — Systems/data/integrations/intelligence**
- State: active; P2 is now the only backend programmer and inherits the former P2/P3/P4/P5 work. This includes DB/security/transactions/inventory/finance, ERP connectors, import staging, analytics/AI and operational services. P2 does not merge to main and must not create a parallel UI/route.
- **#697 — customer financial-source routing:** current head `186c67d20c697d47b0bf0d5c3c0becd2c3887591`, base SHA `12b0db37a97128a19073f907ba12fb700251802b` (stale against current main). No exact-head workflow run surfaced for this queried head. Next: reconcile the latest SQL/fixture contract and the previously reported PostgreSQL syntax error in `record_customer_financial_source_reconciliation_evidence`; run isolated PostgreSQL 17 migration, replay, source-isolation, idempotency, RLS and no-fallback tests on the synchronized head.
- **#686 — read-only ERP connector/checkpoint:** current exact-head checks all SUCCESS as listed in P1's block. P2 owns the durable checkpoint/staging contract and backend; preserve the no-guessing provider boundary. Actual live Onyx/Al-Mutakamel reads remain blocked on verified edition/licence/interface/credentials/sandbox.
- **#703 — evidence-backed growth decisions:** current head `315776c398b5e782d25125454ad80e4d399a858d`, base SHA `d6607c5c2fb2d94158c5e67e98f15cd4839e93d4` (stale). Exact-head P1 run 3494 = FAILURE; P2 Playwright run 7234 = SUCCESS; customer-shopping-list PG17 run 326 = SUCCESS but does not prove growth/decision PG17 acceptance. Next: inspect P1 failure root cause, reconcile #702 overlap and #700 base, then sync and run growth/decision-specific evidence and local PG17 checks.
- **#710 — import contracts and staging:** P2 owns secure parser, type mapping, staging/replay and source reconciliation. Exact-head P1/P2 runs 3543/7284 = SUCCESS on `d9df333`; re-run after normal sync to current main. Keep product snapshot application disabled until its own data-integrity/tenant/rollback acceptance is proven.
- **#585 — secure product-detail contract:** PR is closed and unmerged. Perform one exact current-main comparison; preserve only genuinely missing secured fields/relationships/tests. Do not reopen or recreate the second product contract by default.
- **#681 and earlier open finance/intelligence/observability/customer-asset PRs:** reconcile exact heads against current main and canonical requirement leaves. Do not call an acceptance-only PR a feature, and do not merge overlapping #688–#696 intelligence changes without proving the unique code/test is absent from merged #700/current #703.
- **Data-quality blocker:** a fresh RFC-4180 parse of the canonical acceptance CSV produced 369 records: 274 records have exactly eight columns, while 95 do not (67 one-column archival/evidence records and 28 irregular multi-column records). The 274 eight-column records contain 269 unique task IDs; one identifier occurs six times. The matrix is not a valid acceptance registry yet. P1 owns repair of this same matrix only; P2 supplies source/test evidence. No completion percentage or inherited status is valid until every record is normalized to eight columns, task IDs are unique, and the DLV/REF/AGH crosswalk/evidence is revalidated.
- **Next concrete P2 action:** complete #697's PostgreSQL 17 source-routing repair/acceptance, then synchronize #703 and settle its growth/decision failure. Keep #686 connector internals and #710 import backend within the same P2 ownership lane; no P3/P4/P5 programmer lanes remain.

**Ownership consolidation note:** any P3/P4/P5 names retained in the historical review ledger below refer to legacy branch/PR provenance only. They are not active programmer roles. All remaining work is owned by P1 (screens/integration) or P2 (systems/data/integrations/intelligence).

## SHARED REVIEW LEDGER — فهرس المراجعات الهندسية المشتركة

هذا هو سجل المراجعات الموحد داخل نقطة الاستئناف الوحيدة. لا تُنشأ سجلات أو ملفات مراجعة موازية. يحدّث كل مالك قسمه فقط؛ P1 يملك بنية السجل والفهرس العام وقرار الدمج.

ملاحظة: تسميات P3/P4/P5 في سجلات المراجعة أدناه هي تاريخ/أصل فرع أو PR قبل توحيد الفريق؛ لا تمثل مبرمجين مستقلين حاليين. المسؤولية الحالية لكل نتيجة محصورة في P1 أو P2 وفق جدول المالكين أعلاه.

**الحالات:** `CLAIMED` حُجز النطاق؛ `IN_PROGRESS` جارٍ؛ `VALID` نتيجة صالحة للبصمات المسجلة؛ `NEEDS_FIX` عيب مثبت؛ `BLOCKED` تبعية محددة؛ `STALE` تغيّر نطاق أو اعتماد مؤثر؛ `SUPERSEDED` استُبدل بتنفيذ أحدث.

**الحقول الإلزامية لكل سجل:** المجال والملفات؛ المالك؛ الفرع/PR؛ SHA المراجع؛ Git blob SHA لكل ملف؛ المستدعون والعقود والصلاحيات المؤثرة؛ نطاق الفحص؛ الحالة والعيب/السبب الجذري؛ المعالجة؛ الاختبارات ونتائجها ورقم التشغيل وSHA؛ الخطوة التالية. لا يُنقل PASS إلى SHA مختلف.

### مراجعات P1
- المجال: واجهة مصادر الحساب المالي للموظفين وتكامل P2.
- الملفات والبصمات: `src/lib/customer-financial-source.ts` blob `410f7c74c5560c9b55c0b344c294da3fac604a39`; ترحيل P2 `supabase/migrations/20261127230000_customer_financial_source_routing.sql` blob `8435f9e05c91c284712fd71ca8e503e3e7d0cf87` على فرع #697.
- المالك/المصدر: P1 #699 head `1bcab228...`; P2 #697 الحالي head `697c3ca3d00be0aa0a354ae4cf3e9a1554ef3c20`.
- العقد المراجع: `fetchStaffCustomerFinancialSource` يستدعي `get_customer_financial_source_for_staff(p_customer_id uuid)`؛ الترحيل يتحقق من الهوية وصلاحية `finance.workspace.manage`، يشتق المؤسسة النشطة على الخادم ويربط العميل بها، ويسحب PUBLIC/anon ويمنح authenticated. لا fallback إلى APP_ONLY ولا تسريب لمصدر مالي آخر.
- النتيجة: اختبار P1 [46546118699] SUCCESS على #699 التاريخي؛ فشل P2 [46546118673] كان PGRST202 بسبب أن checkout #699 لم يحتوِ ترحيل #697 غير المدمج آنذاك. لا يعد ذلك غيابًا للعقد عن فرع P2 الحالي. قبول P2 الحالي #697 ما زال QUEUED/PENDING على `697c3ca` (P1 [46557749875], P2 [46557749949]).
- الحالة: **BLOCKED** حتى دمج عقد P2 بعد قبول exact-head. الإجراء التالي: قبول ومزامنة/دمج #697 ثم مزامنة #699 وتشغيل Customer 360 والفواتير/السندات بهوية مصادق عليها. لا تنسخ migration أو تضف fallback في P1.
- المجال: مراجعة تكامل P3 للـ workflows وstrict TypeScript.
- الملفات: `.github/workflows/p1-admin-context-verification.yml`, `tsconfig.p1-typecheck.json`, `e2e/public-storefront-smoke.spec.ts`.
- المالك/المصدر: P1 review لـP3 #703؛ الرأس السابق `37899fdb1bc8d719ab3016e03d9b92ee0dfed408`؛ الرأس الحالي `1013a2e6d560fb9f8de30bd9a4f841618e2ebdd1`.
- نطاق/نتيجة المراجعة السابقة: التحقق من إدراج P3 tests في workflow/strict typecheck واختبار keyboard navigation دون إزالة ضوابط. تعليق المراجعة [7296885389](https://github.com/Report-Engainall/Nasr1/pull/703#issuecomment-7296885389).
- الحالة: **STALE / CI IN_PROGRESS** لأن رأس P3 تغيّر؛ الحالي P1 [46554758448] IN_PROGRESS، P2 [46554758424] QUEUED، وPG17 [46554758428] يخص Customer Shopping Lists فقط. الإجراء التالي: لا تنقل المراجعة السابقة إلى الرأس الجديد؛ أعد فحص الملفات المتغيرة فقط بعد اكتمال CI ثم اترك P3 يصلح نطاقه.

- المجال: مراجعة قبول إصلاح Fixture مخزون FEFO المملوك لـP2.
- الملف: `scripts/test-inventory-batch-fefo.mjs` blob `8b2893cd8d56e658251cc1c3538257b6dd118fbb` على #701 head `b888d2af8bc861eb2909142d865ba42886daab6b`.
- النتيجة: **VALID لهذا الرأس فقط**؛ P1 [46548630852] وPG17 [46548630804] وP2 [46548630911] كلها SUCCESS. الاختبار يغطي تصفير المخزون الحر عبر المستودعات المصرح بها ومطابقة المجاميع والحركات. لا تنقل PASS إلى رأس مزامن؛ الفرع الآن 17 commits behind `main` وDraft.
- القرارات: لا تعديل لأي Migration/RPC مملوك لـP2؛ احتفظ باختبار FEFO وترتيب FEFO قبل gross-margin. التعليقات [7296887473](https://github.com/Report-Engainall/Nasr1/pull/701#issuecomment-7296887473) و[7297048283](https://github.com/Report-Engainall/Nasr1/pull/701#issuecomment-7297048283). الإجراء التالي: يزامن P2 الفرع بعد إخلاء اعتمادات P2 ثم يعيد الاختبارات exact-head.

- المجال: موصل ERP، سلامة الطوابع الزمنية، staging/checkpoint، وأمان أدوار قاعدة البيانات.
- الملفات والبصمات الثابتة التي تمت مراجعتها: `supabase/functions/_shared/erp-connectors/readonly-sync.ts` blob `86ab464c2d2c291f7cd0ec43ed5e6f42e1f03b36`; `src/lib/erp-connectors/readonly-sync.test.ts` blob `778794a88190361a3d17eb859e9fad7d3a9fa878`. مراجعة timestamp [6123677869] **APPROVED** لهذا النطاق فقط؛ Gregorian/leap-year/time/offset/precision guards واختباراتها ما زالت صالحة طالما البصمتان ثابتتان.
- المالك/المصدر: P4 #686، head الحالي `0fd8e38f55a84cd4f81dca720497c7d45403e1ed`; Draft، mergeable=true، 6 commits behind main. migration preview and persistence are P4-owned; P1 لا يغيرهما.
- سجل الأسباب الجذرية: (1) duplicate `statementScope` في acceptance script عولج باسم `financeStatementScope`; (2) `page.disposition_reason` projection omission عولج بإضافة `preview_row.disposition_reason`; (3) `42501` direct-table fixture read عولج بـRESET/restore للدور دون منح مباشر لـservice_role; (4) `22023` envelope guard لم يثبت سببه بعد، وأضيف في head الحالي wrapper `testLabel` لتحديد fixture الفاشل دون تخفيف guard.
- النطاق والنتيجة الحالية: بوابات #686 الدقيقة على `0fd8e38` هي P4 PG17 [46557273374], storefront PG17 [46557273481], P1 [46557273358], P2 [46557273323] وكلها QUEUED/PENDING. لا يوجد PASS لقبول مخزن ERP على الرأس الحالي. P1 لا يغير migrations أو RPC أو سكربت الاختبار المملوك لـP4.
- الحالة: **IN_PROGRESS / NEEDS_DIAGNOSTIC**. الإجراء التالي: تنفيذ exact-head PG17، قراءة `testLabel` + validity flags من أول فشل، إصلاح fixture أو العقدة الصحيحة، ثم إعادة PostgreSQL 17 على SHA جديد. بعد ذلك مزامنة #686 مع main، إعادة كل بوابات القبول، ثم قرار الدمج.
- المجال: مركز الاستيراد الموحد P5، XLSX/XML integrity، multi-sheet resumability، وحماية تطبيق الأصناف.
- الملفات الحالية: `src/components/UnifiedImportEngine.tsx`, `src/lib/import-workbook-queue.ts` blob `a8929567ebc0293287b774e3fe4bdb6c205b3f8d`, `src/lib/onyx-snapshot-acceptance.ts` blob `758320e6e9c30fac57207e01f26c3f1080f413fc`, `src/lib/unified-import.ts`, `src/lib/unified-import-xlsx-stream.test.ts` blob `2cc791936456a31aeb564704b8d74af40a6bc382` على PR head الحالي `7799255054109ba25539507c3c307ec90c738393`.
- نطاق المراجعة: sessionStorage يحفظ metadata فقط ويرتبط بالمستخدم/الملف الوظيفي وSHA-256؛ تغيير الملف يبطل القرارات، والورقة processed/skipped لا يعاد تطبيقها. غموض duplicate على مستوى الملف متعدد الأوراق يعطل replace/merge/resume. محلل XLSX يرفض ZIP duplicate paths، XML relationship alias/external/missing/malformed relations، CRC/local-central header mismatch، formulas في headers، ويطبق حدودًا على XML/shared strings. الاختبارات تغطي duplicate ZIP path والعلاقات الخارجية/المفقودة/المتشاركة، Arabic/leading-zero shared strings، حدود 16MiB/250,000 value/4,000,000 chars.
- قرار الأمان: `PRODUCT_SNAPSHOT_APPLICATION_ENABLED=false`؛ يتم الفحص في UI ثم قبل `applyAdminImportSnapshot`. يبقى تطبيق الأصناف fail-closed. ملف Onyx الأصلي 436 صفًا غير متاح كملف binary ولم يثبت تشغيل authenticated apply؛ لا تكتب منتجات ولا تفعل التطبيق.
- التحقق: PR #710 الحالي Ready/open، 95 ahead/0 behind من `main` وmergeable=true. PR head `7799255054109...`، code head `a72c3f483705544feb4587419c052a39f1f5aa65`. P1 [46557933258] وP2 [46557933212] QUEUED؛ لا exact-head PASS بعد. P1 source review مكتمل للنطاق لكن GitHub رفض تسجيل APPROVE لكون حساب P1 هو PR author؛ لم تسجل موافقة صورية.
- الحالة: **VALID SOURCE REVIEW / CI QUEUED / NOT MERGE-READY**. الإجراء التالي: انتظر نجاح P1/P2 على PR head الحالي، أعد فحص mergeable/base/head، ثم قرار دمج P1؛ يظل product apply disabled حتى وجود upsert خادمي tenant-scoped/idempotent/audited يحفظ الأسعار المجهولة.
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
