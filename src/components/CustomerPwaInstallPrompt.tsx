import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface DeferredInstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform?: string }>;
}

const IOS_DISMISS_KEY = "nasr1_pwa_ios_install_hint_dismissed";
const INSTALLED_KEY = "nasr1_pwa_installed";

function safeRead(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage is optional; the install banner must remain non-blocking.
  }
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return Boolean(window.matchMedia?.("(display-mode: standalone)").matches || iosStandalone);
}

function isIOSWithoutAlternativeBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios|edgios/i.test(navigator.userAgent);
}

/** A non-blocking install invitation; it never claims installation without browser confirmation. */
export function CustomerPwaInstallPrompt() {
  const [deferred, setDeferred] = useState<DeferredInstallPrompt | null>(null);
  const [visible, setVisible] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || isStandalone() || safeRead(INSTALLED_KEY) === "1") return;

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferred(event as DeferredInstallPrompt);
      setVisible(true);
      setIosHelp(false);
    };
    const onInstalled = () => {
      safeWrite(INSTALLED_KEY, "1");
      setDeferred(null);
      setVisible(false);
      setIosHelp(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    if (isIOSWithoutAlternativeBrowser() && safeRead(IOS_DISMISS_KEY) !== "1") {
      setVisible(true);
      setIosHelp(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    if (iosHelp) safeWrite(IOS_DISMISS_KEY, "1");
    setVisible(false);
    setDeferred(null);
  };

  const install = async () => {
    if (iosHelp) {
      dismiss();
      return;
    }
    if (!deferred || busy) return;

    setBusy(true);
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") safeWrite(INSTALLED_KEY, "1");
    } catch {
      // A rejected prompt is not a successful installation.
    } finally {
      setDeferred(null);
      setVisible(false);
      setBusy(false);
    }
  };

  return (
    <aside
      data-testid="customer-pwa-install-prompt"
      aria-label="تثبيت متجر الأغبري كتطبيق"
      dir="rtl"
      className="no-print"
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        alignItems: "center",
        gap: 10,
        margin: "0 0 12px",
        padding: "11px 14px",
        border: "1px solid #cfe5de",
        borderRadius: 13,
        background: "#f1faf6",
        color: "#174a42",
      }}
    >
      <div style={{ display: "grid", gap: 3, minWidth: 0 }}>
        <strong style={{ fontSize: 12 }}>ثبّت متجر الأغبري على جهازك</strong>
        <span style={{ fontSize: 11, lineHeight: 1.7, color: "#55726c" }}>
          {iosHelp
            ? "على iPhone: افتح قائمة مشاركة Safari ثم اختر «إضافة إلى الشاشة الرئيسية»."
            : "افتح المتجر مباشرة من الشاشة الرئيسية كتطبيق مستقل."}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <button
          type="button"
          onClick={() => void install()}
          disabled={busy}
          aria-label={iosHelp ? "فهمت إرشادات التثبيت" : "تثبيت متجر الأغبري"}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            minHeight: 36,
            padding: "7px 10px",
            border: 0,
            borderRadius: 9,
            background: "#0d7566",
            color: "#fff",
            fontSize: 11,
            fontWeight: 800,
            cursor: busy ? "wait" : "pointer",
          }}
        >
          {!iosHelp ? <Download size={14} aria-hidden="true" /> : null}
          {iosHelp ? "فهمت" : busy ? "جارٍ فتح التثبيت" : "تثبيت"}
        </button>
        <button
          type="button"
          aria-label="إخفاء تلميح تثبيت التطبيق"
          onClick={dismiss}
          style={{ display: "inline-flex", padding: 5, border: 0, borderRadius: 8, background: "transparent", color: "#55726c", cursor: "pointer" }}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
