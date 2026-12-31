import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import {
  isAdminOrderSoundEnabled,
  setAdminOrderSoundEnabled,
} from "@/lib/admin-order-sound";

export function AdminOrderSoundControl() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    setEnabled(isAdminOrderSoundEnabled());
  }, []);

  const toggle = () => {
    const next = !enabled;
    setAdminOrderSoundEnabled(next);
    setEnabled(next);
  };

  return (
    <button
      type="button"
      className="notification"
      aria-label={enabled ? "إيقاف التنبيه الصوتي للطلبات الجديدة" : "تفعيل التنبيه الصوتي للطلبات الجديدة"}
      title={enabled ? "التنبيه الصوتي مفعّل للطلبات الجديدة" : "التنبيه الصوتي متوقف"}
      aria-pressed={enabled}
      onClick={toggle}
    >
      {enabled ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
    </button>
  );
}
