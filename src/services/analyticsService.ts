import { getOwnerBookings } from './ownerBookingService';
import { getOwnerTurfs } from './ownerTurfService';
import type { Booking } from '../types/booking.types';

export interface RevenueData {
  labels: string[];
  revenue: number[];
  bookings: number[];
}

export interface TurfPerformance {
  turfId: string;
  turfName: string;
  totalBookings: number;
  totalRevenue: number;
  averageRating: number;
  occupancyRate: number;
}

export interface BookingTrends {
  daily: { date: string; bookings: number; revenue: number }[];
  weekly: { week: string; bookings: number; revenue: number }[];
  monthly: { month: string; bookings: number; revenue: number }[];
}

export interface CustomerInsights {
  repeatCustomers: number;
  averageBookingValue: number;
  peakHours: { hour: string; bookings: number }[];
  popularSports: { sport: string; bookings: number }[];
}

export const getRevenueAnalytics = (ownerId: string, period: 'week' | 'month' | 'year' = 'month'): RevenueData => {
  const bookings = getOwnerBookings(ownerId);
  const now = new Date();
  
  let labels: string[] = [];
  let revenue: number[] = [];
  let bookingCounts: number[] = [];

  switch (period) {
    case 'week':
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        
        const dayBookings = bookings.filter(b => 
          b.date === dateStr && b.status !== 'cancelled'
        );
        
        revenue.push(dayBookings.reduce((sum, b) => sum + b.totalAmount, 0));
        bookingCounts.push(dayBookings.length);
      }
      break;

    case 'month':
      // Last 30 days
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        labels.push(date.getDate().toString());
        
        const dayBookings = bookings.filter(b => 
          b.date === dateStr && b.status !== 'cancelled'
        );
        
        revenue.push(dayBookings.reduce((sum, b) => sum + b.totalAmount, 0));
        bookingCounts.push(dayBookings.length);
      }
      break;

    case 'year':
      // Last 12 months
      for (let i = 11; i >= 0; i--) {
        const date = new Date(now);
        date.setMonth(date.getMonth() - i);
        const monthStr = date.toISOString().substring(0, 7);
        
        labels.push(date.toLocaleDateString('en-US', { month: 'short' }));
        
        const monthBookings = bookings.filter(b => 
          b.date.startsWith(monthStr) && b.status !== 'cancelled'
        );
        
        revenue.push(monthBookings.reduce((sum, b) => sum + b.totalAmount, 0));
        bookingCounts.push(monthBookings.length);
      }
      break;
  }

  return { labels, revenue, bookings: bookingCounts };
};

export const getTurfPerformanceAnalytics = (ownerId: string): TurfPerformance[] => {
  const turfs = getOwnerTurfs(ownerId);
  const bookings = getOwnerBookings(ownerId);
  
  return turfs.map(turf => {
    const turfBookings = bookings.filter(b => b.turfId === turf.id);
    const confirmedBookings = turfBookings.filter(b => b.status !== 'cancelled');
    
    // Calculate occupancy rate (simplified - assuming 16 hours per day, 30 days)
    const totalAvailableSlots = 16 * 30; // 16 hours * 30 days
    const bookedSlots = confirmedBookings.length;
    const occupancyRate = (bookedSlots / totalAvailableSlots) * 100;

    return {
      turfId: turf.id,
      turfName: turf.name,
      totalBookings: turfBookings.length,
      totalRevenue: confirmedBookings.reduce((sum, b) => sum + b.totalAmount, 0),
      averageRating: turf.rating,
      occupancyRate: Math.min(occupancyRate, 100) // Cap at 100%
    };
  });
};

