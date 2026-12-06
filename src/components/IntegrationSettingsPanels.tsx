import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useFetch } from '@/lib/useFetch';
import { fetchSettingsMap, updateSetting } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { SettingsPanel, SettingInput, SettingToggle } from './AdminPages';

const quiet: CSSProperties = { margin: 0, color: 'var(--muted-foreground, #64748b)', fontSize: 13 };

type TextSpec = { key: string; label: string; placeholder?: string };
type ToggleSpec = { key: string; label: string; hint?: string };

const ONYX_TEXTS: TextSpec[] = [
  { key: 'onyx_api_url', label: 'عنوان خادم Onyx API', placeholder: 'https://...' },
  { key: 'onyx_client_id', label: 'Client ID' },
  { key: 'onyx_client_key', label: 'Client Key', placeholder: '••••••' },
  { key: 'onyx_app_key', label: 'App Key', placeholder: '••••••' },
  { key: 'onyx_token', label: 'Token', placeholder: '••••••' },
  { key: 'onyx_channel_id', label: 'Channel ID' },
  { key: 'onyx_private_key', label: 'Private Key', placeholder: '••••••' },
  { key: 'onyx_public_key', label: 'Public Key' },
  { key: 'onyx_webhook_url', label: 'Web Service Webhook URL', placeholder: 'https://...' },
];

const ONYX_TOGGLES: ToggleSpec[] = [
  { key: 'onyx_register_new_items', label: 'تسجيل الأصناف الجديدة عند المزامنة' },
  { key: 'onyx_refresh_price', label: 'تحديث الأسعار (Refresh Price)' },
  { key: 'onyx_refresh_avl_qty', label: 'تحديث الكميات المتاحة (Refresh Avl Qty)' },
  { key: 'onyx_storefront_orders_ingestion', label: 'استقبال طلبات المتجر في Onyx' },
];

const ONYX_OPERATIONAL_TEXTS: TextSpec[] = [
  { key: 'onyx_order_storage_method', label: 'طريقة تخزين الطلبات' },
  { key: 'onyx_pricing_currency', label: 'عملة التسعير', placeholder: 'SAR' },
  { key: 'onyx_price_level', label: 'مستوى السعر' },
  { key: 'onyx_stock_sync_percent', label: 'نسبة مزامنة المخزون %', placeholder: '100' },
  { key: 'onyx_reservation_hours', label: 'مدة الحجز (ساعات)' },
  { key: 'onyx_order_expiry_days', label: 'انتهاء الطلب بعد (أيام)' },
  { key: 'onyx_order_type', label: 'نوع الطلب' },
  { key: 'onyx_priority_fulfillment', label: 'أولوية صرف الكميات', placeholder: 'FEFO / FIFO' },
  { key: 'onyx_warehouse_mapping', label: 'ربط مخازن Onyx بمخازن المتجر (JSON)', placeholder: '{ "onyx-1": "warehouse-uuid" }' },
  { key: 'onyx_default_warehouse', label: 'المخزن الافتراضي' },
  { key: 'onyx_groups', label: 'المجموعات' },
  { key: 'onyx_accounts', label: 'الحسابات' },
  { key: 'onyx_sales_rep', label: 'المندوب' },
  { key: 'onyx_collector', label: 'المحصّل' },
  { key: 'onyx_authorized_user', label: 'المستخدم المعتمد' },
];

const WHATSAPP_TEXTS: TextSpec[] = [
  { key: 'whatsapp_business_phone', label: 'رقم المتجر الرسمي' },
  { key: 'whatsapp_meta_access_token', label: 'Meta Access Token', placeholder: '••••••' },
  { key: 'whatsapp_business_phone_number_id', label: 'Business Phone Number ID' },
  { key: 'whatsapp_webhook_verify_token', label: 'Webhook Verify Token', placeholder: '••••••' },
  { key: 'whatsapp_webhook_url', label: 'Webhook URL', placeholder: 'https://...' },
];

const WHATSAPP_TOGGLES: ToggleSpec[] = [
  { key: 'whatsapp_notify_order_created', label: 'قالب تأكيد الطلب عند وصول طلب جديد' },
  { key: 'whatsapp_notify_order_status', label: 'قالب تحديث حالة الطلب' },
  { key: 'whatsapp_notify_admin_sales', label: 'إشعار الإدارة والمبيعات عند طلب جديد' },
];

function useIntegrationSettings(keys: string[]) {
  const { data, loading, error, refetch } = useFetch(fetchSettingsMap);
  const map = useMemo(() => {
    const result: Record<string, unknown> = {};
    if (data) for (const key of keys) result[key] = data[key];
    return result;
  }, [data, keys]);
  return { map, loading, error, refetch };
}

