import type { Booking, BookingStatus } from '../types/booking.types';

export const getOwnerBookings = (ownerId: string): Booking[] => {
  const allBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  const ownerTurfs = JSON.parse(localStorage.getItem('ownerTurfs') || '[]');
  
  // Get turf IDs owned by this owner (including mock data)
  const mockTurfs = [
    { id: '1', ownerId: 'owner1' },
    { id: '2', ownerId: 'owner2' },
    { id: '3', ownerId: 'owner1' },
    { id: '4', ownerId: 'owner3' }
  ];
  
  const allTurfs = [...mockTurfs, ...ownerTurfs];
  const ownerTurfIds = allTurfs
    .filter(turf => turf.ownerId === ownerId)
    .map(turf => turf.id);
  
  return allBookings.filter((booking: Booking) => 
    ownerTurfIds.includes(booking.turfId)
  );
};

export const updateBookingStatus = (bookingId: string, status: BookingStatus, ownerNotes?: string): boolean => {
  try {
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    const bookingIndex = bookings.findIndex((b: Booking) => b.id === bookingId);
    
    if (bookingIndex === -1) return false;
    
    bookings[bookingIndex] = {
      ...bookings[bookingIndex],
      status,
      ownerNotes,
      updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('bookings', JSON.stringify(bookings));
    return true;
  } catch (error) {
    console.error('Error updating booking status:', error);
    return false;
  }
};

export const getBookingStats = (ownerId: string) => {
  const bookings = getOwnerBookings(ownerId);
  const today = new Date().toISOString().split('T')[0];
  const thisMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
  
  return {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
    todayBookings: bookings.filter(b => b.date === today).length,
    thisMonthRevenue: bookings
      .filter(b => b.date.startsWith(thisMonth) && b.status !== 'cancelled')
      .reduce((sum, b) => sum + b.totalAmount, 0),
    pendingRevenue: bookings
      .filter(b => b.status === 'pending')
      .reduce((sum, b) => sum + b.totalAmount, 0)
  };
};

export const getTurfBookings = (turfId: string): Booking[] => {
  const allBookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  return allBookings.filter((booking: Booking) => booking.turfId === turfId);
};

export const getBookingsByDateRange = (ownerId: string, startDate: string, endDate: string): Booking[] => {
  const ownerBookings = getOwnerBookings(ownerId);
  return ownerBookings.filter(booking => 
    booking.date >= startDate && booking.date <= endDate
  );
};
