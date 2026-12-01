# P2 Checkpoint — Onyx Reconciliation / FEFO Batch Ledger Restoration
Date: 2026-11-26
Repository: `Report-Engainall/Nasr1`
Role: P2 — database, inventory, transaction integrity and finance
Base `main`: `d2150d3d1595ccfaf3c16cca9faaff406d006c8b`
Branch: `p2/onyx-fefo-batch-manifest-rollback-20261126`
PR: pending creation; PR head and exact-head Actions logs are authoritative.

## Problem
The existing Onyx apply/rollback RPCs modify `inventory_balances.quantity_on_hand`. The production FEFO trigger in `20261117190000_inventory_batch_allocation_fefo.sql` then changes `inventory_batches`: positive deltas create an unattributed lot and negative deltas consume existing lots in expiry order. Reversing only the aggregate balance does not necessarily restore the original lot IDs, quantities, expiry dates or source lineage.

## Change
- Add immutable per-item `baseline_batch_manifest` at Onyx preview and `applied_batch_manifest` after the FEFO balance trigger completes.
- Wrap the existing apply and rollback RPCs without changing their business contract. Hidden unwrapped RPCs have execute revoked from client roles.
- Before apply, compare the live complete lot manifest to the preview manifest; a changed lot state fails with SQLSTATE `40001`.
- Before compensating rollback, compare live lot state to the exact applied manifest; later/altered lots fail closed.
- On valid rollback, allow the original aggregate update/FEFO trigger to complete, then restore the exact baseline lot quantities by original batch ID and zero only Onyx-created lot quantities while retaining rows for lineage. Recheck aggregate/subledger parity.
- Legacy preview/applied commands with no captured manifests fail closed and require a fresh preview/manual review rather than an unsafe aggregate-only rollback.

## Acceptance
New local-only PostgreSQL 17 script `scripts/test-onyx-inventory-reconciliation-batch-manifest.mjs` clones an existing local test product, creates two dated FEFO lots, and exercises both positive and negative Onyx delta → apply → idempotent replay → compensating rollback → idempotent replay. It compares all non-zero lot IDs, quantities, reservations, expiry dates, receipt-source metadata and the aggregate baseline.
The script is wired immediately after the existing FEFO receipt/reservation/sale/cancellation acceptance in `.github/workflows/p2-playwright-critical-paths.yml`.

## Safety
- P2 test runs only against the disposable local Supabase/PostgreSQL 17 URL enforced by `validateCashExpenseEndpoints`.
- No hosted Supabase/production writes, deployment, live Onyx call, paid provider, secrets, Vercel, Bolt or Lovable.
- Current PR head has not yet passed Actions; no PASS is claimed until exact-head PostgreSQL 17/P2/P1 runs complete.
- No global state/matrix is modified. P1 retains merge authority.

## 2026-12-01 — Isolate the destination aggregate-shortage FEFO acceptance fixture

- Current main observed at checkpoint: `1955180fd4b48c528a01a03f16474a96440af2b1`. PR #701 head: `cb1faf41917f9f9fe886f8762682b96e64e25736`; base is still `7180720dd7b296919cd0873bd6b211c735cbd445`. P1 owns normal base synchronization and merge.
- Exact P2 job `142278324669`, run `46540706044`, checked out `91ebede14995d2ae2c6b2f42f7af54257efa1b8d`. It reached the FEFO aggregate-shortage assertion and reported the precise earlier failure: SQLSTATE `55000`, message `batch ledger differs from previous aggregate stock balance`, instead of the intended `40001`.
- Root cause confirmed in the fixture and production call order: the negative fixture froze all other in-scope candidate lots by reducing their batch `quantity_on_hand` to `quantity_reserved`, but deliberately left the expired source warehouse aggregate `quantity_on_hand` unreconciled. Reallocation correctly released the expired source reservation before entering the replacement-lot loop; the source warehouse's balance trigger therefore detected source batch/aggregate physical-ledger drift and raised `55000` before the destination aggregate-availability guard could execute. The test was unintentionally exercising two distinct negative conditions at once.
- Commit `cb1faf41917f9f9fe886f8762682b96e64e25736` updates only `scripts/test-inventory-batch-fefo.mjs` (blob `13f1405ec1a748fc1b2352a67c59aa41d634a777`). During the local fixture mutation, after freezing alternative lots, it reconciles the **source warehouse physical aggregate** to the sum of its remaining batch on-hand quantities and asserts both physical and reserved source parity. The destination warehouse alone remains intentionally inconsistent: aggregate available is zero while its sole eligible replacement batch has one free unit. The existing trigger is restored before calling the production RPC. The acceptance continues to require SQLSTATE `40001` and the aggregate-availability message; no error-code expectation was weakened.
- The production preflight change from commit `f89fa83e61b8cfbc93d3e523d63470b317d02d06` remains in place: destination aggregate availability and physical batch/aggregate parity are checked before the replacement batch reservation mutation. No other operational code was changed in this slice.
- On earlier exact head `f89fa83...`, independent PostgreSQL 17 acceptance for Authorization V2, customer product reviews/questions, receivables, finance commitments and journal posting passed; the P2 critical-path job still failed only at the FEFO fixture. These results do not transfer to `cb1faf...`.
- Exact-head P2 run `46541442036`, P1 run `46541442059`, and standalone product-feedback PostgreSQL 17 run `46541442051` have been created for `cb1faf...`; at checkpoint time P2/P1 are QUEUED and standalone PostgreSQL 17 is IN_PROGRESS. No PASS is claimed for this head yet.
- Safety: all fixture changes execute only on the disposable local Supabase/PostgreSQL 17 CI stack; no hosted Supabase/production database writes, inventory changes, order changes, or live integrations occurred.
- Next action: inspect the exact-head P2 FEFO result on `cb1faf...`; if it passes, retain subsequent COGS/Onyx acceptance results from that same SHA. Do not re-run already-passing unchanged suites. P1 owns base synchronization, PR acceptance coordination and merge.