export function OnyxIntegrationSettingsPanel() {
  const keys = useMemo(() => [
    ...ONYX_TEXTS.map((s) => s.key),
    ...ONYX_TOGGLES.map((s) => s.key),
    ...ONYX_OPERATIONAL_TEXTS.map((s) => s.key),
    'onyx_live_mode',
  ], []);
  const { user } = useAuth();
  const canEdit = Boolean(user?.roles.some((role) => role === 'admin' || role === 'manager'));
  const { map, loading, error, refetch } = useIntegrationSettings(keys);
  const [saving, setSaving] = useState(false);

  async function save(key: string, value: unknown) {
    setSaving(true);
    try {
      await updateSetting(key, value, 'integrations');
      refetch();
    } finally {
      setSaving(false);
    }
  }

  const liveMode = map.onyx_live_mode === true;

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 16, background: 'var(--card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <strong style={{ fontSize: 14 }}>وضع التشغيل</strong>
            <p style={quiet}>يعمل النظام افتراضيًا بوضع القراءة الآمنة/المحاكاة. لا تُنفَّذ أي معاملة حقيقية مع Onyx حتى تفعيل الربط بعد اكتمال بيانات الاعتماد.</p>
          </div>
          <span style={{ padding: '6px 12px', borderRadius: 999, background: liveMode ? 'var(--success, #166534)' : 'var(--muted, #f1f5f9)', color: liveMode ? '#fff' : 'var(--foreground)', fontSize: 12, fontWeight: 800 }}>
            {liveMode ? 'ربط خارجي مفعّل' : 'Safe Read-Only / Mock Mode'}
          </span>
        </div>
      </div>
      {loading ? <p style={quiet}>جارٍ التحميل…</p> : error ? <p style={quiet}>تعذر تحميل إعدادات التكامل؛ حدّث الصفحة.</p> : <>
        <SettingsPanel title="بيانات الاتصال">
          {ONYX_TEXTS.map((spec) => (
            <SettingInput key={spec.key} label={spec.label} value={(map[spec.key] as string) ?? ''} onSave={(v) => void save(spec.key, v)} saving={saving} />
          ))}
        </SettingsPanel>
        <SettingsPanel title="عمليات التكامل">
          {ONYX_TOGGLES.map((spec) => (
            <SettingToggle key={spec.key} label={spec.label} value={(map[spec.key] as boolean) ?? false} onSave={(v) => void save(spec.key, v)} saving={saving} />
          ))}
        </SettingsPanel>
        <SettingsPanel title="الإعدادات التشغيلية">
          {ONYX_OPERATIONAL_TEXTS.map((spec) => (
            <SettingInput key={spec.key} label={spec.label} value={(map[spec.key] as string) ?? ''} onSave={(v) => void save(spec.key, v)} saving={saving} />
          ))}
        </SettingsPanel>
        {!canEdit && <p style={quiet}>الحفظ لمسؤول/مدير المؤسسة فقط.</p>}
      </>}
    </div>
  );
}

export function WhatsAppIntegrationSettingsPanel() {
  const keys = useMemo(() => [
    ...WHATSAPP_TEXTS.map((s) => s.key),
    ...WHATSAPP_TOGGLES.map((s) => s.key),
    'whatsapp_live_mode',
  ], []);
  const { map, loading, error, refetch } = useIntegrationSettings(keys);
  const [saving, setSaving] = useState(false);

  async function save(key: string, value: unknown) {
    setSaving(true);
    try {
      await updateSetting(key, value, 'integrations');
      refetch();
    } finally {
      setSaving(false);
    }
  }

  const liveMode = map.whatsapp_live_mode === true;

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 16, background: 'var(--card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <strong style={{ fontSize: 14 }}>وضع التشغيل</strong>
            <p style={quiet}>القوالب والإشعارات مُعدّة ومرتبطة بأحداث الطلبات، ولا يُنفَّذ إرسال حقيقي عبر Meta قبل توفير بيانات الاعتماد وتفعيل الربط.</p>
          </div>
          <span style={{ padding: '6px 12px', borderRadius: 999, background: liveMode ? 'var(--success, #166534)' : 'var(--muted, #f1f5f9)', color: liveMode ? '#fff' : 'var(--foreground)', fontSize: 12, fontWeight: 800 }}>
            {liveMode ? 'الإرسال مفعّل' : 'جاهز بلا إرسال حقيقي'}
          </span>
        </div>
      </div>
      {loading ? <p style={quiet}>جارٍ التحميل…</p> : error ? <p style={quiet}>تعذر تحميل إعدادات التكامل؛ حدّث الصفحة.</p> : <>
        <SettingsPanel title="بيانات الاتصال (Meta)">
          <SettingInput label="رقم المتجر الرسمي" value={(map.whatsapp_business_phone as string) ?? ''} onSave={(v) => void save('whatsapp_business_phone', v)} saving={saving} />
          {WHATSAPP_TEXTS.filter((s) => s.key !== 'whatsapp_business_phone').map((spec) => (
            <SettingInput key={spec.key} label={spec.label} value={(map[spec.key] as string) ?? ''} onSave={(v) => void save(spec.key, v)} saving={saving} />
          ))}
        </SettingsPanel>
        <SettingsPanel title="القوالب والإشعارات المرتبطة بأحداث الطلبات">
          {WHATSAPP_TOGGLES.map((spec) => (
            <SettingToggle key={spec.key} label={spec.label} value={(map[spec.key] as boolean) ?? false} onSave={(v) => void save(spec.key, v)} saving={saving} />
          ))}
        </SettingsPanel>
      </>}
    </div>
  );
}
