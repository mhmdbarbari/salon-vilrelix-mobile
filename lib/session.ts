import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

// ما في نظام تسجيل دخول حقيقي (JWT) لهيدا الـ backend من ناحية العميلة —
// نفس منطق الموقع بالضبط: الـ customerId هو "المفتاح" وبس، فبنخزّنه محلياً
// بمكان آمن بدل الكوكيز يلي بيستخدمها المتصفح. SecureStore مش مدعومة على
// الويب، فبنستخدم AsyncStorage هناك بس (الويب مو هدف حقيقي للتطبيق أصلاً).
const SESSIONS_KEY = "virelix_customer_sessions";

export interface StoredSession {
  salonId: string;
  salonSlug: string;
  salonName: string;
  customerId: string;
}

async function readSessions(): Promise<StoredSession[]> {
  const raw =
    Platform.OS === "web"
      ? await AsyncStorage.getItem(SESSIONS_KEY)
      : await SecureStore.getItemAsync(SESSIONS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as StoredSession[];
  } catch {
    return [];
  }
}

async function writeSessions(sessions: StoredSession[]) {
  const value = JSON.stringify(sessions);
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(SESSIONS_KEY, value);
  } else {
    await SecureStore.setItemAsync(SESSIONS_KEY, value);
  }
}

export async function getAllSessions(): Promise<StoredSession[]> {
  return readSessions();
}

export async function getSessionForSalon(salonSlug: string): Promise<StoredSession | null> {
  const sessions = await readSessions();
  return sessions.find((s) => s.salonSlug === salonSlug) ?? null;
}

export async function saveSession(session: StoredSession): Promise<void> {
  const sessions = await readSessions();
  const next = sessions.filter((s) => s.salonId !== session.salonId);
  next.unshift(session);
  await writeSessions(next.slice(0, 20));
}

export async function removeSession(salonId: string): Promise<void> {
  const sessions = await readSessions();
  await writeSessions(sessions.filter((s) => s.salonId !== salonId));
}
