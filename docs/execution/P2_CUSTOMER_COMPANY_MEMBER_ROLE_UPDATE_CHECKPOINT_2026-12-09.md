# P2 Checkpoint — Customer Company Member Role Update

- **Base:** `cc77a15c8bec2fe325c5d71165e00dea93ac98fb`
- **Branch:** `p2/customer-company-member-role-rpc-20261209`
- **Scope:** PostgreSQL/RPC authorization and audit only. No production writes.
- **RPC:** `public.update_customer_company_member_role(uuid,text)`
- **Allowed roles:** `buyer`, `finance`, `viewer`.
- **Security controls:** SECURITY DEFINER with empty search_path; derives actor and organization from authenticated claims/current profile; locks the approved owner customer row and the active target membership; accepts only a member of that exact customer and tenant; protects the owner profile and any profile owning a customer; rejects revoked/inactive/cross-customer/cross-tenant targets; no direct authenticated table mutation; no-op same-role replay produces no duplicate audit.
- **Audit:** writes `old_value` and `new_value` on `customer_company_member.role_updated`, keyed to the membership id and actor profile.
- **Acceptance:** PostgreSQL 17 test covers the successful role change, same-role replay, invalid role, non-owner attempt, cross-customer, revoked target, owner identity, cross-tenant, direct-table write rejection, unauthenticated denial, grants, SECURITY DEFINER and function-local search_path.
- **Status:** implementation and isolated acceptance SQL added; the first standalone workflow produced no run while the PR was open. To ensure exact-head CI without relying on a new workflow definition from the PR, the PostgreSQL 17 acceptance job is now attached to the existing `.github/workflows/p1-admin-context-verification.yml` workflow, whose base-branch path filters already include `supabase/migrations/**` and its own workflow file. The redundant new standalone workflow was removed. The combined P1 workflow must succeed on the latest PR head before accepting this RPC; no PASS is claimed yet.
- **Next:** P1 wires the existing customer company-members UI to this RPC after the migration PR is accepted; do not add a client-side direct table update.
