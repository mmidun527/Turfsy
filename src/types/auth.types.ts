export type UserRole = 'customer' | 'turf_owner';

export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  // Customer-specific fields
  favoritesSports?: string[];
  city?: string;
  area?: string;
  // Turf Owner-specific fields
  businessName?: string;
  businessLicense?: string;
}

export interface BaseUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: Date;
}

export interface Customer extends BaseUser {
  role: 'customer';
  favoritesSports: string[];
  location?: {
    city: string;
    area: string;
  };
}

export interface TurfOwner extends BaseUser {
  role: 'turf_owner';
  businessName: string;
  businessLicense?: string;
  turfs: string[];
}
