import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import {
  Award, Barcode, Bell, CalendarClock, ChevronDown, ClipboardList, CreditCard, FileText, FolderOpen, GitCompareArrows, Headphones, Home, ListChecks, MapPin, MessageCircle, Package, PackageCheck, RotateCcw, RefreshCw, Search, ShoppingBag, ShoppingCart, Smartphone, Users, UserRound, Wallet, WifiOff, KeyRound,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import {
  canRecordRecentlyViewedProducts,
  readRecentlyViewedProducts,
} from '@/lib/recently-viewed-products';
import type { ProductWithInventory } from '@/lib/types';
import { normalizeCustomerNavigationSearch } from '@/lib/customer-navigation-search';

type BottomNavItem = { to: string; label: string; icon: LucideIcon };

const BOTTOM_NAV_ITEMS: readonly BottomNavItem[] = [
  { to: '/', label: 'الرئيسية', icon: Home },
  { to: '/catalog', label: 'المتجر', icon: ShoppingBag },
  { to: '/orders', label: 'طلباتي', icon: PackageCheck },
  { to: '/profile', label: 'حسابي', icon: UserRound },
  { to: '/cart', label: 'السلة', icon: ShoppingCart },
];

export function StorefrontBottomNav({ cartCount }: { cartCount: number }) {
  return (
    <nav aria-label="التنقل السفلي للعميل" className="sf-bottom-nav" dir="rtl">
      {BOTTOM_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to as never}
          activeOptions={{ exact: to === '/' }}
          className="sf-bottom-nav-item"
          activeProps={{ className: 'sf-bottom-nav-item active', 'aria-current': 'page' }}
        >
          <Icon size={20} aria-hidden="true" />
          {to === '/cart' && cartCount > 0 ? <b className="sf-bottom-nav-badge">{cartCount}</b> : null}
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

/** Header entry points are rendered only for a verified customer identity. */
export function StorefrontHeaderAccountActions({
  customerAuthenticated,
  compact = false,
  unreadCount = null,
}: {
  customerAuthenticated: boolean;
  compact?: boolean;
  unreadCount?: number | null;
}) {
  if (!customerAuthenticated) return null;

  const hasUnread = typeof unreadCount === "number" && Number.isSafeInteger(unreadCount) && unreadCount > 0;
  const notificationLabel = hasUnread
    ? "الإشعارات (" + unreadCount.toLocaleString("ar-YE") + " غير مقروء)"
    : "الإشعارات";
  const notificationBadge = hasUnread ? (unreadCount > 99 ? "99+" : unreadCount.toLocaleString("ar-YE")) : null;
  const baseLinkStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    color: 'inherit',
    textDecoration: 'none',
    fontSize: 11,
    fontWeight: 700,
  } as const;
  const linkStyle = compact
    ? {
        ...baseLinkStyle,
        width: 34,
        height: 34,
        flex: '0 0 34px',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0,
        padding: 0,
        border: '1px solid var(--aghbari-border)',
        borderRadius: 10,
        background: 'var(--aghbari-surface)',
      }
    : baseLinkStyle;

  return (
    <>
      <Link to="/notifications" aria-label={notificationLabel} aria-live="polite" aria-atomic="true" title={notificationLabel} style={linkStyle}>
        <span style={{ position: 'relative', display: 'inline-flex' }}>
          <Bell size={16} aria-hidden="true" />
          {notificationBadge ? (
            <b aria-hidden="true" style={{
              position: 'absolute', top: -8, insetInlineEnd: -10, minWidth: 15, height: 15,
              display: 'grid', placeItems: 'center', padding: '0 3px', borderRadius: 999,
              background: '#c43b36', color: '#fff', fontSize: 9, lineHeight: 1, fontWeight: 900,
            }}>{notificationBadge}</b>
          ) : null}
        </span>
        {!compact ? 'الإشعارات' : null}
      </Link>
      <Link to="/profile" aria-label="حسابي" title="حسابي" style={linkStyle}>
        <UserRound size={16} aria-hidden="true" />
        {!compact ? 'حسابي' : null}
      </Link>
    </>
  );
}


type SideNavItem = { to: string; label: string; icon: LucideIcon };

const SIDE_NAV_SECTIONS: readonly { id: string; title: string; items: readonly SideNavItem[] }[] = [
  {
    id: 'shopping',
    title: 'التسوق',
    items: [
      { to: '/', label: 'الرئيسية', icon: Home },
      { to: '/catalog', label: 'المتجر والكتالوج', icon: ShoppingBag },
      { to: '/search/advanced', label: 'البحث المتقدم', icon: Search },
      { to: '/offers', label: 'العروض التجارية', icon: Package },
      { to: '/reorder', label: 'إعادة الطلب', icon: RefreshCw },
      { to: '/shopping-lists', label: 'قوائم الشراء', icon: ListChecks },
      { to: '/wishlist', label: 'المفضلة', icon: FolderOpen },
      { to: '/compare', label: 'مقارنة المنتجات', icon: GitCompareArrows },
      { to: '/barcode', label: 'ماسح الباركود', icon: Barcode },
    ],
  },
  {
    id: 'orders',
    title: 'الطلبات والمالية',
    items: [
      { to: '/orders', label: 'طلباتي', icon: PackageCheck },
      { to: '/reservations', label: 'حجوزاتي', icon: CalendarClock },
      { to: '/quotes', label: 'عروض الأسعار', icon: ClipboardList },
      { to: '/invoices', label: 'فواتيري', icon: FileText },
      { to: '/payments', label: 'دفعاتي', icon: CreditCard },
      { to: '/finance', label: 'المركز المالي', icon: Wallet },
      { to: '/loyalty', label: 'محفظة نقاط الولاء', icon: Award },
      { to: '/statement', label: 'كشف الحساب', icon: FileText },
      { to: '/returns', label: 'المرتجعات', icon: RotateCcw },
    ],
  },
  {
    id: 'workspace',
    title: 'المنشأة والخدمات',
    items: [
      { to: '/company/members', label: 'أعضاء وفروع المنشأة', icon: Users },
      { to: '/company/contacts', label: 'جهات اتصال الشركة', icon: Users },
      { to: '/addresses', label: 'عناوين التوصيل', icon: MapPin },
      { to: '/my-devices', label: 'أجهزتي وجلساتي', icon: Smartphone },
      { to: '/offline', label: 'استخدام دون اتصال', icon: WifiOff },
      { to: '/notifications', label: 'التنبيهات', icon: Bell },
      { to: '/service-cases', label: 'خدمة العملاء', icon: Headphones },
      { to: '/assistant', label: 'المساعد الذكي', icon: MessageCircle },
      { to: '/help', label: 'مركز المساعدة', icon: Headphones },
      { to: '/profile', label: 'حسابي وإعداداتي', icon: UserRound },
      { to: '/account/password', label: 'أمان الحساب وكلمة المرور', icon: KeyRound },
    ],
  },
];

export const CUSTOMER_SIDE_NAV_ITEMS: readonly SideNavItem[] = SIDE_NAV_SECTIONS.flatMap((section) => section.items);

export function StorefrontSideNav({ open, onNavigate }: { open: boolean; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const activeSectionId = SIDE_NAV_SECTIONS.find((section) =>
    section.items.some(({ to }) => to === '/'
      ? pathname === '/'
      : pathname === to || pathname.startsWith(`${to}/`))
  )?.id ?? 'shopping';
  const [expandedSectionId, setExpandedSectionId] = useState<string | null>(activeSectionId);
  const [searchQuery, setSearchQuery] = useState('');
  const normalizedQuery = normalizeCustomerNavigationSearch(searchQuery);
  const visibleSections = SIDE_NAV_SECTIONS
    .map((section) => ({
      ...section,
      items: normalizedQuery
        ? section.items.filter(({ label, to }) =>
            normalizeCustomerNavigationSearch(label).includes(normalizedQuery)
            || normalizeCustomerNavigationSearch(to).includes(normalizedQuery))
        : section.items,
    }))
    .filter((section) => section.items.length > 0);
  const visibleItemCount = visibleSections.reduce((total, section) => total + section.items.length, 0);

  useEffect(() => {
    setExpandedSectionId(activeSectionId);
  }, [activeSectionId]);

  return (
    <aside className={`sf-side-nav${open ? ' open' : ''}`} aria-label="قائمة العميل الرئيسية" dir="rtl" aria-hidden={!open}>
      <div className="sf-side-nav-title">مساحة التاجر</div>
      <label className="sf-side-nav-search">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          aria-label="ابحث عن صفحة أو خدمة"
          placeholder="ابحث عن خدمة أو صفحة..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.currentTarget.value)}
          dir="rtl"
        />
        {searchQuery ? (
          <button type="button" aria-label="مسح البحث" onClick={() => setSearchQuery('')}>
            مسح
          </button>
        ) : null}
      </label>
      {normalizedQuery && visibleItemCount > 0 ? (
        <p className="sf-side-nav-search-status" role="status" aria-live="polite" aria-atomic="true">
          {visibleItemCount.toLocaleString('ar-YE')} نتيجة مطابقة
        </p>
      ) : null}
      {visibleSections.length === 0 ? (
        <p className="sf-side-nav-empty" role="status">لا توجد نتائج مطابقة</p>
      ) : visibleSections.map((section) => {
        const expanded = Boolean(normalizedQuery) || expandedSectionId === section.id;
        const panelId = `sf-customer-nav-${section.id}`;
        return (
          <section key={section.id} className="sf-side-nav-section" aria-label={section.title}>
            <button
              type="button"
              className="sf-side-nav-section-toggle"
              aria-expanded={expanded}
              aria-controls={panelId}
              disabled={Boolean(normalizedQuery)}
              onClick={() => setExpandedSectionId((current) => current === section.id ? null : section.id)}
            >
              <span>{section.title}</span>
              <span className="sf-side-nav-section-count" aria-label={`${section.items.length} وجهة`}>
                {section.items.length.toLocaleString('ar-YE')}
              </span>
              <ChevronDown size={16} className="sf-side-nav-section-chevron" aria-hidden="true" />
            </button>
            <div id={panelId} className="sf-side-nav-section-items" hidden={!expanded}>
              {section.items.map(({ to, label, icon: Icon }) => (
                <Link
                  key={`${section.id}-${to}`}
                  to={to as never}
                  className="sf-side-nav-item"
                  activeOptions={{ exact: to === '/' }}
                  activeProps={{ className: 'sf-side-nav-item active', 'aria-current': 'page' }}
                  onClick={onNavigate}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </aside>
  );
}

/**
 * Customer-only "back in stock" list: previously viewed items that were known-unavailable
 * in the viewer's cached history but are currently published with known positive stock.
 */
export function StorefrontBackInStock({ products }: { products: ProductWithInventory[] }) {
  const { user, ready } = useAuth();
  const [viewedIds, setViewedIds] = useState<readonly string[]>([]);

  useEffect(() => {
    const profileId = user?.profileId;
    if (
      typeof window === 'undefined'
      || typeof profileId !== 'string'
      || !profileId.trim()
      || !canRecordRecentlyViewedProducts({
        authReady: ready,
        profileId,
        isStaff: user?.isStaff,
        roles: user?.roles,
      })
    ) {
      setViewedIds([]);
      return;
    }
    setViewedIds(
      readRecentlyViewedProducts(window.localStorage, profileId).map((entry) => entry.id),
    );
  }, [ready, user?.profileId, user?.isStaff, user?.roles]);

  const backInStock = useMemo(() => products.filter((product) => {
    if (!viewedIds.includes(product.id)) return false;
    const available = product.inventory?.quantity_available;
    return typeof available === 'number' && Number.isFinite(available) && available > 0;
  }), [products, viewedIds]);

  if (!backInStock.length) return null;

  return (
    <section
      aria-labelledby="sf-back-in-stock-title"
      data-testid="storefront-back-in-stock"
      className="sf-collection"
      style={{ margin: '18px 0 22px' }}
    >
      <div className="sf-products-head">
        <div>
          <h2 id="sf-back-in-stock-title"><PackageCheck size={19} aria-hidden="true" /> عاد إلى التوفر من مشاهداتك</h2>
          <span>أصناف شاهدتها سابقًا وأصبح رصيدها متاحًا للطلب الآن</span>
        </div>
        <Link to="/catalog" style={{ color: '#087f8d', fontWeight: 800, fontSize: 12, textDecoration: 'none' }}>
          تصفح الكتالوج
        </Link>
      </div>
      <div className="sf-collection-list" role="list">
        {backInStock.slice(0, 8).map((product) => (
          <Link
            key={product.id}
            to="/product/$id"
            params={{ id: product.id }}
            role="listitem"
            style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
              border: '1px solid #e1ecea', borderRadius: 12, background: '#fff',
              color: '#17484d', textDecoration: 'none', fontSize: 12, fontWeight: 700,
            }}
          >
            <Package size={15} aria-hidden="true" />
            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</span>
            <span style={{ color: '#17684d', fontSize: 11 }}>متاح الآن</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
