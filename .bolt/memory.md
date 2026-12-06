# Project memory

## Product intent & audience

- Full business/e-commerce platform (Vite + React) serving store customers plus back-office staff.
- Modules: storefront, admin dashboard, finance/accounting, inventory, business intelligence, customer service, granular role permissions (6 roles).
- Test suite has grown to 296 files / 2759 passing tests (up from ~2300/262) as safety net.
- User drives delivery in large batches ("دفعات كبيرة"); assistant reports per-batch completion truthfully.
- Phase 2 (full wiring to production DB) complete; Phase 3 = comprehensive acceptance tests, role journey tests, hosted-tenant acceptance, then lifting NO-GO. Completed so far: customer product-discovery service rebuilt and tested (featured/latest/campaign products, customer-only, hides unavailable items), plus full Onyx Pro and WhatsApp settings panels.

## Brand personality & voice

- Communication is in Arabic (Yemeni-influenced colloquial); replies should match the user's Arabic tone.
- User values honesty about completeness — report status truthfully, never overclaim or fabricate data/integrations (e.g. won't invent product images or credentials).

## Visual design & UX direction

- Registration flow: phone-based signup → account pending admin approval → first admin account self-activates as manager.
- Role-based access governs visible modules; storefront and admin coexist.
- Admin settings screen uses a tabbed system over a `settings` table; integrations (Onyx Pro, WhatsApp Business) live in a new "التكاملات" tab. Reusable components `SettingsPanel`/`SettingInput`/`SettingToggle` live in `AdminPages.tsx` (now exported for reuse).
- Data-loading failures surface friendly Arabic error banners; name/item-code search as fallback when backend unavailable.
- Missing/out-of-stock items are hidden from customers rather than shown as errors.

## Decisions, constraints & rationale

- Canonical backend: Supabase project `tfdwtuwkdddnzgyhcoyy` ("Nasr1", PostgreSQL 17.12); app enforces `VITE_SUPABASE_URL` matches exactly, otherwise sends no DB requests.
- Env contains project URL + publishable key only (`sb_publishable_…`); `sb_secret_` key never in app files or Git. Env files in `.gitignore`.
- Production data read-only by default (10 products, 6 categories, 5 customers, 3 suppliers, 5 orders, 2 inventory records); 60 tables with RLS, 99 RPC functions (mostly SECURITY DEFINER) the UI targets. No new migrations needed.
- No production writes without explicit approval; no mock orders/financial vouchers in tests.
- This Bolt workspace has no Git repo/commands available — versioning via Bolt release history; GitHub sync (if any) would push as one batch. No conventional commit start/delivery records.
- Integrations default to safe states until credentials provided: Onyx Pro = Safe Read-Only / Mock Mode (no real transactions before activation); WhatsApp = stored Meta fields (Access Token, Phone Number ID, Webhook tokens) with official number `+967773636735` and order-event templates, but no real sending. External AI stays on local deterministic path.
- Product images: 0/114 originals matched — system ready to receive them, none invented.
- Verification gate before declaring batch complete: type check (zero errors), full test suite, production build; previously also live browser check for stale config banners.
- Fixed crash: a missing "customer product discovery" service file was breaking the homepage; rebuilt to its tested contract.

## Open questions & assumptions

- Has the user run real-world acceptance tests (signup/purchase) against production DB via preview?
- Remaining Phase 3 checklist per "وثيقة التسليم النشطة" unconfirmed.
- Next batches planned: customer-side completion (homepage, cart, financial center, service center) using existing project components — order of priorities not explicitly confirmed by user.
- Environment resets may recur; assumption stored Supabase keys remain valid.
- Whether Edge Functions will eventually require the `sb_secret_` key is undecided.