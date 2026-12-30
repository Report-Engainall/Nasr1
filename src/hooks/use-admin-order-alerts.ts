import { useEffect, useRef } from "react";
import { getCurrentTenantScope, supabase } from "@/lib/supabase";
import { claimAdminOrderNotification, readAdminOrderInsert } from "@/lib/admin-order-events";

type UseAdminOrderAlertsInput = {
  enabled: boolean;
  userId: string | undefined;
  onAlert: (message: string) => void;
};

/**
 * Subscribes only for authorized administration sessions.
 * PostgreSQL RLS and the server-derived organization scope remain authoritative.
 */
export function useAdminOrderAlerts({ enabled, userId, onAlert }: UseAdminOrderAlertsInput): void {
  const onAlertRef = useRef(onAlert);

  useEffect(() => {
    onAlertRef.current = onAlert;
  }, [onAlert]);

  useEffect(() => {
    if (!enabled || !userId) return;

    let disposed = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    const subscribe = async () => {
      try {
        const scope = await getCurrentTenantScope();
        if (disposed) return;

        channel = supabase
          .channel(`admin-orders:${scope.organizationId}:${userId}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "orders",
              filter: `organization_id=eq.${scope.organizationId}`,
            },
            (payload) => {
              const order = readAdminOrderInsert(payload, scope.organizationId);
              if (!order || !claimAdminOrderNotification(scope.organizationId, order.id)) return;

              const label = order.code || (order.number ? "#" + order.number : "#" + order.id.slice(0, 8));
              onAlertRef.current("طلب جديد " + label);
            },
          )
          .subscribe();
      } catch (error) {
        console.warn("Nasr1 admin order realtime subscription unavailable.", error);
      }
    };

    void subscribe();
    return () => {
      disposed = true;
      if (channel) void supabase.removeChannel(channel);
    };
  }, [enabled, userId]);
}
