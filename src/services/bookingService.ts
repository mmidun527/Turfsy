import type { Booking, BookingStatus } from '../types/booking.types';

export const getCustomerBookings = (customerId: string): Booking[] => {
  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  return bookings.filter((booking: Booking) => booking.customerId === customerId);
};

export const getAllBookings = (): Booking[] => {
  return JSON.parse(localStorage.getItem('bookings') || '[]');
};

export const updateBookingStatus = (bookingId: string, status: BookingStatus): boolean => {
  try {
    const bookings = getAllBookings();
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex === -1) return false;
    
    bookings[bookingIndex] = {
      ...bookings[bookingIndex],
      status,
      updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('bookings', JSON.stringify(bookings));
    return true;
  } catch (error) {
    console.error('Error updating booking status:', error);
    return false;
  }
};

export const cancelBooking = (bookingId: string): boolean => {
  return updateBookingStatus(bookingId, 'cancelled');
};

export const getBookingById = (bookingId: string): Booking | null => {
  const bookings = getAllBookings();
  return bookings.find((booking: Booking) => booking.id === bookingId) || null;
};

export const filterBookings = (
  bookings: Booking[],
  filters: {
    status?: BookingStatus;
    dateRange?: 'upcoming' | 'past' | 'today';
    search?: string;
  }
): Booking[] => {
  let filtered = [...bookings];
  
  if (filters.status) {
    filtered = filtered.filter(booking => booking.status === filters.status);
  }
  
  if (filters.dateRange) {
    const today = new Date().toISOString().split('T')[0];
    
    switch (filters.dateRange) {
      case 'today':
        filtered = filtered.filter(booking => booking.date === today);
        break;
      case 'upcoming':
        filtered = filtered.filter(booking => booking.date >= today);
        break;
      case 'past':
        filtered = filtered.filter(booking => booking.date < today);
        break;
    }
  }
  
  if (filters.search) {
    const query = filters.search.toLowerCase();
    filtered = filtered.filter(booking => 
      booking.customerName.toLowerCase().includes(query) ||
      booking.notes?.toLowerCase().includes(query)
    );
  }
  
  return filtered;
};

export const sortBookings = (
  bookings: Booking[],
  sortBy: 'date' | 'status' | 'amount',
  order: 'asc' | 'desc' = 'desc'
): Booking[] => {
  return bookings.sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'date':
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
      case 'amount':
        comparison = a.totalAmount - b.totalAmount;
        break;
    }
    
    return order === 'asc' ? comparison : -comparison;
  });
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
