export interface Turf {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  location: {
    address: string;
    city: string;
    area: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  sports: string[];
  amenities: string[];
  images: string[];
  pricing: {
    hourlyRate: number;
    currency: string;
    peakHourMultiplier?: number;
    peakHours?: string[];
  };
  availability: {
    opensAt: string; // "06:00"
    closesAt: string; // "22:00"
    daysOpen: number[]; // [1,2,3,4,5,6,0] for Mon-Sun (0=Sunday)
  };
  rules: string[];
  rating: number;
  totalReviews: number;
  isActive: boolean;
  createdAt: string;
  features: {
    parking: boolean;
    washroom: boolean;
    lighting: boolean;
    changeRoom: boolean;
    waterFacility: boolean;
    firstAid: boolean;
  };
}

export interface TimeSlot {
  startTime: string; // "14:00"
  endTime: string;   // "15:00"
  isAvailable: boolean;
  price: number;
  isPeakHour?: boolean;
}

export interface TurfFilters {
  city?: string;
  area?: string;
  sports?: string[];
  priceRange?: {
    min: number;
    max: number;
  };
  rating?: number;
  amenities?: string[];
  availability?: {
    date: string;
    startTime: string;
    endTime: string;
  };
}

export interface TurfSearchParams {
  query?: string;
  filters?: TurfFilters;
  sortBy?: 'price' | 'rating' | 'distance' | 'name';
  sortOrder?: 'asc' | 'desc';
}
