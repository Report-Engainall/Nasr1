import { Link } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  ClipboardList,
  Heart,
  Headset,
  MapPin,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Tag,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";

type CustomerShortcut = {
  to: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export type CustomerHomeHubIdentity = {
  profileId: string;
  isStaff: boolean;
  roles: readonly string[];
};

export function shouldShowCustomerHomeHub(user: CustomerHomeHubIdentity | null | undefined): boolean {
  return Boolean(
    user &&
    typeof user.profileId === "string" &&
    user.profileId.trim().length > 0 &&
    user.isStaff === false &&
    Array.isArray(user.roles) &&
    user.roles.includes("customer")
  );
}

export const CUSTOMER_HOME_SHORTCUTS: readonly CustomerShortcut[] = [
  { to: "/orders", title: "طلباتي", description: "متابعة حالة الطلبات والتسليم", icon: PackageCheck },
  { to: "/finance", title: "مركزي المالي", description: "حسابك وكشوفك وفق مصدر الحساب المعتمد", icon: Wallet },
  { to: "/offers", title: "العروض التجارية", description: "الحملات المنشورة والأصناف المشمولة", icon: Tag },
  { to: "/quotes", title: "عروض الأسعار", description: "طلبات التسعير وردود فريق الأغبري", icon: ClipboardList },
  { to: "/reorder", title: "إعادة الطلب", description: "تجهيز طلب جديد من مشترياتك السابقة", icon: ShoppingBag },
  { to: "/wishlist", title: "المفضلة", description: "الأصناف المحفوظة لحسابك", icon: Heart },
  { to: "/returns", title: "المرتجعات", description: "تقديم طلب ومتابعة قرار المعالجة", icon: RotateCcw },
  { to: "/addresses", title: "عناوين التوصيل", description: "إدارة مواقع وعناوين الاستلام", icon: MapPin },
  { to: "/service-cases", title: "خدمة العملاء", description: "الشكاوى والاستفسارات ومتابعة الردود", icon: Headset },
  { to: "/notifications", title: "التنبيهات", description: "تحديثات الطلبات والخدمات", icon: Bell },
  { to: "/company/contacts", title: "جهات اتصال المنشأة", description: "إدارة جهات الاتصال المصرح بها", icon: Building2 },
  { to: "/profile", title: "ملفي التجاري", description: "بيانات المنشأة وتفضيلات الحساب", icon: UserRound },
];

export function StorefrontCustomerHub() {
  return (
    <section
      aria-labelledby="sf-customer-hub-title"
      data-testid="storefront-customer-hub"
      style={{
        margin: "0 0 22px",
        padding: "20px",
        border: "1px solid #dce9e8",
        borderRadius: 18,
        background: "linear-gradient(145deg, #ffffff 0%, #f5faf8 100%)",
      }}
    >
      <header style={{ marginBottom: 16 }}>
        <span style={{ color: "#087f8d", fontSize: 11, fontWeight: 900, letterSpacing: ".02em" }}>
          خدمات حساب العميل
        </span>
        <h2 id="sf-customer-hub-title" style={{ margin: "5px 0 4px", color: "#173b3e", fontSize: 20, fontWeight: 900 }}>
          مركز حسابك التجاري
        </h2>
        <p style={{ margin: 0, color: "#61777a", fontSize: 12, lineHeight: 1.8 }}>
          وصول مباشر إلى الطلبات والعروض والخدمات المرتبطة بمنشأتك.
        </p>
      </header>
      <nav
        aria-label="روابط حساب التاجر"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))",
          gap: 10,
        }}
      >
        {CUSTOMER_HOME_SHORTCUTS.map(({ to, title, description, icon: Icon }) => (
          <Link
            key={to}
            to={to as never}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 11,
              minWidth: 0,
              minHeight: 70,
              padding: "12px 13px",
              border: "1px solid #e1ecea",
              borderRadius: 13,
              background: "#ffffff",
              color: "#17484d",
              textDecoration: "none",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 38,
                height: 38,
                flex: "0 0 38px",
                display: "grid",
                placeItems: "center",
                borderRadius: 11,
                background: "#e8f4f1",
                color: "#087f8d",
              }}
            >
              <Icon size={18} />
            </span>
            <span style={{ display: "grid", gap: 3, minWidth: 0, flex: 1 }}>
              <strong style={{ fontSize: 13, lineHeight: 1.5 }}>{title}</strong>
              <small style={{ color: "#718487", fontSize: 10, lineHeight: 1.6 }}>{description}</small>
            </span>
          </Link>
        ))}
      </nav>
    </section>
  );
}
