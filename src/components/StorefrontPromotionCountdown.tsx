import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";
import { formatPromotionCountdown, promotionEndTimestamp } from "@/lib/storefront-promotion-countdown";

export function StorefrontPromotionCountdown({ endDate }: { endDate: string | null | undefined }) {
  const expiresAt = promotionEndTimestamp(endDate);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (expiresAt === null) return;

    const update = () => {
      const current = Date.now();
      setNow(current);
      return current;
    };

    if (update() >= expiresAt) return;

    const timer = window.setInterval(() => {
      if (update() >= expiresAt) window.clearInterval(timer);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiresAt]);

  if (expiresAt === null || now === null) return null;

  const expired = now >= expiresAt;
  const label = expired ? "انتهى وقت الحملة" : "ينتهي العرض خلال " + formatPromotionCountdown(expiresAt - now);

  return (
    <div
      data-testid="storefront-promotion-countdown"
      data-expired={expired ? "true" : "false"}
      role="timer"
      aria-live="off"
      dir="rtl"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        width: "fit-content",
        maxWidth: "100%",
        padding: "6px 9px",
        border: "1px solid #ead9a9",
        borderRadius: 9,
        background: expired ? "#f5f1e8" : "#fff7df",
        color: expired ? "#6e6754" : "#72551a",
        fontSize: 11,
        fontWeight: 800,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <Clock3 size={14} aria-hidden="true" />
      <time dateTime={new Date(expiresAt).toISOString()}>{label}</time>
    </div>
  );
}
