import { mockTurfs } from './mockData';
import type { Turf } from '../types/turf.types';

export const getOwnerTurfs = (ownerId: string): Turf[] => {
  return mockTurfs.filter(turf => turf.ownerId === ownerId);
};

export const addTurf = (turfData: Omit<Turf, 'id' | 'createdAt'>): Turf => {
  const newTurf: Turf = {
    ...turfData,
    id: Date.now().toString(),
    createdAt: new Date().toISOString()
  };
  
  // In a real app, this would be saved to backend
  // For demo, we'll store in localStorage
  const existingTurfs = JSON.parse(localStorage.getItem('ownerTurfs') || '[]');
  existingTurfs.push(newTurf);
  localStorage.setItem('ownerTurfs', JSON.stringify(existingTurfs));
  
  return newTurf;
};

export const updateTurf = (turfId: string, updateData: Partial<Turf>): boolean => {
  try {
    const turfs = JSON.parse(localStorage.getItem('ownerTurfs') || '[]');
    const turfIndex = turfs.findIndex((t: Turf) => t.id === turfId);
    
    if (turfIndex === -1) return false;
    
    turfs[turfIndex] = {
      ...turfs[turfIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('ownerTurfs', JSON.stringify(turfs));
    return true;
  } catch (error) {
    console.error('Error updating turf:', error);
    return false;
  }
};

export const deleteTurf = (turfId: string): boolean => {
  try {
    const turfs = JSON.parse(localStorage.getItem('ownerTurfs') || '[]');
    const filteredTurfs = turfs.filter((t: Turf) => t.id !== turfId);
    localStorage.setItem('ownerTurfs', JSON.stringify(filteredTurfs));
    return true;
  } catch (error) {
    console.error('Error deleting turf:', error);
    return false;
  }
};

export const toggleTurfStatus = (turfId: string): boolean => {
  try {
    const turfs = JSON.parse(localStorage.getItem('ownerTurfs') || '[]');
    const turfIndex = turfs.findIndex((t: Turf) => t.id === turfId);
    
    if (turfIndex === -1) return false;
    
    turfs[turfIndex].isActive = !turfs[turfIndex].isActive;
    localStorage.setItem('ownerTurfs', JSON.stringify(turfs));
    return true;
  } catch (error) {
    console.error('Error toggling turf status:', error);
    return false;
  }
};

export const getTurfStats = (turfId: string) => {
  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  const turfBookings = bookings.filter((b: any) => b.turfId === turfId);
  
  return {
    totalBookings: turfBookings.length,
    confirmedBookings: turfBookings.filter((b: any) => b.status === 'confirmed').length,
    totalRevenue: turfBookings
      .filter((b: any) => b.status !== 'cancelled')
      .reduce((sum: number, b: any) => sum + b.totalAmount, 0),
    thisMonthBookings: turfBookings.filter((b: any) => {
      const bookingDate = new Date(b.date);
      const now = new Date();
      return bookingDate.getMonth() === now.getMonth() && 
             bookingDate.getFullYear() === now.getFullYear();
    }).length
  };
};
