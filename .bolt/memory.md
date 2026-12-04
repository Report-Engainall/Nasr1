# Project memory

## Product intent & audience

- Full business/e-commerce platform (Vite + React) serving store customers plus back-office staff.
- Modules: storefront, admin dashboard, finance/accounting, inventory, business intelligence, customer service, granular role permissions (6 roles).
- ~3 months of accumulated work; sizable test suite (~2300 tests / 262 files) as safety net.
- Phased delivery: Phase 2 (full service/table/UI wiring to production DB) declared complete; Phase 3 = comprehensive acceptance tests, role journey tests via Chromium, hosted-tenant acceptance, then lifting the NO-GO for launch.

## Brand personality & voice

- Communication is in Arabic (Yemeni-influenced colloquial); replies should match the user's Arabic tone.
- User values honesty about completeness — report status truthfully, never overclaim or fabricate data/integrations (e.g. won't invent product images or credentials).

## Visual design & UX direction

- Registration flow: phone-based signup → account pending admin approval → first admin account self-activates as manager.
- Admin panel and storefront coexist; role-based access governs visible modules.
- Data-loading failure states surface friendly Arabic error banners; name/item-code search offered as temporary fallback when backend is unavailable.

## Decisions, constraints & rationale

- Canonical backend: Supabase project `tfdwtuwkdddnzgyhcoyy` ("Nasr1", PostgreSQL 17.12); the app enforces that `VITE_SUPABASE_URL` targets exactly this project and sends no DB requests otherwise.
- `.env` recreated with project URL + publishable key only (`sb_publishable_…`); the `sb_secret_` service key must never be written to app files or Git — server-side secrets file only, if Edge Functions ever need it. Env files confirmed in `.gitignore`.
- Production data is real and read-only by default: 10 products, 6 categories, 5 customers, 3 suppliers, 5 orders, 2 inventory records; 60 tables all with RLS enabled (tenant isolation, staff/finance/customer role separation), 99 RPC functions (mostly SECURITY DEFINER) that the UI already targets (place_order, submit_customer_order, get_storefront_product_prices, etc.). No new migrations were needed.
- Schema/identity verified two ways: Bolt integration migration read-back matching repo migrations + real publishable-key data request.
- No production writes or changes without explicit user approval; no mock orders/financial vouchers in tests.
- External integrations deliberately unconnected pending credentials: Onyx Pro (reading-safe mode until system/API/credentials provided), WhatsApp Business (needs Meta token, business number, webhook), external AI (local deterministic path remains default until a documented free tier is proven).
- Product images: 0/114 originals matched — awaiting the user's original image package.
- Verification gate before declaring completion: type check (zero errors), full test suite, production build, plus a live browser check that old config-error banners are gone.

## Open questions & assumptions

- Has the user run real-world acceptance tests (signup/purchase) against the now-connected production DB via preview?
- Remaining scope per the active delivery document ("وثيقة التسليم النشطة") — exact Phase 3 checklist unconfirmed.
- Environment resets may recur; assumption that the stored Supabase keys remain valid and unchanged (user replies "الرسالة رجعت" only when re-sending).
- Whether Edge Functions will eventually require the `sb_secret_` key is undecided.