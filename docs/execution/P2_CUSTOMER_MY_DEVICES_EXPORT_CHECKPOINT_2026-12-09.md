# P2 Checkpoint — Customer My Devices Safe Export

- **Base main SHA:** `b192ef9772604ea61aa1f48e877ae50c13855702`
- **Branch:** `p2/customer-my-devices-safe-export-20261209`
- **Scope:** customer-facing device registry CSV export only. Existing RLS queries remain unchanged; no customer/org identifiers are sent to Supabase; no mutations or production writes.
- **UI:** `src/components/CustomerMyDevicesPage.tsx` adds a visible `تصدير الأجهزة المعروضة CSV` action beside the loaded/search/filter scope.
- **Scope disclosure:** exports only `filteredAssets` from the currently loaded RLS-scoped dataset. If additional pages exist, the UI explicitly tells the customer to load more before expecting a broader export.
- **Data projection:** device/product/item code, public order/invoice numbers, serial/model/status, purchase date, warranty and coverage references/dates. The projection type accepts no internal asset/order/invoice/customer/organization IDs; missing joins produce honest “reference unavailable” text at the UI mapping boundary.
- **CSV safety:** UTF-8 BOM, CRLF, quote escaping, formula-prefix neutralization including leading whitespace/BOM/zero-width/tab/CR. Maximum export size 5,000 records.
- **Tests:** `src/lib/customer-my-devices-export.test.ts` covers public references vs internal IDs, formula injection, empty result and size/validation guards. `src/components/CustomerMyDevicesPage.test.tsx` changes search to one serial, clicks the real export button, reads the generated Blob and verifies the other device and every internal UUID are absent.
- **CI:** `.github/workflows/p2-playwright-critical-paths.yml` now runs `bunx vitest run src/lib/customer-my-devices-export.test.ts src/components/CustomerMyDevicesPage.test.tsx` in the public UI smoke job before its browser build. This makes the component-download Blob assertions part of the exact PR-head CI rather than an unexecuted local-only test.
- **Status:** implementation, focused tests and exact-head CI step added; CI pending. No PASS claimed until those gates complete.
