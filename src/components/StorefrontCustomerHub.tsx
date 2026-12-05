import { Link } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  ClipboardList,
  Headphones,
  Headset,
  Heart,
  ListChecks,
  MapPin,
  PackageCheck,
  RotateCcw,
  Search,
  ShoppingBag,
  ShoppingCart,
  Tag,
  UserRound,
  Users,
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

const shoppingShortcuts: readonly CustomerShortcut[] = [
  { to: "/catalog", title: "تسوق وابدأ طلباً", description: "افتح الكتالوج وأضف الأصناف إلى سلتك", icon: ShoppingBag },
  { to: "/categories", title: "تصنيفات المنتجات", description: "تصفح أقسام الكتالوج المنشور", icon: Tag },
  { to: "/cart", title: "سلة المشتريات", description: "راجع الكميات والأسعار قبل التأكيد", icon: ShoppingCart },
  { to: "/offers", title: "العروض التجارية", description: "الحملات المنشورة والأصناف المشمولة", icon: Tag },
  { to: "/quotes", title: "عروض الأسعار", description: "طلبات التسعير وردود فريق الأغبري", icon: ClipboardList },
  { to: "/reorder", title: "إعادة الطلب", description: "تجهيز طلب جديد من مشترياتك السابقة", icon: PackageCheck },
  { to: "/orders", title: "طلباتي", description: "متابعة حالة الطلبات والتسليم", icon: PackageCheck },
  { to: "/wishlist", title: "المفضلة", description: "الأصناف المحفوظة لحسابك", icon: Heart },
  { to: "/barcode", title: "ماسح الباركود", description: "اعثر على الصنف من خلال رمزه", icon: Search },
  { to: "/shopping-lists", title: "قوائم الشراء الدورية", description: "احفظ القوائم وشاركها واستوردها من Excel", icon: ListChecks },
  { to: "/assistant", title: "المساعد الذكي", description: "استفسارات التسوق والخدمات", icon: Search },
];

const accountShortcuts: readonly CustomerShortcut[] = [
  { to: "/finance", title: "مركزي المالي", description: "مصدر الحساب والمزامنة والرصيد المعتمد", icon: Wallet },
  { to: "/invoices", title: "فواتيري", description: "الفواتير المتاحة وفق مصدر الحساب وصلاحيته", icon: ClipboardList },
  { to: "/statement", title: "كشف حسابي", description: "الكشف المالي المسموح لهذا المصدر", icon: Wallet },
  { to: "/payments", title: "مدفوعاتي", description: "سجل الدفعات المعتمدة والطلبات المتاحة", icon: Wallet },
  { to: "/returns", title: "المرتجعات", description: "تقديم طلب ومتابعة قرار المعالجة", icon: RotateCcw },
  { to: "/addresses", title: "عناوين التوصيل", description: "إدارة مواقع وعناوين الاستلام", icon: MapPin },
  { to: "/company/members", title: "مستخدمو المنشأة", description: "إدارة أعضاء الحساب وصلاحياتهم المصرح بها", icon: Users },
  { to: "/company/contacts", title: "جهات اتصال المنشأة", description: "إدارة جهات الاتصال التشغيلية", icon: Building2 },
  { to: "/service-cases", title: "خدمة العملاء", description: "الشكاوى والاستفسارات ومتابعة الردود", icon: Headset },
  { to: "/notifications", title: "التنبيهات", description: "تحديثات الطلبات والخدمات", icon: Bell },
  { to: "/help", title: "مركز المساعدة", description: "إرشادات الاستخدام والإجابات الشائعة", icon: Headphones },
  { to: "/profile", title: "ملفي التجاري", description: "بيانات المنشأة وتفضيلات الحساب", icon: UserRound },
];

export const CUSTOMER_HOME_SECTIONS = [
  { title: "التسوق والطلبات", items: shoppingShortcuts },
  { title: "حساب المنشأة والخدمات", items: accountShortcuts },
] as const;

export const CUSTOMER_HOME_SHORTCUTS: readonly CustomerShortcut[] = [
  ...shoppingShortcuts,
  ...accountShortcuts,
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
          إدارة مشترياتك وعلاقتك التجارية مع الأغبري من مكان واحد.
        </p>
      </header>
      <nav aria-label="خدمات حساب التاجر" style={{ display: "grid", gap: 18 }}>
        {CUSTOMER_HOME_SECTIONS.map((section) => (
          <section key={section.title} aria-label={section.title}>
            <h3 style={{ margin: "0 0 10px", color: "#33595b", fontSize: 13, fontWeight: 900 }}>
              {section.title}
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))",
                gap: 10,
              }}
            >
              {section.items.map(({ to, title, description, icon: Icon }) => (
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
            </div>
          </section>
        ))}
      </nav>
    </section>
  );
}
