# P2 Checkpoint — Customer My Devices Safe Export

- **Base main SHA:** `b192ef9772604ea61aa1f48e877ae50c13855702`
- **Branch:** `p2/customer-my-devices-safe-export-20261209`
- **Scope:** customer-facing device registry CSV export only. Existing RLS queries remain unchanged; no customer/org identifiers are sent to Supabase; no mutations or production writes.
- **UI:** `src/components/CustomerMyDevicesPage.tsx` adds a visible `تصدير الأجهزة المعروضة CSV` action beside the loaded/search/filter scope.
- **Scope disclosure:** exports only `filteredAssets` from the currently loaded RLS-scoped dataset. If additional pages exist, the UI explicitly tells the customer to load more before expecting a broader export.
- **Data projection:** device/product/item code, public order/invoice numbers, serial/model/status, purchase date, warranty and coverage references/dates. The projection type accepts no internal asset/order/invoice/customer/organization IDs; missing joins produce honest “reference unavailable” text at the UI mapping boundary.
- **CSV safety:** UTF-8 BOM, CRLF, quote escaping, formula-prefix neutralization including leading whitespace/BOM/zero-width/tab/CR. Maximum export size 5,000 records.
- **Tests:** `src/lib/customer-my-devices-export.test.ts` covers public references vs internal IDs, formula injection, empty result and size/validation guards. `src/components/CustomerMyDevicesPage.test.tsx` changes search to one serial, clicks the real export button, reads the generated Blob and verifies the other device and every internal UUID are absent.
- **Current exact-head CI:** the existing base-branch `.github/workflows/p1-admin-context-verification.yml` path filter includes `src/components/CustomerMyDevicesPage.tsx` and `src/lib/customer-my-devices-export.ts`; therefore the P1 `Vitest and strict TypeScript` job is triggered for this PR and covers the new component and helper tests. That job is running on head `2844e8136cf5e89e41445cc72e6ef65313958159`.
- **Future P2 CI integration:** the PR also adds a focused Vitest command to `.github/workflows/p2-playwright-critical-paths.yml`; GitHub evaluates the base-branch workflow definition for the current PR event, so that newly added step is not present in this PR's already-running P2 job. It becomes active after the workflow change is merged; it is not claimed as current-head test evidence.
- **Status:** implementation and focused tests added; exact-head P1 Vitest/typecheck and P2 browser jobs pending. No PASS claimed until those gates complete.
