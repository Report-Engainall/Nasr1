import { ClientOnly, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Storefront } from "@/components/Storefront";
import { resolveStorefrontReturnTarget, serializeStorefrontReturnTarget } from "@/lib/storefront-return-path";

export const Route = createFileRoute("/product/$id")({
  validateSearch: (search: Record<string, unknown>) => ({
    from: serializeStorefrontReturnTarget(resolveStorefrontReturnTarget(search.from)),
  }),
  head: () => ({ meta: [{ title: "تفاصيل المنتج | الأغبري" }] }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { from } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <ClientOnly fallback={<div className="storefront" dir="rtl" role="status">جار تحميل تفاصيل المنتج...</div>}>
      <Storefront initialView="product" initialProductId={id} initialReturnPath={from} onExit={() => void navigate({ to: "/admin" })} />
    </ClientOnly>
  );
}
