import { DeviceManagement } from "@/components/DeviceManagement";
import { AdminCustomerDeviceChangeRequests } from "@/components/CustomerDeviceChangeRequests";

type Props = {
  onNotice: (message: string) => void;
};

/**
 * Keep employee authentication sessions and customer device-change approvals
 * as separate workflows while exposing both from the existing admin devices
 * destination.
 */
export function AdminDevicesWorkspace({ onNotice }: Props) {
  return (
    <div className="grid gap-6" dir="rtl">
      <DeviceManagement onNotice={onNotice} />
      <AdminCustomerDeviceChangeRequests onNotice={onNotice} />
    </div>
  );
}
