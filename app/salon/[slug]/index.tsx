import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/ScreenContainer";
import { LanguageToggle } from "@/components/LanguageToggle";
import { RegistrationForm } from "@/components/RegistrationForm";
import { ApiError, getSalonBundle } from "@/lib/api";
import { getSessionForSalon, saveSession } from "@/lib/session";
import type { SalonBundle } from "@/lib/types";

export default function SalonEntryScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t } = useTranslation();
  const [bundle, setBundle] = useState<SalonBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError("");

    getSalonBundle(slug)
      .then(setBundle)
      .catch((err) => setError(err instanceof ApiError ? err.message : t("common.networkError")))
      .finally(() => setLoading(false));
  }, [slug]);

  // إذا كان عندها حساب محفوظ عند هالصالون من قبل، منروّح عالبطاقة مباشرة
  // بدل ما نعرض فورم التسجيل من جديد - نفس منطق الكوكي بالموقع.
  useFocusEffect(
    useCallback(() => {
      if (!slug) return;
      setCheckingSession(true);
      getSessionForSalon(slug).then((session) => {
        if (session) {
          router.replace({
            pathname: "/portal/[customerId]",
            params: { customerId: session.customerId, salonSlug: session.salonSlug },
          });
        } else {
          setCheckingSession(false);
        }
      });
    }, [slug])
  );

  async function handleSuccess(customerId: string) {
    if (!bundle) return;
    await saveSession({
      salonId: bundle.salon.id,
      salonSlug: bundle.salon.slug,
      salonName: bundle.salon.name,
      customerId,
    });
    router.replace({
      pathname: "/portal/[customerId]",
      params: { customerId, salonSlug: bundle.salon.slug },
    });
  }

  if (loading || checkingSession) {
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
          {t("customerRegister.eyebrow")}
        </Text>
        <Text className="mb-3 text-center text-4xl text-espresso" style={{ fontFamily: "Georgia" }}>
          {bundle.salon.name}
        </Text>
        <Text className="text-center text-sm text-espresso-soft">{t("customerRegister.subtitle")}</Text>
      </View>

      <RegistrationForm salonId={bundle.salon.id} services={bundle.services} onSuccess={handleSuccess} />

      <Pressable
        onPress={() => router.push(`/salon/${encodeURIComponent(bundle.salon.slug)}/book`)}
        className="mt-5 items-center"
      >
        <Text className="text-sm font-bold text-espresso-soft underline">
          {t("booking.eyebrow")}
        </Text>
      </Pressable>

      <LanguageToggle />
    </ScreenContainer>
  );
}
