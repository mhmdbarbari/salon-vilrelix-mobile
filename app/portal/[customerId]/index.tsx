import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { ScreenContainer } from "@/components/ScreenContainer";
import { LanguageToggle } from "@/components/LanguageToggle";
import { CustomerQrView } from "@/components/CustomerQrView";
import { useCustomerBundle } from "@/contexts/CustomerBundleContext";

export default function CardTab() {
  const { t } = useTranslation();
  const { bundle } = useCustomerBundle();
  if (!bundle) return null;

  const { customer, salon, loyaltySettings } = bundle;
  const stampsRequired = loyaltySettings?.stampsRequired ?? 6;
  const rewardDescription = loyaltySettings?.rewardDescription ?? t("customerPortal.defaultReward");

  return (
    <ScreenContainer>
      <View className="mb-6 items-center">
        <Text className="text-[10px] uppercase tracking-[3px] text-gold-deep">
          {t("customerPortal.welcomeEyebrow")}
        </Text>
        <Text className="text-center text-3xl text-espresso" style={{ fontFamily: "Georgia" }}>
          {salon.name}
        </Text>
      </View>

      <CustomerQrView
        customer={customer}
        salonSlug={salon.slug}
        stampsRequired={stampsRequired}
        rewardDescription={rewardDescription}
      />

      <LanguageToggle />
    </ScreenContainer>
  );
}
