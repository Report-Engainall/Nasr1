# P4 — ERP read-only Edge Sync configuration

**Implementation branch:** \`p4/erp-read-only-incremental-core-20261127\`  
**Endpoint:** \`POST /functions/v1/erp-read-sync\`  
**Runtime:** Supabase Edge Functions / PostgreSQL 17  
**Default state:** disabled until the provider-specific license, documented endpoint, sandbox, tenant binding, scopes and server secrets are explicitly configured.

## Security boundary

- Supabase JWT verification is enabled for this function. The handler independently verifies the bearer token with Supabase Auth.
- The tenant is resolved from the active \`profiles\` row belonging to the verified Auth user. A request-supplied \`organization_id\` or any unknown property is rejected.
- Only \`admin\` and \`manager\` membership roles may trigger a sync. The organization is bound to the provider configuration using the server-only \`*_ORGANIZATION_ID\` setting.
- Company, branch, warehouse and currency selections must match the provider's server-owned \`*_ALLOWED_SCOPES_JSON\` allowlist.
- Provider URL, allowed hosts, access token and read contract are loaded from Edge Function secrets/environment only. The browser never receives credentials or a provider cursor.
- Cursor checkpoints are AES-256-GCM encrypted before database persistence. The encryption key is a separate server-only 32-byte hex secret.
- Checkpoint writes, canonical staging records, page receipts and watermark advancement occur in one PostgreSQL transaction. Page replay is checked before optimistic-version validation.
- The connector is read-only. It stages approved catalog/customer/warehouse/quantity/unit/price projections plus customer invoices/credit notes, payment receipts and statement entries. Financial projections require an explicitly mapped provider contract and are kept in isolated staging; they do not post inventory, invoices, receipts or ledger entries.
- External API access remains disabled unless the exact provider license, endpoint and sandbox flags are all explicitly true. A missing flag is not treated as proof of availability.

## Edge Function settings

Set these values in the Supabase Edge Function environment for the target project. Do not commit secrets to Git.

Shared:
- \`SUPABASE_URL\`
- \`SUPABASE_ANON_KEY\` or \`SUPABASE_PUBLISHABLE_KEY\`
- \`SUPABASE_SERVICE_ROLE_KEY\`
- \`ERP_CURSOR_ENCRYPTION_KEY\` — 64 hex characters (32 random bytes)
- \`ERP_SYNC_ALLOWED_ORIGINS\` — comma-separated exact HTTPS origins allowed to call the function from a browser

For each provider use the matching prefix: \`ONYX_PRO\` or \`AL_MUTAKAMEL\`.

Required provider settings:
- \`<PREFIX>_ORGANIZATION_ID\` — exact organization UUID this provider credential belongs to.
- \`<PREFIX>_API_BASE_URL\` — vendor-confirmed HTTPS API root.
- \`<PREFIX>_API_ALLOWED_HOSTS\` — comma-separated exact allowed API hostnames; no wildcards.
- \`<PREFIX>_API_TOKEN\` — provider credential held only by the Edge Function.
- \`<PREFIX>_API_TOKEN_HEADER\` — optional; defaults to \`Authorization\`.
- \`<PREFIX>_API_TOKEN_PREFIX\` — optional; defaults to \`Bearer \`.
- \`<PREFIX>_READ_CONTRACTS_JSON\` — object keyed by supported object type. Each value must include the exact provider, object type, vendor-confirmed API version, official documentation URL, relative path, item/id/timestamp paths and allowlisted canonical field paths required by \`ErpReadContract\`.
- \`<PREFIX>_ALLOWED_SCOPES_JSON\` — server-owned list of company/branch/warehouse/currency scopes.
- \`<PREFIX>_LICENSE_CONFIRMED=true\` — only after the installed edition and license are verified.
- \`<PREFIX>_ENDPOINT_CONFIRMED=true\` — only after the exact vendor endpoint/API contract is verified.
- \`<PREFIX>_SANDBOX_AVAILABLE=true\` — only when an authorized sandbox/test company is actually accessible.

Example scope configuration (replace every example identifier with verified values):
\`\`\`json
[
  {
    "company_external_id": "COMPANY-01",
    "branch_external_ids": ["BRANCH-01"],
    "warehouse_external_ids": ["WAREHOUSE-01"],
    "currency_codes": ["YER", "USD"]
  }
]
\`\`\`

Example read contract shape (not a vendor API specification; do not enable it until every path and version is confirmed against the installed ERP):
\`\`\`json
{
  "products": {
    "provider": "onyx_pro",
    "apiVersion": "VENDOR-CONFIRMED-VERSION",
    "officialDocumentationUrl": "https://vendor.example.invalid/official-api-reference",
    "objectType": "products",
    "path": "items",
    "itemsPath": ["data", "items"],
    "nextCursorPath": ["meta", "next_cursor"],
    "cursorParameter": "cursor",
    "modifiedSinceParameter": "modified_since",
    "pageSizeParameter": "limit",
    "pageSize": 100,
    "externalIdPath": ["id"],
    "sourceUpdatedAtPath": ["updated_at"],
    "fieldPaths": {
      "item_code": ["code"],
      "name": ["name"],
      "barcode": ["barcode"],
      "is_active": ["active"]
    },
    "requestIdHeader": "x-request-id"
  }
}
\`\`\`

The example URL and field paths are placeholders, not proof that Onyx Pro or Al-Mutakamel exposes these endpoints.

## Supported finance staging projections

- `customer_financial_documents`: customer external account ID, document number/type/status, issue/due dates, currency, total/paid/outstanding amounts and optional reference.
- `customer_payment_receipts`: customer external account ID, receipt number/date, currency, amount, payment status/method and optional applied document reference.
- `customer_statement_entries`: customer external account ID, entry reference/date/type, currency, one debit or one credit amount, and optional due date/source document/description.

Financial amounts must be canonical decimal strings (up to four fractional digits); dates are strict `YYYY-MM-DD`; each row identifies one customer account and one currency. These rows remain staged and inaccessible to the customer self-service reader until a separate server-side account binding, reconciliation and currency-safe statement adapter accepts them. No source balances are merged across currencies or between APP_ONLY, ONYX and MUTAKAMEL.

## Request contract

The authenticated manager/admin sends only the selection and bounded execution limits:

\`\`\`json
{
  "provider": "onyx_pro",
  "object_type": "products",
  "company_external_id": "COMPANY-01",
  "branch_external_id": "BRANCH-01",
  "warehouse_external_id": null,
  "currency_code": "YER",
  "max_pages": 2,
  "max_records": 500
}
\`\`\`

Limits are capped at 5 pages and 1,000 records per invocation. The response contains status, page/record counts, safe change counters, checkpoint watermarks and up to 20 staged preview rows from the exact same tenant/company/branch/warehouse/currency/object scope. Each row includes the last persisted per-record disposition (`created`, `updated`, `unchanged`, `rejected`, or `conflicted`); the append-only outcome ledger is written in the same transaction as the page receipt and checkpoint. Rejected/conflicted preview rows preserve the sanitized source projection that caused that disposition so an operator can inspect the exact incoming attempt. The preview RPC re-validates the stored checkpoint binding, is callable only by service_role, limits page size to 50 and offset to 5,000, and returns only the object-specific canonical safe-field allowlist. It omits idempotency keys, cursor ciphertext, credentials and raw provider payloads. A preview read failure is reported separately and does not reverse or re-run a page already committed by the sync.

## Local acceptance

The P2 Critical Paths workflow runs \`scripts/test-erp-sync-checkpoint-store.mjs\` after starting the isolated local Supabase/PostgreSQL 17 stack. The P1 strict TypeScript configuration includes the Edge handler, adapter and tests.

The migration and function are not deployed to a hosted project by this work. CI must report a completed PostgreSQL 17 result against the exact PR head before the acceptance status can be changed to PASS.

## Operational hand-off to P1

The existing Integration/Onyx workspace can invoke \`erp-read-sync\` with the request contract above. It should display \`complete\` versus \`continuation_required\`, counts, timestamps and a safe configuration error code. It must never display a cursor or imply a live connection while provider settings are absent.


## P4 follow-up — replay-safe per-run read budgets (2026-12-01)

- Implementation commit: `a59e25b649868ee20436422c77fa6fa764a8066d`.
- `runIncrementalReadOnlySync` counts successfully fetched provider pages independently from newly committed pages. A replay/idempotency hit cannot bypass `maxPages` by advancing a durable checkpoint without a new commit.
- `recordsRead` counts provider rows returned by every fetched page, including duplicate replay pages, so `maxRecords` remains a bound on actual read work and not only writes.
- Added two deterministic Vitest regressions: duplicate pages advancing the checkpoint still consume the page budget; duplicate page rows still consume the record budget.
- Exact-head verification after this commit: P1 Admin Context and P2 Playwright Critical Paths were queued at last observation. No PASS is claimed. The parent SHA `632075c` run passed the P4 strict TypeScript step, then its P2 local-stack job failed before PostgreSQL 17 migration application at unrelated migration `20261120121500_decision_memory_projection_narrow_failures.sql` (SQLSTATE 42601); downstream database steps were skipped. This is not P4 database acceptance evidence.
- Branch remains a Draft PR and is still behind current `main`; P1 must synchronize it, resolve shared-path ownership, and run required exact-head checks.
- Remaining hard gates: P2-owned durable-store PostgreSQL 17 acceptance; P1-owned Integration Hub action binding; verified installed ERP edition/licence/official API contract/credentials/sandbox. Vendor transport stays disabled until those facts are confirmed.
- No production database, deployment, live ERP request, inventory/financial write or secret change was performed.


## P4 follow-up — reject colliding pagination query parameters (2026-12-01)

- Implementation commit: `414de9c46b04ac10a71684a285ea1f7edffc893e`.
- Contract validation now rejects duplicate query parameter names across `cursorParameter`, `modifiedSinceParameter` and `pageSizeParameter`. Previously, `URLSearchParams.set()` could overwrite a cursor or modified-since filter with a page-size value, causing pagination to replay the first page or silently omit a delta filter.
- Optional parameter names are validated when present, including empty strings; an explicitly supplied blank parameter is no longer treated as absent.
- Added four regression assertions for cursor/page-size collision, modified-since/page-size collision, blank cursor name and blank page-size name. Validation fails in connector construction before any HTTP request.
- Exact-head CI is pending for this implementation. No local checkout/test runtime was available in this session; authored assertions are not claimed as executed.
- Existing per-run replay budget fix remains in the same PR: fetched provider pages and rows count against the run budgets even when the store reports duplicate replay; committed-page count remains distinct.
- PR remains Draft and requires one-time P1 synchronization with current `main`; P2's PostgreSQL 17 persistence acceptance and P1's Integration Hub action remain outstanding. Provider transport remains disabled until installed edition/licence, official API contract, scope, credentials and sandbox are verified.
- No production DB, external ERP request, Edge deployment, inventory/finance write or secret update was performed.


## P4 follow-up — validate provider field paths before network access (2026-12-01)

- Implementation commit: `46f0374c299bf39879876bb09a4fc99195cf8512`.
- Added one shared strict object-path validator: every path must be an array of 1–12 nonempty string segments, each at most 100 characters, without leading/trailing whitespace or ASCII control characters.
- Apply the validator to the items path, external ID path, source timestamp path, every mapped canonical field and next-cursor path. The field mapping container itself must be a plain JSON object. Malformed server configuration now fails during connector construction rather than after contacting the ERP endpoint.
- Added a regression test covering invalid items path, non-string identity segment, control characters in a mapped field and whitespace in the next-cursor path; it verifies the injected fetcher is never invoked.
- This supplements the previous P4 correction that rejects collisions between cursor, modified-since and page-size query parameter names, and the prior fix that counts duplicate replay pages/rows against per-run read budgets.
- Local Vitest execution remains unavailable because the container cannot resolve GitHub; no test result is claimed. Exact-head CI status must be checked on the final synchronized PR head.
- The PR remains Draft and behind current `main`. P2 still owns the PostgreSQL 17 durable-store migration/RPC acceptance; P1 owns synchronization and Integration Hub UI mounting. Installed ERP edition, license, API contract and sandbox remain unverified; transport stays disabled.
- No production database, external ERP request, deployment, inventory/finance write or secret change was performed.


## P4 follow-up — exact financial staging reconciliation (2026-12-01)

- Implementation commit: `6dc4180c518bf363632674fc91cf138b64bd0bb1`.
- Customer financial document staging now parses canonical money into exact 1/10,000 currency atoms using `BigInt`; it rejects paid or outstanding amounts greater than total and rejects rows where supplied `paid_amount + outstanding_amount` differs from `total_amount`. No floating-point arithmetic is used for this invariant.
- Rejects a due date earlier than the issue date when both dates are supplied.
- Statement-entry projection now requires exactly one positive side: debit XOR credit. Rows with both sides positive and rows with both sides zero are rejected before persistence.
- Added three financial regression tests covering inconsistent totals (including either component exceeding total), reversed issue/due chronology and zero/dual-sided statement lines. Existing balanced customer invoice and single-sided statement cases remain in the suite.
- These protections apply only to read-only staging. No invoice, payment, receipt, customer balance or ledger posting is created by the connector.
- Exact-head Vitest/TypeScript/PG17 acceptance remains unproven; no local test runtime was available because the container could not resolve GitHub. No PASS is claimed.
- P2 still owns PostgreSQL 17 durable-store migration/RPC acceptance; P1 owns PR synchronization and Integration Hub controls. Vendor contract/licence/sandbox are still unknown, so live ERP transport remains disabled.
- No production database write, external ERP call, deployment, financial posting, inventory mutation or secret modification was made.
