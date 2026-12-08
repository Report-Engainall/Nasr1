# P2 Checkpoint — Customer External Statement Per-Currency CSV

- **Base main SHA:** `4725a09fadb6ff6ae49be86292c954b2e8197b44`
- **Branch:** `p2/customer-external-statement-csv-20261209`
- **Scope:** client-safe export projection and automated tests only. No migrations, direct database calls, financial mutations, production writes, or live ERP requests.
- **Helper:** `src/lib/customer-external-statement-export.ts` — `buildCustomerExternalStatementCurrencyCsv(statement, currencyCode)`.
- **Data boundary:** accepts one exact ISO currency code and exports only its matching server-validated currency snapshot. Includes source provider, overall and per-currency snapshot timestamps, currency totals (debit/credit/closing balance), entry count, reference/date/due date/type/document/description/debit/credit/running balance. It does not export internal IDs or another currency.
- **Partial details:** when `details_partial=true`, the CSV states that only the latest 500 movements are included while totals and closing balance cover the full currency scope; it never labels partial details as a full ledger.
- **CSV safety:** UTF-8 BOM, CRLF, quote escaping, spreadsheet formula prefix neutralization for whitespace/BOM/zero-width/tab/CR and common formula prefixes.
- **Tests:** `src/lib/customer-external-statement-export.test.ts` covers currency isolation, source snapshot and totals, partial 500-row disclosure, injection protection, unknown/malformed currency rejection, and truthful empty currency output.
- **Status:** helper + tests added; exact-head CI pending. No UI wiring is included because the statement screen is P1-owned. P1 next step after review: add a per-currency CSV action to `src/components/CustomerExternalAccountStatement.tsx`, call this helper, label the button with the currency, preserve the existing 500-row partial disclosure, and test that each currency button downloads only its own currency file.
