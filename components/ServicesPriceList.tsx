import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import type { Service } from "@/lib/types";

export function ServicesPriceList({ services }: { services: Service[] }) {
  const { t } = useTranslation();
  const activeServices = services.filter((service) => service.isActive);

  return (
    <View className="rounded-[24px] border border-gold/15 bg-white p-6 shadow-lg">
      <Text className="mb-5 text-center text-xl font-bold text-espresso">
        {t("servicesPriceList.title")}
      </Text>

      {activeServices.length === 0 && (
        <Text className="text-center text-sm text-espresso-soft">
          {t("servicesPriceList.noServices")}
        </Text>
      )}

      <View className="gap-3">
        {activeServices.map((service) => (
          <View
            key={service.id}
            className="flex-row items-center justify-between gap-4 rounded-2xl border border-gold/12 bg-cream px-4 py-3"
          >
            <View className="flex-1">
              <Text className="font-bold text-espresso">{service.name}</Text>
              {service.description ? (
                <Text className="mt-0.5 text-xs text-espresso-soft">{service.description}</Text>
              ) : null}
              {service.durationMinutes ? (
                <Text className="mt-0.5 text-xs text-espresso-soft">
                  {service.durationMinutes} {t("servicesPriceList.minutesSuffix")}
                </Text>
              ) : null}
            </View>
            <Text className="shrink-0 text-lg text-gold-deep" style={{ fontFamily: "Georgia" }}>
              {service.price} JD
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
