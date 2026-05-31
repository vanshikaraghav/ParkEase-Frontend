// ── Auth ──────────────────────────────────────────────────
export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: 'DRIVER' | 'LOT_MANAGER' | 'ADMIN';
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  userId: number;
  fullName: string;
  email: string;
  role: string;
  expiresIn?: number;
}

export interface User {
  userId: number;
  name: string;
  email: string;
  phone?: string;
  role: string;
  profilePicture?: string;
  vehiclePlate?: string;
  fullName?: string;
  isActive?: boolean;
}

// ── ParkingLot ────────────────────────────────────────────
export interface ParkingLot {
  lotId: number;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  totalSpots: number;
  availableSpots: number;
  managerId: number;
  isOpen: boolean;
  openTime?: string;
  closeTime?: string;
  imageUrl?: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  description?: string;
  pricePerHour: number;
  distanceKm?: number;
}

export interface CreateLotRequest {
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  totalSpots: number;
  openTime?: string;
  closeTime?: string;
  description?: string;
  pricePerHour: number;
  imageUrl?: string;
}

// ── Spot ──────────────────────────────────────────────────
export interface ParkingSpot {
  spotId: number;
  lotId: number;
  spotNumber: string;
  floor: number;
  spotType: 'COMPACT' | 'STANDARD' | 'LARGE' | 'MOTORBIKE' | 'EV';
  vehicleType: 'TWO_WHEELER' | 'FOUR_WHEELER' | 'HEAVY';
  status: 'AVAILABLE' | 'RESERVED' | 'OCCUPIED';
  isHandicapped: boolean;
  isEVCharging: boolean;
  pricePerHour: number;
}

// ── Booking ───────────────────────────────────────────────
export interface Booking {
  bookingId: number;
  userId: number;
  lotId: number;
  spotId: number;
  vehiclePlate: string;
  vehicleType: string;
  bookingType: 'PRE_BOOKING' | 'WALK_IN';
  startTime: string;
  endTime: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: 'RESERVED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  totalAmount?: number;
  pricePerHour?: number;
  cancellationReason?: string;
  createdAt: string;
}

export interface CreateBookingRequest {
  lotId: number;
  spotId: number;
  vehiclePlate: string;
  vehicleType: string;
  bookingType: string;
  startTime: string;
  endTime: string;
}

// ── Payment ───────────────────────────────────────────────
export interface Payment {
  paymentId: number;
  bookingId: number;
  userId: number;
  amount: number;
  paymentMethod: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  transactionRef?: string;
  refundAmount?: number;
  refundStatus?: string;
  createdAt: string;
  processedAt?: string;
}

export interface PaymentRequest {
  bookingId: number;
  amount: number;
  paymentMethod: string;
}

// ── Vehicle ───────────────────────────────────────────────
export interface Vehicle {
  vehicleId: number;
  ownerId: number;
  plateNumber: string;
  make: string;
  model: string;
  year: number;
  category: 'TWO_WHEELER' | 'FOUR_WHEELER' | 'HEAVY';
  color?: string;
  rcNumber?: string;
  isEv?: boolean;
  isDefault: boolean;
  isActive: boolean;
}

export interface VehicleRequest {
  plateNumber: string;
  make: string;
  model: string;
  year: number;
  category: string;
  color?: string;
  rcNumber?: string;
  isEv?: boolean;
  isDefault?: boolean;
}

// ── Notification ──────────────────────────────────────────
export interface Notification {
  notificationId: number;
  userId: number;
  type: string;
  subject: string;
  message: string;
  isRead: boolean;
  deliveryStatus: 'PENDING' | 'SENT' | 'FAILED';
  createdAt: string;
}

// ── Analytics ─────────────────────────────────────────────
export interface DashboardStats {
  totalBookings: number;
  totalCancellations: number;
  bookingsToday: number;
  bookingsThisWeek: number;
  revenueThisMonth: number;
  revenueThisWeek: number;
}
