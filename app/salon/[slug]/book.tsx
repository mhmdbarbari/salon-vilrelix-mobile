import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/ScreenContainer";
import { BookingForm } from "@/components/BookingForm";
import { ApiError, getSalonBundle } from "@/lib/api";
import type { SalonBundle } from "@/lib/types";

export default function DirectBookingScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t } = useTranslation();
  const [bundle, setBundle] = useState<SalonBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    getSalonBundle(slug)
      .then(setBundle)
      .catch((err) => setError(err instanceof ApiError ? err.message : t("common.networkError")))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#2b1810" />
        </View>
      </ScreenContainer>
    );
  }

  if (error || !bundle) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center gap-3">
          <Text className="text-center text-base font-bold text-terracotta">
            {error || t("common.salonNotFound")}
          </Text>
          <Pressable onPress={() => router.back()}>
            <Text className="text-sm text-espresso-soft underline">{t("common.back")}</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View className="mb-9 items-center">
        <View className="mb-5 h-20 w-20 items-center justify-center rounded-full bg-espresso">
          <Text className="text-3xl text-gold" style={{ fontFamily: "Georgia" }}>
            {bundle.salon.name.charAt(0)}
          </Text>
        </View>
        <Text className="mb-2 text-[10px] uppercase tracking-[3px] text-gold-deep">
          {t("booking.eyebrow")}
        </Text>
        <Text className="mb-3 text-center text-4xl text-espresso" style={{ fontFamily: "Georgia" }}>
          {bundle.salon.name}
        </Text>
        <Text className="text-center text-sm text-espresso-soft">{t("booking.subtitle")}</Text>
      </View>

      <BookingForm salonId={bundle.salon.id} services={bundle.services} staff={bundle.staff} />
    </ScreenContainer>
  );
}
