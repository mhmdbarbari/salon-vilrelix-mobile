import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { router, Tabs, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Ionicons } from "@expo/vector-icons";
import { CustomerBundleProvider, useCustomerBundle } from "@/contexts/CustomerBundleContext";

function PortalTabs() {
  const { t } = useTranslation();
  const { bundle, loading, error } = useCustomerBundle();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-porcelain">
        <ActivityIndicator color="#2b1810" />
      </View>
    );
  }

  if (error || !bundle) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-porcelain px-8">
        <Text className="text-center text-base font-bold text-terracotta">
          {error || t("common.error")}
        </Text>
        <Pressable onPress={() => router.replace("/")}>
          <Text className="text-sm text-espresso-soft underline">{t("common.back")}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#2b1810",
        tabBarInactiveTintColor: "#6b5346",
        tabBarStyle: { backgroundColor: "#fdf9f4" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("customerPortal.tabCard"),
          tabBarIcon: ({ color, size }) => <Ionicons name="qr-code" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          title: t("customerPortal.tabServices"),
          tabBarIcon: ({ color, size }) => <Ionicons name="pricetag" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="booking"
        options={{
          title: t("customerPortal.tabBooking"),
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: t("customerPortal.tabMessages"),
          tabBarIcon: ({ color, size }) => <Ionicons name="chatbubble-ellipses" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}

export default function PortalLayout() {
  const { customerId } = useLocalSearchParams<{ customerId: string }>();

  if (!customerId) return null;

  return (
    <CustomerBundleProvider customerId={customerId}>
      <PortalTabs />
    </CustomerBundleProvider>
  );
}
