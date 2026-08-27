import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useTranslation } from "react-i18next";
import { createCustomerMessage } from "@/lib/api";
import type { MessageType } from "@/lib/types";

export function CustomerMessageForm({ customerId, salonId }: { customerId: string; salonId: string }) {
  const { t } = useTranslation();
  const [type, setType] = useState<MessageType>("review");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!content.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      await createCustomerMessage({
        customerId,
        salonId,
        type,
        content,
        rating: type === "review" ? rating : null,
      });
      setResult(t("customerPortal.messageSent"));
      setContent("");
    } catch {
      setResult(t("common.error"));
    } finally {
      setLoading(false);
    }
  }

  const typeOptions: { value: MessageType; label: string }[] = [
    { value: "review", label: t("customerPortal.typeReview") },
    { value: "complaint", label: t("customerPortal.typeComplaint") },
    { value: "inquiry", label: t("customerPortal.typeInquiry") },
  ];

  return (
    <View className="rounded-2xl border border-gold/20 bg-white p-5 shadow-sm">
      <Text className="mb-3 text-lg font-bold text-ink">{t("customerPortal.messageFormTitle")}</Text>

      <View className="mb-3 flex-row gap-2">
        {typeOptions.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => setType(option.value)}
            className={`flex-1 items-center rounded-xl border px-3 py-3 ${
              type === option.value ? "border-ink bg-ink" : "border-black/10 bg-cream"
            }`}
          >
            <Text className={`text-xs font-bold ${type === option.value ? "text-cream" : "text-ink"}`}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {type === "review" ? (
        <View className="mb-3 flex-row justify-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <Pressable key={star} onPress={() => setRating(star)}>
              <Text className="text-2xl" style={{ color: star <= rating ? "#b68a4e" : "rgba(0,0,0,0.15)" }}>
                ★
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <TextInput
        value={content}
        onChangeText={setContent}
        multiline
        numberOfLines={4}
        placeholder={t("customerPortal.messagePlaceholder") ?? undefined}
        className="rounded-xl border border-black/10 bg-cream px-4 py-3 text-sm text-ink"
        style={{ minHeight: 96, textAlignVertical: "top" }}
      />

      <Pressable
        disabled={loading || !content.trim()}
        onPress={submit}
        className="mt-3 items-center rounded-xl px-5 py-3"
        style={{ backgroundColor: "#231f1c", opacity: loading || !content.trim() ? 0.4 : 1 }}
      >
        <Text className="font-semibold text-cream">
          {loading ? t("customerPortal.sending") : t("customerPortal.sendToSalon")}
        </Text>
      </Pressable>

      {result ? (
        <Text className="mt-3 rounded-xl bg-cream p-3 text-center text-sm text-ink">{result}</Text>
      ) : null}
    </View>
  );
}
