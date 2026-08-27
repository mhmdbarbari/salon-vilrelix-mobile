import { useRef, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import ViewShot from "react-native-view-shot";
import { useTranslation } from "react-i18next";
import type { CustomerWithCard } from "@/lib/types";
import { LoyaltyCardDisplay } from "@/components/LoyaltyCardDisplay";
import { getCustomerCardUrl, getCustomerStaffStampUrl } from "@/lib/urls";

interface CustomerQrViewProps {
  customer: CustomerWithCard;
  salonSlug: string;
  stampsRequired: number;
  rewardDescription: string;
}

export function CustomerQrView({
  customer,
  salonSlug,
  stampsRequired,
  rewardDescription,
}: CustomerQrViewProps) {
  const { t } = useTranslation();
  const shotRef = useRef<ViewShot>(null);
  const [status, setStatus] = useState("");

  const staffStampUrl = getCustomerStaffStampUrl(salonSlug, customer.qrCodeToken);
  const customerCardUrl = getCustomerCardUrl(customer.id);

  async function handleSave() {
    setStatus("");

    // مكتبة الصور مدعومة بس على iOS/Android - على الويب (وضع التطوير فقط)
    // منتجاهل الزر بهدوء بدل ما نكسّر الاستيراد الأساسي للشاشة.
    if (Platform.OS === "web") return;

    const MediaLibrary = await import("expo-media-library");
    const permission = await MediaLibrary.requestPermissionsAsync();
    if (!permission.granted) return;

    const uri = await shotRef.current?.capture?.();
    if (!uri) return;

    await MediaLibrary.saveToLibraryAsync(uri);
    setStatus(t("customerPortal.qrSaved"));
  }

  return (
    <View className="gap-6">
      <View className="items-center rounded-[24px] border border-gold/15 bg-white p-7 shadow-lg">
        <Text className="mb-5 text-center text-sm leading-6 text-espresso-soft">
          {t("customerPortal.qrDescription")}
        </Text>

        <ViewShot ref={shotRef} options={{ format: "png", quality: 1 }}>
          <View className="rounded-2xl border border-gold/15 bg-white p-4">
            <QRCode value={staffStampUrl} size={210} color="#231F1C" backgroundColor="#ffffff" />
          </View>
        </ViewShot>

        <Pressable
          onPress={handleSave}
          className="mt-5 w-full items-center rounded-xl border border-gold/50 py-3"
        >
          <Text className="text-sm font-medium text-gold-deep">{t("customerPortal.downloadQr")}</Text>
        </Pressable>

        {status ? <Text className="mt-3 text-xs text-sage-deep">{status}</Text> : null}

        <Text className="mt-3 text-xs text-espresso-soft" numberOfLines={1}>
          {customerCardUrl}
        </Text>
      </View>

      <LoyaltyCardDisplay
        customerName={customer.fullName}
        stampCount={customer.loyaltyCard.stampCount}
        stampsRequired={stampsRequired}
        rewardDescription={rewardDescription}
      />
    </View>
  );
}
