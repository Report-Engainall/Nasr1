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

## Decisions, constraints & rationale

- Environment config file (DB keys) lives in the sandbox and can disappear on environment resets; must be recreated promptly with the same user-provided keys if it vanishes. User was told to report the signup error again if it recurs.
- Verification gate before declaring completion: type check (zero errors), full test suite (all passing), production build (succeeds).
- Acceptance criteria include real-world flows: user tests signup/purchase via preview; remaining work tracked against an active delivery document ("وثيقة التسليم النشطة").
- Connected database contains real data: products, customers, suppliers, orders, inventory, prices.

## Open questions & assumptions

- Has the user confirmed signup works after the config recreation?
- Which screens are still missing per the delivery document? Unknown scope of remaining work.
- Environment resets may recur; assumption that keys stay the same.