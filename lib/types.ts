export interface Salon {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  phone: string;
  address: string | null;
  themeColor: string | null;
  createdAt: string;
}

export type Service = {
  id: string;
  salonId: string;
  name: string;
  description: string | null;
  price: number;
  durationMinutes: number | null;
  isActive: boolean;
  emoji?: string | null;
  createdAt: string;
};

export interface StaffUser {
  id: string;
  salonId: string;
  email: string;
  fullName: string;
  role: "owner" | "receptionist";
  createdAt: string;
}

export interface Customer {
  id: string;
  salonId: string;
  fullName: string;
  phone: string;
  mostInterestedServiceId: string | null;
  initialRating: number;
  qrCodeToken: string;
  registeredAt: string;
}

export interface LoyaltyCard {
  id: string;
  customerId: string;
  stampCount: number;
  lastStampAt: string | null;
}

export interface Stamp {
  id: string;
  loyaltyCardId: string;
  customerId: string;
  staffUserId: string;
  serviceId: string;
  createdAt: string;
}

export interface CustomerWithCard extends Customer {
  loyaltyCard: LoyaltyCard;
  stamps: Stamp[];
}

export interface LoyaltySettings {
  id: string;
  salonId: string;
  stampsRequired: number;
  rewardType: "free_service" | "discount_percent";
  discountPercent: number | null;
  rewardDescription: string;
}

export type AppointmentStatus = "booked" | "cancelled";

export interface Appointment {
  id: string;
  salonId: string;
  serviceId: string;
  staffId: string | null;
  customerName: string;
  customerPhone: string;
  slotDate: string;
  slotTime: string;
  status: AppointmentStatus;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export type MessageType = "review" | "inquiry" | "complaint";

export interface CustomerMessage {
  id: string;
  customerId: string;
  salonId: string;
  type: MessageType;
  content: string;
  rating: number | null;
  status: "new" | "read" | "resolved";
  createdAt: string;
}

export interface SalonBundle {
  salon: Salon;
  services: Service[];
  staff: StaffUser[];
  loyaltySettings: LoyaltySettings | null;
}

export interface CustomerBundle {
  customer: CustomerWithCard;
  salon: Salon;
  services: Service[];
  staff: StaffUser[];
  loyaltySettings: LoyaltySettings | null;
}
