/**
 * Core data types for Samaroh event hall discovery app
 */

export type EventType = 'wedding' | 'haldi' | 'mehendi' | 'reception' | 'satsang';
export type Amenity = 'parking' | 'ac' | 'rooms' | 'kitchen' | 'outdoor_space';

export interface Hall {
  id: string;
  name: string;
  city: string;
  location: string;
  latitude: number; // for map display
  longitude: number; // for map display
  priceMin: number; // in rupees
  priceMax: number;
  capacity: number; // max guests
  description: string;
  eventTypes: EventType[];
  amenities: Amenity[];
  tags: string[]; // e.g., 'traditional setup', 'mandap available', 'outdoor space'
  phone: string; // for call
  whatsapp: string; // phone number for WhatsApp
  images?: string[]; // image URLs
  rating?: number; // 0-5
}

export interface FilterState {
  budgetMin: number;
  budgetMax: number;
  capacityMin: number;
  capacityMax: number;
  eventTypes: EventType[];
  amenities: Amenity[];
}

export interface City {
  name: string;
  code: string;
}

export type SortOption = 'price-low-high' | 'price-high-low' | 'capacity-low-high' | 'capacity-high-low' | 'rating-high-low' | 'newest';

export interface AdvancedFilterState extends FilterState {
  sortBy: SortOption;
  selectedAmenities: Set<Amenity>;
  selectedEventTypes: Set<EventType>;
}

export interface FilteredHallsResult {
  halls: Hall[];
  total: number;
}

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  latitudeDelta?: number;
  longitudeDelta?: number;
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number;
  heading?: number;
  speed?: number;
}

export interface UserPreferences {
  city: string;
  budget: number; // in rupees
  guestCount: number;
  eventType: EventType;
  amenitiesRequired?: Amenity[];
  date?: string; // ISO date string
}

export interface RecommendationResult {
  hall: Hall;
  score: number; // 0-100
  reasons: string[]; // why this hall was recommended
}

export interface RecommendationResponse {
  recommendations: RecommendationResult[];
  totalHalls: number;
  matchedHalls: number;
}
