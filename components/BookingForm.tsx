import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/contexts/LanguageContext";
import { getAvailableSlots, createAppointment, ApiError } from "@/lib/api";
import type { Service, StaffUser, TimeSlot } from "@/lib/types";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function nextDays(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

function formatDayLabel(iso: string, locale: "ar" | "en") {
  return new Date(iso).toLocaleDateString(locale === "ar" ? "ar-JO" : "en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`rounded-full border px-4 py-2 ${
        selected ? "border-espresso bg-espresso" : "border-espresso/20"
      }`}
    >
      <Text className={`text-sm font-bold ${selected ? "text-porcelain" : "text-espresso-soft"}`}>
        {label}
      </Text>
    </Pressable>
  );
}

export function BookingForm({
  salonId,
  services,
  staff = [],
  prefillName,
  prefillPhone,
}: {
  salonId: string;
  services: Service[];
  staff?: StaffUser[];
  prefillName?: string;
  prefillPhone?: string;
}) {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const activeServices = services.filter((service) => service.isActive);

  const [serviceId, setServiceId] = useState(activeServices[0]?.id ?? "");
  const [staffId, setStaffId] = useState(staff[0]?.id ?? "");
  const [slotDate, setSlotDate] = useState(todayIso());
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotTime, setSlotTime] = useState("");
  const [customerName, setCustomerName] = useState(prefillName ?? "");
  const [customerPhone, setCustomerPhone] = useState(prefillPhone ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const requiresStaff = staff.length > 0;
  const days = nextDays(7);

  useEffect(() => {
    if (!serviceId || !slotDate) return;
    if (requiresStaff && !staffId) return;

    setSlotTime("");
    setLoadingSlots(true);

    getAvailableSlots({ salonId, serviceId, slotDate, staffId: staffId || undefined })
      .then((data) => setSlots(data.slots ?? []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [salonId, serviceId, staffId, slotDate, requiresStaff]);

  async function submit() {
    setError("");
    setSuccess("");

    if (
      !serviceId ||
      !slotTime ||
      !customerName.trim() ||
      !customerPhone.trim() ||
      (requiresStaff && !staffId)
    ) {
      setError(t("booking.validationError"));
      return;
    }

    setSubmitting(true);

    try {
      await createAppointment({
        salonId,
        serviceId,
        staffId: staffId || undefined,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        slotDate,
        slotTime,
      });

      setSuccess(t("booking.bookingSuccess"));
      setSlotTime("");

      const refreshed = await getAvailableSlots({
        salonId,
        serviceId,
        slotDate,
        staffId: staffId || undefined,
      });
      setSlots(refreshed.slots ?? []);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("booking.bookingFailed"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View className="rounded-[28px] border border-espresso/12 bg-white p-5">
      <Text className="mb-2 text-lg font-bold text-espresso">{t("booking.chooseServiceLabel")}</Text>
      <View className="mb-5 flex-row flex-wrap gap-2">
        {activeServices.map((service) => (
          <Chip
            key={service.id}
            label={service.name}
            selected={serviceId === service.id}
            onPress={() => setServiceId(service.id)}
          />
        ))}
        {activeServices.length === 0 && (
          <Text className="text-sm text-espresso-soft">{t("booking.noServicesAvailable")}</Text>
        )}
      </View>

      {requiresStaff && (
        <>
          <Text className="mb-2 text-lg font-bold text-espresso">{t("booking.chooseStaffLabel")}</Text>
          <View className="mb-5 flex-row flex-wrap gap-2">
            {staff.map((employee) => (
              <Chip
                key={employee.id}
                label={employee.fullName}
                selected={staffId === employee.id}
                onPress={() => setStaffId(employee.id)}
              />
            ))}
          </View>
        </>
      )}

      <Text className="mb-2 text-lg font-bold text-espresso">{t("booking.chooseDayLabel")}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-5">
        <View className="flex-row gap-2">
          {days.map((day) => (
            <Chip
              key={day}
              label={formatDayLabel(day, locale)}
              selected={slotDate === day}
              onPress={() => setSlotDate(day)}
            />
          ))}
        </View>
      </ScrollView>

      <Text className="mb-2 text-lg font-bold text-espresso">{t("booking.availableSlotsLabel")}</Text>
      <View className="mb-6 flex-row flex-wrap gap-2">
        {requiresStaff && !staffId && (
          <Text className="w-full text-center text-sm text-espresso-soft">
            {t("booking.chooseStaffFirst")}
          </Text>
        )}

        {(!requiresStaff || staffId) && loadingSlots && (
          <ActivityIndicator color="#2b1810" className="w-full" />
        )}

        {(!requiresStaff || staffId) && !loadingSlots && slots.length === 0 && (
          <Text className="w-full text-center text-sm text-espresso-soft">
            {t("booking.noSlotsForDay")}
          </Text>
        )}

        {(!requiresStaff || staffId) &&
          !loadingSlots &&
          slots.map((slot) => (
            <Pressable
              key={slot.time}
              disabled={!slot.available}
              onPress={() => setSlotTime(slot.time)}
              style={{ width: "31%" }}
              className={`items-center rounded-xl border px-2 py-2 ${
                !slot.available
                  ? "border-transparent bg-terracotta-light"
                  : slotTime === slot.time
                    ? "border-gold bg-gold"
                    : "border-espresso/15"
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  !slot.available
                    ? "text-terracotta line-through"
                    : slotTime === slot.time
                      ? "text-espresso"
                      : "text-espresso"
                }`}
              >
                {slot.available ? slot.time : t("booking.booked")}
              </Text>
            </Pressable>
          ))}
      </View>

      <Text className="mb-2 text-lg font-bold text-espresso">{t("booking.fullNameLabel")}</Text>
      <TextInput
        value={customerName}
        onChangeText={setCustomerName}
        className="mb-5 rounded-xl border border-espresso/20 px-4 py-3 text-espresso"
      />

      <Text className="mb-2 text-lg font-bold text-espresso">{t("booking.phoneLabel")}</Text>
      <TextInput
        value={customerPhone}
        onChangeText={setCustomerPhone}
        keyboardType="phone-pad"
        className="mb-6 rounded-xl border border-espresso/20 px-4 py-3 text-espresso"
      />

      {error ? (
        <View className="mb-4 rounded-xl bg-red-50 p-3">
          <Text className="text-center text-sm font-bold text-red-700">{error}</Text>
        </View>
      ) : null}

      {success ? (
        <View className="mb-4 rounded-xl bg-sage-light p-3">
          <Text className="text-center text-sm font-bold text-sage-deep">{success}</Text>
        </View>
      ) : null}

      <Pressable
        disabled={submitting || !slotTime}
        onPress={submit}
        className="items-center rounded-xl bg-espresso py-4 disabled:opacity-40"
        style={{ opacity: submitting || !slotTime ? 0.4 : 1 }}
      >
        <Text className="text-lg font-black text-porcelain">
          {submitting ? t("booking.booking") : t("booking.confirmBooking")}
        </Text>
      </Pressable>
    </View>
  );
}
