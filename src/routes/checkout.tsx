import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { Storefront } from "@/components/Storefront";
import { resolveCheckoutReturnDestination, storefrontReturnHref } from "@/lib/storefront-return-path";

export const Route = createFileRoute("/checkout")({
  validateSearch: (search: Record<string, unknown>) => ({
    returnTo: typeof search.returnTo === "string" ? search.returnTo : undefined,
  }),
  head: () => ({ meta: [{ title: "إتمام الطلب | الأغبري" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { returnTo } = Route.useSearch();
  const destination = resolveCheckoutReturnDestination(returnTo);

  function exitCheckout() {
    window.location.assign(storefrontReturnHref(destination));
  }

  return (
    <ClientOnly fallback={<div className="storefront" dir="rtl" role="status">جار التحقق من السلة...</div>}>
      <Storefront initialView="checkout" onExit={exitCheckout} />
    </ClientOnly>
  );
}
