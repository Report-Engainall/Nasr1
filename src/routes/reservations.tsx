import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { CustomerItemReservationsPage } from "@/components/CustomerItemReservationsPage";

export const Route = createFileRoute("/reservations")({
  head: () => ({
    meta: [
      { title: "حجوزات الأصناف | متجر الأغبري" },
      { name: "description", content: "متابعة حجوزات الأصناف المؤقتة وحالاتها من حساب التاجر." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <ClientOnly fallback={<main className="storefront" dir="rtl" role="status">جار تحميل حجوزات الأصناف...</main>}>
      <CustomerItemReservationsPage />
    </ClientOnly>
  ),
});
