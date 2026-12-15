import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { CartShoppingListsAccess } from "@/components/CartShoppingListsAccess";
import { Storefront } from "@/components/Storefront";
import { resolveCartReturnDestination, storefrontReturnHref } from "@/lib/storefront-return-path";

export const Route = createFileRoute("/cart")({
  validateSearch: (search: Record<string, unknown>) => ({
    returnTo: typeof search.returnTo === "string" ? search.returnTo : undefined,
  }),
  head: () => ({ meta: [{ title: "سلة المشتريات | الأغبري" }] }),
  component: CartPage,
});

function CartPage() {
  const { returnTo } = Route.useSearch();
  const destination = resolveCartReturnDestination(returnTo);

  function exitCart() {
    window.location.assign(storefrontReturnHref(destination));
  }

  return (
    <ClientOnly fallback={<div className="storefront" dir="rtl" role="status">جار تحميل السلة...</div>}>
      <>
        <CartShoppingListsAccess />
        <Storefront initialView="cart" onExit={exitCart} />
      </>
    </ClientOnly>
  );
}
