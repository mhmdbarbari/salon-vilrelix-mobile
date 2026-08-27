import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Alert, I18nManager } from "react-native";
import { useTranslation } from "react-i18next";
import "@/lib/i18n";
import type { AppLocale } from "@/lib/i18n";

const LOCALE_STORAGE_KEY = "virelix_locale";

interface LanguageContextValue {
  locale: AppLocale;
  isRTL: boolean;
  setLocale: (locale: AppLocale) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const [locale, setLocaleState] = useState<AppLocale>("ar");

  useEffect(() => {
    AsyncStorage.getItem(LOCALE_STORAGE_KEY).then((stored) => {
      if (stored === "ar" || stored === "en") {
        setLocaleState(stored);
        i18n.changeLanguage(stored);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = async (next: AppLocale) => {
    const nextIsRTL = next === "ar";
    const restartNeeded = nextIsRTL !== I18nManager.isRTL;

    await AsyncStorage.setItem(LOCALE_STORAGE_KEY, next);
    await i18n.changeLanguage(next);
    setLocaleState(next);

    if (restartNeeded) {
      I18nManager.allowRTL(nextIsRTL);
      I18nManager.forceRTL(nextIsRTL);
      Alert.alert(
        next === "ar" ? "أعيدي فتح التطبيق" : "Restart the app",
        next === "ar"
          ? "لازم تسكري التطبيق وتفتحيه من جديد حتى يتغير اتجاه الصفحات بشكل كامل."
          : "Please close and reopen the app for the layout direction to fully update."
      );
    }
  };

  return (
    <LanguageContext.Provider value={{ locale, isRTL: locale === "ar", setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
