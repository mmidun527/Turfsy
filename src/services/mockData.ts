import type { Turf } from '../types/turf.types';

export const mockTurfs: Turf[] = [
  {
    id: '1',
    ownerId: 'owner1',
    name: 'Green Valley Sports Complex',
    description: 'Premium football turf with state-of-the-art facilities. Perfect for tournaments and casual games. Well-maintained grass with professional lighting.',
    location: {
      address: '123 Sports Street, Andheri West',
      city: 'Mumbai',
      area: 'Andheri',
      coordinates: { lat: 19.1136, lng: 72.8697 }
    },
    sports: ['Football', 'Cricket'],
    amenities: ['Parking', 'Washroom', 'Change Room', 'Water Facility'],
    images: [
      'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop'
    ],
    pricing: {
      hourlyRate: 800,
      currency: 'INR',
      peakHourMultiplier: 1.5,
      peakHours: ['18:00', '19:00', '20:00', '21:00']
    },
    availability: {
      opensAt: '06:00',
      closesAt: '22:00',
      daysOpen: [1, 2, 3, 4, 5, 6, 0]
    },
    rules: ['No smoking', 'No outside food/drinks', 'Proper sports attire required'],
    rating: 4.5,
    totalReviews: 127,
    isActive: true,
    createdAt: '2024-01-15T10:30:00Z',
    features: {
      parking: true,
      washroom: true,
      lighting: true,
      changeRoom: true,
      waterFacility: true,
      firstAid: false
    }
  },
  {
    id: '2',
    ownerId: 'owner2',
    name: 'City Sports Arena',
    description: 'Multi-sport facility with basketball, badminton, and tennis courts. Indoor and outdoor options available.',
    location: {
      address: '456 Arena Road, Bandra East',
      city: 'Mumbai',
      area: 'Bandra',
      coordinates: { lat: 19.0596, lng: 72.8295 }
    },
    sports: ['Basketball', 'Badminton', 'Tennis'],
    amenities: ['Parking', 'Washroom', 'First Aid', 'Cafeteria'],
    images: [
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop'
    ],
    pricing: {
      hourlyRate: 600,
      currency: 'INR',
      peakHourMultiplier: 1.3,
      peakHours: ['17:00', '18:00', '19:00', '20:00']
    },
    availability: {
      opensAt: '07:00',
      closesAt: '23:00',
      daysOpen: [1, 2, 3, 4, 5, 6, 0]
    },
    rules: ['No street shoes on court', 'Book 24 hours in advance', '1-hour maximum during peak hours'],
    rating: 4.2,
    totalReviews: 89,
    isActive: true,
    createdAt: '2024-02-10T14:20:00Z',
    features: {
      parking: true,
      washroom: true,
      lighting: true,
      changeRoom: false,
      waterFacility: true,
      firstAid: true
    }
  },
  {
    id: '3',
    ownerId: 'owner1',
    name: 'Thunder Cricket Ground',
    description: 'Authentic cricket experience with well-maintained pitch and professional boundaries. Ideal for serious cricket matches.',
    location: {
      address: '789 Cricket Lane, Powai',
      city: 'Mumbai',
      area: 'Powai',
      coordinates: { lat: 19.1197, lng: 72.9089 }
    },
    sports: ['Cricket'],
    amenities: ['Parking', 'Washroom', 'Change Room'],
    images: [
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&h=600&fit=crop',
      'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&h=600&fit=crop'
    ],
    pricing: {
      hourlyRate: 1200,
      currency: 'INR',
      peakHourMultiplier: 1.2,
      peakHours: ['16:00', '17:00', '18:00', '19:00']
    },
    availability: {
      opensAt: '06:00',
      closesAt: '20:00',
      daysOpen: [6, 0] // Only weekends
    },
    rules: ['Cricket whites preferred', 'Bring your own equipment', 'No football boots on pitch'],
    rating: 4.7,
    totalReviews: 45,
    isActive: true,
    createdAt: '2024-03-05T09:15:00Z',
    features: {
      parking: true,
      washroom: true,
      lighting: false,
      changeRoom: true,
      waterFacility: false,
      firstAid: false
    }
  },
  {
    id: '4',
    ownerId: 'owner3',
    name: 'Elite Volleyball Hub',
    description: 'Professional volleyball courts with sand and indoor options. Perfect for tournaments and training sessions.',
    location: {
      address: '321 Sports Complex, Juhu',
      city: 'Mumbai',
      area: 'Juhu',
      coordinates: { lat: 19.0728, lng: 72.8826 }
    },
    sports: ['Volleyball'],
    amenities: ['Parking', 'Washroom', 'First Aid', 'Equipment Rental'],
    images: [
      'https://images.unsplash.com/photo-1594736797933-d0201ba2fe65?w=800&h=600&fit=crop'
    ],
    pricing: {
      hourlyRate: 500,
      currency: 'INR',
      peakHourMultiplier: 1.4,
      peakHours: ['18:00', '19:00', '20:00']
    },
    availability: {
      opensAt: '08:00',
      closesAt: '22:00',
      daysOpen: [1, 2, 3, 4, 5]
    },
    rules: ['No shoes with black soles', 'Maximum 12 players per booking', 'Clean up after use'],
    rating: 4.0,
    totalReviews: 23,
    isActive: true,
    createdAt: '2024-01-20T16:45:00Z',
    features: {
      parking: false,
      washroom: true,
      lighting: true,
      changeRoom: false,
      waterFacility: true,
      firstAid: true
    }
  }
];

// Helper functions for mock data
export const getTurfsByCity = (city: string): Turf[] => {
  return mockTurfs.filter(turf => turf.location.city.toLowerCase() === city.toLowerCase());
};

export const getTurfsBySport = (sport: string): Turf[] => {
  return mockTurfs.filter(turf => 
    turf.sports.some(s => s.toLowerCase().includes(sport.toLowerCase()))
  );
};

export const searchTurfs = (query: string): Turf[] => {
  const lowercaseQuery = query.toLowerCase();
  return mockTurfs.filter(turf => 
    turf.name.toLowerCase().includes(lowercaseQuery) ||
    turf.description.toLowerCase().includes(lowercaseQuery) ||
    turf.location.area.toLowerCase().includes(lowercaseQuery) ||
    turf.sports.some(sport => sport.toLowerCase().includes(lowercaseQuery))
  );
};
