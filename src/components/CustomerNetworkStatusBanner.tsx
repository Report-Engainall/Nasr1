import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

/**
 * Reports browser connectivity only. It never queues, retries, or confirms
 * business writes; the server remains the source of truth for saved orders.
 */
function readOnlineState(): boolean {
  try {
    return typeof navigator === "undefined" || navigator.onLine !== false;
  } catch {
    // Some route tests replace the Navigator global with a plain clipboard stub.
    // Treat an unreadable browser signal as unknown/online, not as a failed write.
    return true;
  }
}

export function CustomerNetworkStatusBanner() {
  // Keep server and first client render identical; read the browser signal after mount.
  const [online, setOnline] = useState(true);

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
      className="no-print flex items-center gap-2 border-b border-destructive/25 bg-destructive/10 px-3 py-2 text-xs text-foreground sm:text-sm"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
      <div className="grid min-w-0 gap-0.5">
        <strong className="font-bold">الاتصال بالإنترنت منقطع</strong>
        <span className="text-muted-foreground">
          قد تكون البيانات المعروضة غير محدّثة. لا يُعد أي طلب أو إجراء تجاري مؤكّدًا
          حتى يعود الاتصال ويؤكد الخادم نجاح الحفظ.
        </span>
      </div>
    </div>
  );
}