## 2026-12-01 — Ensure source-balance snapshot carries the key used by the isolated fixture

- Follow-up review caught that the source balance fixture query selected only on-hand/reserved values while the new reconciliation update referenced `sourceBalanceBefore.id`.
- Commit `11c699de2a862fc0c2fa9cf42f94e987e41488d1` changes only that fixture SELECT to include `id::text id`; blob `6b804955b6bec0b5494f9cccbc89c8552d822f8b`. This prevents an undefined UUID parameter and does not alter operational SQL or any stock invariant.
- Exact PR head after this correction was `11c699...`; this checkpoint commit itself will advance the head. Current main observed is `1955180fd4b48c528a01a03f16474a96440af2b1`; PR base remains `7180720dd7b296919cd0873bd6b211c735cbd445`.
- The code-level FEFO test has not yet completed on `11c699...`; queued/in-progress runs on `cb1faf...` and `34b09c...` are on earlier heads and cannot accept this correction. The checkpoint-only follow-up does not change test code, but exact-head P2 acceptance remains pending.


## 2026-12-01 — Separate destination aggregate rejection from the successful FEFO replay fixture

- Current observed `main`: `1955180fd4b48c528a01a03f16474a96440af2b1`. PR #701 branch `p2/expired-order-fefo-reallocation-20261128`; code/test SHA before this checkpoint refresh: `28dcacd3531804598e76e38702a32e13f45f0063`; test blob `8f3ca39726c9dd2b9b90bd4f7058ed9aaf579559`; production migration blob remains `453b4d7dab4a87729f6c31c293ce318473e5116e`. PR base remains stale at `7180720dd7b296919cd0873bd6b211c735cbd445`; P1 owns normal synchronization with current main and final merge.
- The negative fixture now snapshots the source and destination aggregate rows and every eligible fallback lot. It temporarily reduces only free in-scope lots under the test-only `withReservationLedgerDriftFixture` helper, then reconciles the **source warehouse** on-hand aggregate to its remaining batch sum. Source physical and reserved parity are asserted before the RPC. Only the destination aggregate is deliberately held at zero available while its sole eligible replacement batch retains exactly one physical free unit.
- The negative RPC assertion is therefore `40001` with the existing `aggregate available balance` guard message. It keeps the movement-count and source/target reservation rollback checks; it does not disable the production trigger while the RPC executes or weaken any stock constraint.
- All exact fallback batch and aggregate snapshots are restored together with the trigger disabled only during test-fixture restoration; the test rechecks each affected warehouse's batch/aggregate on-hand and reserved parity. It then re-isolates positive candidates while **preserving aggregate-to-batch parity**, asserts the intended receipt-rooted replacement is the only in-scope FEFO candidate, and commits the real reservation. Unrelated on-hand snapshots are restored after success while preserving the actual destination reservation increment and movement timestamps. Final parity is checked before idempotent replay and destination-scope revocation denial.
- The production preflight from `f89fa83e61b8cfbc93d3e523d63470b317d02d06` remains unchanged: destination aggregate availability and physical batch/aggregate parity are checked before the replacement lot reservation is mutated. No inventory RPC, trigger or authorization policy was weakened in this test-harness slice.
- Exact-head runs for SHA `28dcacd...` before this checkpoint refresh: P2 `46541973942`, P1 `46541974233`, and separate Storefront PostgreSQL 17 `46541973900` were queued at last fetch. Those run results do not transfer to the checkpoint-refreshed SHA. No PASS is claimed; P1/P2/PG17 exact-head workflows must complete on the new SHA.
- No production database writes, hosted Supabase access, deployment, live Onyx integration, or paid service was used. Next action: inspect the current-head P2 FEFO result; fix only a reproduced assertion or invariant failure, then coordinate normal main synchronization with P1. P2 does not merge.

## 2026-12-01 — Use the canonical tenant ownership path for inventory balance fixtures

- Review of the canonical schema migration `20261006063522_d656e1d4-1ca3-4cd7-8542-504968bc356c.sql` confirmed `public.inventory_balances` has no `organization_id` column; tenant ownership is derived through its product and warehouse foreign keys. The earlier fixture update/query had incorrectly referenced `ib.organization_id`.
- Commit `98523162326540f81ef45b77aab4dab4230ac0c0` changes only `scripts/test-inventory-batch-fefo.mjs` (blob `3ce421336d78c8f1da3f18b4d8a7ea8ace79dfee`): source aggregate reconciliation and its post-update parity probe now scope the batch subqueries with `b.organization_id=$2::uuid`, joining by product/warehouse IDs. The test verifies there are no remaining `ib.organization_id` references in the script.
- The earlier same-branch commit `2b572e1545dcd930eb83da7c8c85b5c5aa432f3e` strengthens the negative path to require `40001` plus the destination aggregate-availability message, then performs a positive FEFO reallocation, verifies the intended receipt batch, idempotent replay and exact batch/aggregate parity after restoring unrelated fixture stock.
- PR #701 head at code update: `98523162326540f81ef45b77aab4dab4230ac0c0`; base is still `7180720dd7b296919cd0873bd6b211c735cbd445`. Current main observed: `1955180fd4b48c528a01a03f16474a96440af2b1`.
- No P2 acceptance on `9852316...` has been observed yet. Runs for `26cd772...`/earlier heads cannot accept this change; exact-head P2 and P1 results remain pending.
