export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'failed';

export interface TimeSlot {
  startTime: string; // "14:00"
  endTime: string;   // "15:00"
  isAvailable: boolean;
  price: number;
  isPeakHour?: boolean;
}

export interface BookingRequest {
  turfId: string;
  customerId: string;
  date: string; // YYYY-MM-DD
  timeSlot: {
    startTime: string;
    endTime: string;
  };
  duration: number; // hours
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  notes?: string;
}

export interface Booking extends BookingRequest {
  id: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingFormData {
  date: string;
  startTime: string;
  duration: number;
  customerName: string;
  customerPhone: string;
  notes?: string;
}
