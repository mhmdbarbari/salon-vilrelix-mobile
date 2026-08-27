import { Pressable, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/contexts/LanguageContext";

export function LanguageToggle() {
  const { t } = useTranslation();
  const { locale, setLocale } = useLanguage();

  return (
    <Pressable
      onPress={() => setLocale(locale === "ar" ? "en" : "ar")}
      className="absolute bottom-5 left-5 z-10 h-11 w-11 items-center justify-center rounded-full bg-espresso shadow-lg"
    >
      <Text className="text-xs font-bold text-gold-light">{t("common.languageToggle")}</Text>
    </Pressable>
  );
}
