import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

function readOnlineState(): boolean {
  return typeof navigator === "undefined" || navigator.onLine !== false;
}

/**
 * Customer-facing connection warning adapted from Al-Naqeep's offline status
 * banner. It intentionally does not claim to synchronize queued transactions:
 * Nasr1 keeps server confirmation as the source of truth for business writes.
 */
export function CustomerNetworkStatusBanner() {
  const [online, setOnline] = useState(readOnlineState);

  useEffect(() => {
    const updateConnection = () => setOnline(readOnlineState());
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    updateConnection();

    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      data-testid="customer-offline-banner"
      dir="rtl"
      className="no-print"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "11px clamp(14px, 2vw, 28px)",
        borderBottom: "1px solid #efc8bd",
        background: "#fff2ed",
        color: "#713b2f",
        fontFamily: '"Cairo", "Noto Sans Arabic", system-ui, sans-serif',
      }}
    >
      <WifiOff size={19} aria-hidden="true" style={{ flex: "0 0 auto" }} />
      <div style={{ display: "grid", gap: 2, minWidth: 0 }}>
        <strong style={{ fontSize: 12, lineHeight: 1.5 }}>الاتصال بالإنترنت منقطع</strong>
        <span style={{ fontSize: 11, lineHeight: 1.7 }}>
          قد تكون البيانات المعروضة غير محدّثة. لا يُعد أي طلب أو إجراء تجاري مؤكّدًا
          حتى يعود الاتصال ويؤكد الخادم نجاح الحفظ.
        </span>
      </div>
    </div>
  );
}
