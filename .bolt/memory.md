# Project memory

## Product intent & audience

- Full business/e-commerce platform (Vite + React) serving store customers plus back-office staff.
- Modules: storefront, admin dashboard, finance/accounting, inventory, business intelligence, customer service, granular role permissions.
- ~3 months of accumulated work; sizable test suite (2303 tests / 262 files) as safety net.

## Brand personality & voice

- Communication is in Arabic (Yemeni-influenced colloquial, e.g. "ششئ"); replies should match the user's Arabic tone.
- User values honesty about completeness ("إجابة صادقة") — report status truthfully, avoid overclaiming.

## Visual design & UX direction

- Registration flow: phone-based signup → account pending admin approval → first admin account self-activates as manager.
- Admin panel and storefront coexist; role-based access governs visible modules.
- Data-loading failure states (e.g. categories) surface friendly Arabic error banners; name/item-code search offered as temporary fallback when backend is unavailable.

## Decisions, constraints & rationale

- Backend is the canonical Supabase project `tfdwtuwkdddnzgyhcoyy` ("Nasr1", `tfdwtuwkdddnzgyhcoyy.supabase.co`); the app enforces that `VITE_SUPABASE_URL` targets exactly this project and sends no database requests otherwise (guard error: "SUPABASE_URL must target the canonical Nasr1 Supabase project").
- Env config file (Supabase URL + publishable key) lives in the sandbox and is wiped on environment resets; recreate it promptly with the same stored keys. Keys are already known — user never needs to resend them; user instruction is just to say "الرسالة رجعت".
- Verification gate before declaring completion: type check (zero errors), full test suite (all passing), production build (succeeds).
- Acceptance criteria include real-world flows: user tests signup/purchase via preview; remaining work tracked against an active delivery document ("وثيقة التسليم النشطة").
- Connected database contains real data: products, customers, suppliers, orders, inventory, prices.

## Open questions & assumptions

- Has the user confirmed (after the latest config recreation) that categories load and signup/purchase work?
- Which screens are still missing per the delivery document? Unknown scope of remaining work.
- Environment resets may recur; assumption that the stored Supabase keys remain valid and unchanged.