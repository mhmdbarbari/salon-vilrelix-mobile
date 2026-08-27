import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { parseSalonSlugFromScannedValue } from "@/lib/urls";

export default function ScanScreen() {
  const { t } = useTranslation();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [error, setError] = useState("");

  function handleScanned({ data }: { data: string }) {
    if (scanned) return;
    setScanned(true);

    const slug = parseSalonSlugFromScannedValue(data);
    if (!slug) {
      setError(t("welcome.invalidQr"));
      setScanned(false);
      return;
    }

    router.replace(`/salon/${encodeURIComponent(slug)}`);
  }

  if (!permission) {
    return <View className="flex-1 bg-espresso" />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-porcelain px-8">
        <Text className="mb-3 text-center text-xl font-bold text-espresso">
          {t("welcome.cameraPermissionTitle")}
        </Text>
        <Text className="mb-6 text-center text-sm text-espresso-soft">
          {t("welcome.cameraPermissionBody")}
        </Text>
        <Pressable onPress={requestPermission} className="rounded-xl bg-espresso px-6 py-4">
          <Text className="font-bold text-porcelain">{t("welcome.cameraPermissionButton")}</Text>
        </Pressable>
        <Pressable onPress={() => router.back()} className="mt-4">
          <Text className="text-sm text-espresso-soft underline">{t("common.back")}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={scanned ? undefined : handleScanned}
      />

      <View className="absolute inset-x-0 bottom-0 items-center gap-3 bg-black/60 px-8 pb-10 pt-6">
        <Text className="text-center text-base font-bold text-white">{t("welcome.scannerTitle")}</Text>
        <Text className="text-center text-xs text-white/70">{t("welcome.scannerHint")}</Text>
        {error ? <Text className="text-center text-sm font-bold text-terracotta-light">{error}</Text> : null}
        <Pressable onPress={() => router.back()} className="mt-2 rounded-full border border-white/40 px-5 py-2">
          <Text className="text-sm text-white">{t("common.cancel")}</Text>
        </Pressable>
      </View>
    </View>
  );
}
