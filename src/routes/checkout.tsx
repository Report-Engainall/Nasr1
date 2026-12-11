import { ClientOnly, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Storefront } from "@/components/Storefront";
import { resolveCheckoutReturnDestination } from "@/lib/storefront-return-path";

export const Route = createFileRoute("/checkout")({
  validateSearch: (search: Record<string, unknown>) => ({
    returnTo: typeof search.returnTo === "string" ? search.returnTo : undefined,
  }),
  head: () => ({ meta: [{ title: "إتمام الطلب | الأغبري" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { returnTo } = Route.useSearch();
  const destination = resolveCheckoutReturnDestination(returnTo);

  function exitCheckout() {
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
    <ClientOnly fallback={<div className="storefront" dir="rtl" role="status">جار التحقق من السلة...</div>}>
      <Storefront initialView="checkout" onExit={exitCheckout} />
    </ClientOnly>
  );
}
