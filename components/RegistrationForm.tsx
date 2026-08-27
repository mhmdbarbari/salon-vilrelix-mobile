import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useTranslation } from "react-i18next";
import { lookupCustomer, registerCustomer, ApiError } from "@/lib/api";
import type { Service } from "@/lib/types";

export function RegistrationForm({
  salonId,
  services,
  onSuccess,
}: {
  salonId: string;
  services: Service[];
  onSuccess: (customerId: string) => void;
}) {
  const { t } = useTranslation();
  const activeServices = services.filter((service) => service.isActive);

  const [step, setStep] = useState<"login" | "form">("login");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [checkingLogin, setCheckingLogin] = useState(false);
  const [newAccountNotice, setNewAccountNotice] = useState(false);
  const [error, setError] = useState("");

  const isPasswordValid =
    password.trim().length >= 6 && /[a-zA-Z]/.test(password) && /[0-9]/.test(password);

  const isValid =
    fullName.trim().length > 1 &&
    phone.trim().length >= 9 &&
    isPasswordValid &&
    serviceId !== "" &&
    rating > 0;

  async function login() {
    if (phone.trim().length < 9 || password.trim().length < 6) {
      setError(t("customerRegister.loginValidationError"));
      return;
    }

    setCheckingLogin(true);
    setError("");

    try {
      const data = await lookupCustomer({ salonId, phone: phone.trim(), password });
      onSuccess(data.customer.id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("customerRegister.wrongPassword"));
    } finally {
      setCheckingLogin(false);
    }
  }

  async function submit() {
    if (!isValid) {
      setError(t("customerRegister.validationError"));
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await registerCustomer({
        salonId,
        fullName: fullName.trim(),
        phone: phone.trim(),
        password,
        mostInterestedServiceId: serviceId,
        initialRating: rating,
      });
      onSuccess(data.customer.id);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("customerRegister.registerFailed"));
    } finally {
      setLoading(false);
    }
  }

  if (step === "login") {
    return (
      <View className="rounded-[28px] border border-espresso bg-white p-5">
        <Text className="mb-2 text-lg font-bold text-espresso">{t("customerRegister.phoneLabel")}</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          className="mb-5 rounded-xl border border-espresso px-4 py-3 text-espresso"
        />

        <Text className="mb-2 text-lg font-bold text-espresso">{t("customerRegister.passwordLabel")}</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          className="mb-2 rounded-xl border border-espresso px-4 py-3 text-espresso"
        />

        <Text className="mb-5 text-sm text-espresso-soft">{t("customerRegister.phoneStepHint")}</Text>

        {error ? (
          <View className="mb-4 rounded-xl bg-red-50 p-3">
            <Text className="text-center text-sm font-bold text-red-700">{error}</Text>
          </View>
        ) : null}

        <Pressable
          disabled={checkingLogin}
          onPress={login}
          className="items-center rounded-xl py-4"
          style={{ backgroundColor: checkingLogin ? "#d8c8bf" : "#3d2116" }}
        >
          <Text className="text-lg font-black text-white">
            {checkingLogin ? t("customerRegister.checkingPhone") : t("customerRegister.continue")}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            setNewAccountNotice(true);
            setStep("form");
            setError("");
          }}
          className="mt-3 items-center"
        >
          <Text className="text-sm font-bold text-espresso-soft underline">
            {t("customerRegister.noAccountYet")}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="rounded-[28px] border border-espresso bg-white p-5">
      {newAccountNotice ? (
        <View className="mb-5 rounded-xl bg-gold/10 p-3">
          <Text className="text-center text-sm font-bold text-espresso">
            {t("customerRegister.newAccountNotice")}
          </Text>
        </View>
      ) : null}

      <Text className="mb-2 text-lg font-bold text-espresso">{t("customerRegister.fullNameLabel")}</Text>
      <TextInput
        value={fullName}
        onChangeText={setFullName}
        className="mb-5 rounded-xl border border-espresso px-4 py-3 text-espresso"
      />

      <Text className="mb-2 text-lg font-bold text-espresso">{t("customerRegister.phoneLabel")}</Text>
      <TextInput
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        className="mb-5 rounded-xl border border-espresso px-4 py-3 text-espresso"
      />

      <Text className="mb-2 text-lg font-bold text-espresso">{t("customerRegister.passwordLabel")}</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        className="mb-5 rounded-xl border border-espresso px-4 py-3 text-espresso"
      />

      <Text className="mb-2 text-lg font-bold text-espresso">
        {t("customerRegister.interestedServiceLabel")}
      </Text>
      <View className="mb-6 flex-row flex-wrap gap-2">
        {activeServices.map((service) => (
          <Pressable
            key={service.id}
            onPress={() => setServiceId(service.id)}
            className={`rounded-full border px-4 py-2 ${
              serviceId === service.id ? "border-espresso bg-espresso" : "border-espresso/20"
            }`}
          >
            <Text className={`text-sm font-bold ${serviceId === service.id ? "text-porcelain" : "text-espresso-soft"}`}>
              {service.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text className="mb-3 text-center text-lg font-bold text-espresso">
        {t("customerRegister.rateSalon")}
      </Text>
      <View className="mb-6 flex-row justify-center gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <Pressable key={star} onPress={() => setRating(star)}>
            <Text className="text-3xl" style={{ color: star <= rating ? "#3d2116" : "#d8c8bf" }}>
              ★
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? (
        <View className="mb-4 rounded-xl bg-red-50 p-3">
          <Text className="text-center text-sm font-bold text-red-700">{error}</Text>
        </View>
      ) : null}

      <Pressable
        disabled={!isValid || loading}
        onPress={submit}
        className="items-center rounded-xl py-4"
        style={{ backgroundColor: !isValid || loading ? "#d8c8bf" : "#3d2116" }}
      >
        <Text className="text-lg font-black text-white">
          {loading ? t("customerRegister.submitting") : t("customerRegister.submit")}
        </Text>
      </Pressable>
    </View>
  );
}
