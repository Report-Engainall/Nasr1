import { ClientOnly, createFileRoute, useNavigate } from "@tanstack/react-router";
import { CartShoppingListsAccess } from "@/components/CartShoppingListsAccess";
import { Storefront } from "@/components/Storefront";
import { resolveCartReturnDestination } from "@/lib/storefront-return-path";

export const Route = createFileRoute("/cart")({
  validateSearch: (search: Record<string, unknown>) => ({
    returnTo: typeof search.returnTo === "string" ? search.returnTo : undefined,
  }),
  head: () => ({ meta: [{ title: "سلة المشتريات | الأغبري" }] }),
  component: CartPage,
});

function CartPage() {
  const navigate = useNavigate();
  const { returnTo } = Route.useSearch();
  const destination = resolveCartReturnDestination(returnTo);

  function exitCart() {
    switch (destination.to) {
      case "/":
        return void navigate({ to: "/" });
      case "/catalog":
        return void navigate({ to: "/catalog" });
      case "/cart":
        return void navigate({ to: "/cart" });
      case "/orders":
        return void navigate({ to: "/orders" });
      case "/wishlist":
        return void navigate({ to: "/wishlist" });
      case "/compare":
        return void navigate({ to: "/compare" });
      case "/loyalty":
        return void navigate({ to: "/loyalty" });
      case "/product/$id":
        return void navigate({ to: "/product/$id", params: destination.params });
    }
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
