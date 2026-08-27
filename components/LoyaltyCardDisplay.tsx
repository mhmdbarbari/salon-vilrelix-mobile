import { LinearGradient } from "expo-linear-gradient";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";

interface LoyaltyCardProps {
  customerName: string;
  stampCount: number;
  stampsRequired: number;
  rewardDescription: string;
  isRewardEarned?: boolean;
}

// بطاقة الولاء - نفس تصميم الموقع: بطاقة إسبريسو غامقة بحواف ذهبية
// وميداليات أختام دائرية بتتعبى تدريجياً.
export function LoyaltyCardDisplay({
  customerName,
  stampCount,
  stampsRequired,
  rewardDescription,
  isRewardEarned = false,
}: LoyaltyCardProps) {
  const { t } = useTranslation();
  const stamps = Array.from({ length: stampsRequired }, (_, i) => i < stampCount);

  return (
    <View className="overflow-hidden rounded-[28px] bg-espresso p-7 shadow-2xl">
      <View className="absolute inset-[10px] rounded-2xl border border-gold/35" />

      <View className="flex-row items-center gap-2 mb-1.5">
        <View className="h-px flex-1 bg-gold/30" />
        <Text className="shrink-0 text-[10px] tracking-[3px] uppercase text-gold-light/80">
          {t("loyaltyCard.label")}
        </Text>
        <View className="h-px flex-1 bg-gold/30" />
      </View>

      <Text className="mb-7 mt-3 text-center text-3xl text-porcelain" style={{ fontFamily: "Georgia" }}>
        {customerName}
      </Text>

      <View className="mb-7 flex-row flex-wrap justify-between gap-y-3">
        {stamps.map((isFilled, i) => (
          <View key={i} style={{ width: "30%", aspectRatio: 1 }}>
            {isFilled ? (
              <LinearGradient
                colors={["#d9b878", "#b68a4e", "#8a6530"]}
                style={{
                  flex: 1,
                  borderRadius: 999,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text className="text-lg text-espresso">✦</Text>
              </LinearGradient>
            ) : (
              <View className="flex-1 items-center justify-center rounded-full border border-dashed border-gold/25">
                <Text className="text-[11px] text-gold/35">{i + 1}</Text>
              </View>
            )}
          </View>
        ))}
      </View>

      <View className="mb-4 h-px bg-gold/20" />

      <View className="flex-row items-center justify-between">
        <Text className="flex-1 text-sm text-porcelain/75">
          {isRewardEarned ? t("loyaltyCard.rewardEarned") : rewardDescription}
        </Text>
        <Text className="text-lg text-gold-light" style={{ fontFamily: "Georgia" }}>
          {stampCount} / {stampsRequired}
        </Text>
      </View>
    </View>
  );
}
