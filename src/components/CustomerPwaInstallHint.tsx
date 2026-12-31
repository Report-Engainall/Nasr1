import { useEffect, useState } from "react";
import { Share, X } from "lucide-react";

const DISMISS_KEY = "nasr1_pwa_ios_install_hint_dismissed";

function safeReadDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function safeRememberDismissal(): void {
  try {
    window.localStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // Storage is optional; the hint must remain non-blocking.
  }
}

function isStandalone(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  try {
    return iosStandalone || Boolean(window.matchMedia?.("(display-mode: standalone)").matches);
  } catch {
    return iosStandalone;
  }
}

function isSafariOnIOS(): boolean {
  if (typeof navigator === "undefined") return false;
  const userAgent = navigator.userAgent;
  const iOSDevice = /iphone|ipad|ipod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const alternateBrowser = /crios|fxios|edgios|opios|duckduckgo/i.test(userAgent);
  return iOSDevice && !alternateBrowser && /safari/i.test(userAgent);
}

/** Manual iOS Safari guidance only; other browsers use the app-wide native PWA prompt. */
export function CustomerPwaInstallHint() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandalone() || safeReadDismissed() || !isSafariOnIOS()) return;
    setVisible(true);
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    safeRememberDismissal();
    setVisible(false);
  };

  return (
    <aside
      data-testid="customer-pwa-ios-install-hint"
      role="note"
      aria-label="إرشادات تثبيت متجر الأغبري على iPhone"
      dir="rtl"
      className="no-print flex items-center justify-between gap-3 border-b border-border bg-muted/60 px-3 py-2"
    >
      <div className="flex min-w-0 items-start gap-2">
        <Share className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <div className="grid min-w-0 gap-0.5">
          <strong className="text-xs font-bold">ثبّت متجر الأغبري على iPhone</strong>
          <span className="text-xs leading-5 text-muted-foreground">
            افتح قائمة مشاركة Safari ثم اختر «إضافة إلى الشاشة الرئيسية» لاستخدام المتجر كتطبيق.
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="إخفاء إرشادات تثبيت التطبيق"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-background"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </aside>
  );
}
