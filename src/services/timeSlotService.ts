import type { Turf, TimeSlot } from '../types/turf.types';
import type { Booking } from '../types/booking.types';

export const generateTimeSlots = (
  turf: Turf, 
  date: string, 
  existingBookings: Booking[] = []
): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const opensAt = parseInt(turf.availability.opensAt.split(':')[0]);
  const closesAt = parseInt(turf.availability.closesAt.split(':')[0]);
  
  // Get bookings for the specific date
  const dayBookings = existingBookings.filter(booking => 
    booking.date === date && 
    (booking.status === 'confirmed' || booking.status === 'pending')
  );

  // Generate hourly slots
  for (let hour = opensAt; hour < closesAt; hour++) {
    const startTime = `${hour.toString().padStart(2, '0')}:00`;
    const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;
    
    // Check if slot is booked
    const isBooked = dayBookings.some(booking => {
      const bookingStart = booking.timeSlot.startTime;
      const bookingEnd = booking.timeSlot.endTime;
      return (startTime >= bookingStart && startTime < bookingEnd);
    });

    // Check if it's peak hour
    const isPeakHour = turf.pricing.peakHours?.includes(startTime) || false;
    
    // Calculate price
    const basePrice = turf.pricing.hourlyRate;
    const price = isPeakHour && turf.pricing.peakHourMultiplier 
      ? basePrice * turf.pricing.peakHourMultiplier 
      : basePrice;

    slots.push({
      startTime,
      endTime,
      isAvailable: !isBooked,
      price: Math.round(price),
      isPeakHour
    });
  }

  return slots;
};

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(price);
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const getNextAvailableDates = (turf: Turf, days: number = 30): string[] => {
  const dates: string[] = [];
  const today = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    
    const dayOfWeek = date.getDay();
    
    // Check if turf is open on this day
    if (turf.availability.daysOpen.includes(dayOfWeek)) {
      dates.push(date.toISOString().split('T')[0]);
    }
  }
  
  return dates;
};
