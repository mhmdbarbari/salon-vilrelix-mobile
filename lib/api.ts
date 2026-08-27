import { API_BASE_URL } from "./config";
import type {
  Appointment,
  Customer,
  CustomerBundle,
  CustomerMessage,
  MessageType,
  SalonBundle,
  TimeSlot,
} from "./types";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: { method?: "GET" | "POST" | "PATCH"; body?: unknown } = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers: { "Content-Type": "application/json" },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const json = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(json?.error ?? "حدث خطأ غير متوقع", response.status);
  }

  return json as T;
}

export function getSalonBundle(slug: string) {
  return request<SalonBundle>(`/api/public/salons/${encodeURIComponent(slug)}`);
}

export function getCustomerBundle(customerId: string) {
  return request<CustomerBundle>(`/api/public/customers/${encodeURIComponent(customerId)}`);
}

export function lookupCustomer(input: { salonId: string; phone: string; password: string }) {
  return request<{ customer: Customer }>("/api/customers/lookup", {
    method: "POST",
    body: input,
  });
}

export function registerCustomer(input: {
  salonId: string;
  fullName: string;
  phone: string;
  password: string;
  mostInterestedServiceId: string;
  initialRating: number;
}) {
  return request<{ customer: Customer }>("/api/customers/register", {
    method: "POST",
    body: input,
  });
}

export function getAvailableSlots(input: {
  salonId: string;
  serviceId: string;
  slotDate: string;
  staffId?: string | null;
}) {
  return request<{ ok: true; slots: TimeSlot[] }>("/api/appointments/slots", {
    method: "POST",
    body: input,
  });
}

export function createAppointment(input: {
  salonId: string;
  serviceId: string;
  staffId?: string | null;
  customerName: string;
  customerPhone: string;
  slotDate: string;
  slotTime: string;
}) {
  return request<{ ok: true; message: string; appointment: Appointment }>(
    "/api/appointments/create",
    { method: "POST", body: input }
  );
}

export function createCustomerMessage(input: {
  customerId: string;
  salonId: string;
  type: MessageType;
  content: string;
  rating?: number | null;
}) {
  return request<{ message: CustomerMessage }>("/api/messages/create", {
    method: "POST",
    body: input,
  });
}