export const getBookingTrends = (ownerId: string): BookingTrends => {
  const bookings = getOwnerBookings(ownerId);
  
  // Daily trends (last 7 days)
  const daily = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const dayBookings = bookings.filter(b => 
      b.date === dateStr && b.status !== 'cancelled'
    );
    
    daily.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      bookings: dayBookings.length,
      revenue: dayBookings.reduce((sum, b) => sum + b.totalAmount, 0)
    });
  }

  // Weekly trends (last 4 weeks)
  const weekly = [];
  for (let i = 3; i >= 0; i--) {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() - (i * 7));
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 6);
    
    const weekBookings = bookings.filter(b => {
      const bookingDate = new Date(b.date);
      return bookingDate >= startDate && bookingDate <= endDate && b.status !== 'cancelled';
    });
    
    weekly.push({
      week: `Week ${4 - i}`,
      bookings: weekBookings.length,
      revenue: weekBookings.reduce((sum, b) => sum + b.totalAmount, 0)
    });
  }

  // Monthly trends (last 6 months)
  const monthly = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthStr = date.toISOString().substring(0, 7);
    
    const monthBookings = bookings.filter(b => 
      b.date.startsWith(monthStr) && b.status !== 'cancelled'
    );
    
    monthly.push({
      month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      bookings: monthBookings.length,
      revenue: monthBookings.reduce((sum, b) => sum + b.totalAmount, 0)
    });
  }

  return { daily, weekly, monthly };
};

export const getCustomerInsights = (ownerId: string): CustomerInsights => {
  const bookings = getOwnerBookings(ownerId);
  const turfs = getOwnerTurfs(ownerId);
  
  // Count repeat customers
  const customerBookingCounts = bookings.reduce((acc, booking) => {
    acc[booking.customerPhone] = (acc[booking.customerPhone] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const repeatCustomers = Object.values(customerBookingCounts).filter(count => count > 1).length;
  
  // Average booking value
  const confirmedBookings = bookings.filter(b => b.status !== 'cancelled');
  const averageBookingValue = confirmedBookings.length > 0 
    ? confirmedBookings.reduce((sum, b) => sum + b.totalAmount, 0) / confirmedBookings.length 
    : 0;

  // Peak hours analysis
  const hourCounts: Record<string, number> = {};
  bookings.forEach(booking => {
    const hour = booking.timeSlot.startTime;
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
  });
  
  const peakHours = Object.entries(hourCounts)
    .map(([hour, bookings]) => ({ hour, bookings }))
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 5);

  // Popular sports analysis
  const sportCounts: Record<string, number> = {};
  bookings.forEach(booking => {
    const turf = turfs.find(t => t.id === booking.turfId);
    if (turf) {
      turf.sports.forEach(sport => {
        sportCounts[sport] = (sportCounts[sport] || 0) + 1;
      });
    }
  });
  
  const popularSports = Object.entries(sportCounts)
    .map(([sport, bookings]) => ({ sport, bookings }))
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 5);

  return {
    repeatCustomers,
    averageBookingValue,
    peakHours,
    popularSports
  };
};

export const getBusinessSummary = (ownerId: string) => {
  const bookings = getOwnerBookings(ownerId);
  const turfs = getOwnerTurfs(ownerId);
  const now = new Date();
  const thisMonth = now.toISOString().substring(0, 7);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().substring(0, 7);

  const thisMonthBookings = bookings.filter(b => 
    b.date.startsWith(thisMonth) && b.status !== 'cancelled'
  );
  const lastMonthBookings = bookings.filter(b => 
    b.date.startsWith(lastMonth) && b.status !== 'cancelled'
  );

  const thisMonthRevenue = thisMonthBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const lastMonthRevenue = lastMonthBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  
  const revenueGrowth = lastMonthRevenue > 0 
    ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
    : 0;

  const bookingGrowth = lastMonthBookings.length > 0 
    ? ((thisMonthBookings.length - lastMonthBookings.length) / lastMonthBookings.length) * 100 
    : 0;

  return {
    totalTurfs: turfs.length,
    activeTurfs: turfs.filter(t => t.isActive).length,
    thisMonthRevenue,
    thisMonthBookings: thisMonthBookings.length,
    revenueGrowth,
    bookingGrowth,
    totalBookings: bookings.length,
    totalRevenue: bookings.filter(b => b.status !== 'cancelled').reduce((sum, b) => sum + b.totalAmount, 0)
  };
};
