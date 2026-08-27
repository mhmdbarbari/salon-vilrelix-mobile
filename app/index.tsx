import { useCallback, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/ScreenContainer";
import { LanguageToggle } from "@/components/LanguageToggle";
import { getAllSessions, type StoredSession } from "@/lib/session";

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const [code, setCode] = useState("");
  const [sessions, setSessions] = useState<StoredSession[]>([]);

  useFocusEffect(
    useCallback(() => {
      getAllSessions().then(setSessions);
    }, [])
  );

  function goToCode() {
    const slug = code.trim();
    if (!slug) return;
    router.push(`/salon/${encodeURIComponent(slug)}`);
  }

  return (
    <ScreenContainer>
      <View className="flex-1 items-center justify-center gap-8">
        <View className="items-center">
          <View className="mb-5 h-20 w-20 items-center justify-center rounded-full bg-espresso">
            <Text className="text-3xl text-gold" style={{ fontFamily: "Georgia" }}>
              V
            </Text>
          </View>
          <Text className="text-center text-3xl text-espresso" style={{ fontFamily: "Georgia" }}>
            {t("welcome.title")}
          </Text>
          <Text className="mt-2 text-center text-sm text-espresso-soft">{t("welcome.subtitle")}</Text>
        </View>

        <View className="w-full gap-3">
          <Pressable
            onPress={() => router.push("/scan")}
            className="items-center rounded-xl bg-espresso py-4"
          >
            <Text className="text-lg font-black text-porcelain">{t("welcome.scanQr")}</Text>
          </Pressable>

          <View className="flex-row items-center gap-2">
            <View className="h-px flex-1 bg-gold/30" />
            <Text className="text-xs text-espresso-soft">{t("welcome.enterCodeManually")}</Text>
            <View className="h-px flex-1 bg-gold/30" />
          </View>

          <TextInput
            value={code}
            onChangeText={setCode}
            autoCapitalize="none"
            placeholder={t("welcome.codePlaceholder") ?? undefined}
            className="rounded-xl border border-espresso/20 bg-white px-4 py-3 text-center text-espresso"
          />

          <Pressable
            onPress={goToCode}
            disabled={!code.trim()}
            className="items-center rounded-xl border border-espresso py-4"
            style={{ opacity: code.trim() ? 1 : 0.4 }}
          >
            <Text className="text-base font-bold text-espresso">{t("welcome.continueButton")}</Text>
          </Pressable>
        </View>

        {sessions.length > 0 ? (
          <View className="w-full">
            <Text className="mb-3 text-center text-sm font-bold text-espresso-soft">
              {t("welcome.myCards")}
            </Text>
            <View className="gap-2">
              {sessions.map((session) => (
                <Pressable
                  key={session.salonId}
                  onPress={() =>
                    router.push({
                      pathname: "/portal/[customerId]",
                      params: { customerId: session.customerId, salonSlug: session.salonSlug },
                    })
                  }
                  className="flex-row items-center justify-between rounded-xl border border-gold/20 bg-white px-4 py-3"
                >
                  <Text className="font-bold text-espresso">{session.salonName}</Text>
                  <Text className="text-xs text-gold-deep">{t("welcome.openCard")}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </View>

      <LanguageToggle />
    </ScreenContainer>
  );
}
