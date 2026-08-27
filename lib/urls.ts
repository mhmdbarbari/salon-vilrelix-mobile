import { API_BASE_URL } from "./config";

export function getSalonRegistrationUrl(slug: string): string {
  return `${API_BASE_URL}/r/${slug}`;
}

// هذا هو الرابط يلي ينطبع جوا QR العميلة. لما الموظفة تمسحه من صفحة الويب
// (لوحة تحكم الصالون) بتفتح مباشرة صفحة الختام - نفس منطق الموقع بالضبط.
export function getCustomerStaffStampUrl(salonSlug: string, qrCodeToken: string): string {
  return `${API_BASE_URL}/dashboard/${salonSlug}/stamp/${qrCodeToken}`;
}

export function getCustomerCardUrl(customerId: string): string {
  return `${API_BASE_URL}/c/${customerId}`;
}

// رمز QR الأمامي (على مكتب الصالون) بيشفّر رابط "/r/{slug}" — بنستخرج منه
// الـ slug فقط حتى نكمل التسجيل جوا التطبيق بدل ما نطلع عالمتصفح.
export function parseSalonSlugFromScannedValue(value: string): string | null {
  const trimmed = value.trim();

  try {
    const url = new URL(trimmed);
    const match = url.pathname.match(/\/r\/([^/]+)/);
    if (match) return decodeURIComponent(match[1]);
    return null;
  } catch {
    // مش رابط كامل - نتعامل معه كـ slug مباشر إذا كان شكله معقول
    if (/^[a-zA-Z0-9؀-ۿ-]+$/.test(trimmed)) {
      return trimmed;
    }
    return null;
  }
}
