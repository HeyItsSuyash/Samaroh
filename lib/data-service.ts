import { 
  collection, 
  getDocs, 
  query, 
  where, 
  doc, 
  getDoc, 
  addDoc, 
  updateDoc,
  limit as firestoreLimit,
  orderBy
} from 'firebase/firestore';
import { db } from './firebase-config';
import type { Hall, FilterState, FilteredHallsResult } from '@/types';

/**
 * Data service for managing halls and filtering via Firestore
 */
export const DataService = {
  /**
   * Get all halls from Firestore
   */
  async getAllHalls(): Promise<Hall[]> {
    try {
      const snapshot = await getDocs(collection(db, 'halls'));
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as Omit<Hall, 'id'>),
      }));
    } catch (error) {
      console.error('Error fetching all halls:', error);
      throw error;
    }
  },

  /**
   * Get halls by city from Firestore
   */
  async getHallsByCity(city: string): Promise<Hall[]> {
    try {
      const q = query(collection(db, 'halls'), where('city', '==', city));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as Omit<Hall, 'id'>),
      }));
    } catch (error) {
      console.error(`Error fetching halls for city ${city}:`, error);
      throw error;
    }
  },

  /**
   * Get all unique cities (this might require a separate collection or a client-side filter of all halls)
   * For efficiency in Firestore, we'll fetch all halls and extract cities for now, 
   * or ideally have a 'cities' collection.
   */
  async getCities(): Promise<string[]> {
    try {
      const halls = await this.getAllHalls();
      const cities = new Set(halls.map(hall => hall.city));
      return Array.from(cities).sort();
    } catch (error) {
      console.error('Error fetching cities:', error);
      return [];
    }
  },

  /**
   * Get featured halls (top rated) for a city from Firestore
   */
  async getFeaturedHalls(city: string, limitCount: number = 3): Promise<Hall[]> {
    try {
      const q = query(
        collection(db, 'halls'),
        where('city', '==', city),
        orderBy('rating', 'desc'),
        firestoreLimit(limitCount)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as Omit<Hall, 'id'>),
      }));
    } catch (error) {
      console.error(`Error fetching featured halls for ${city}:`, error);
      // Fallback if index isn't created yet or other error
      const halls = await this.getHallsByCity(city);
      return halls.sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, limitCount);
    }
  },

  /**
   * Filter halls based on criteria
   * This is best done client-side after initial fetch for complex filtering in Firestore
   */
  async filterHalls(city: string, filters: FilterState): Promise<FilteredHallsResult> {
    try {
      let halls = await this.getHallsByCity(city);

      // Filter by budget range
      halls = halls.filter(
        hall => hall.priceMin >= filters.budgetMin && hall.priceMax <= filters.budgetMax
      );

      // Filter by capacity
      halls = halls.filter(hall => hall.capacity >= filters.capacityMin);

      // Filter by event types
      if (filters.eventTypes.length > 0) {
        halls = halls.filter(hall =>
          hall.eventTypes.some(type => filters.eventTypes.includes(type))
        );
      }

      // Filter by amenities
      if (filters.amenities.length > 0) {
        halls = halls.filter(hall =>
          filters.amenities.every(amenity => hall.amenities.includes(amenity))
        );
      }

      return {
        halls,
        total: halls.length,
      };
    } catch (error) {
      console.error('Error filtering halls:', error);
      return { halls: [], total: 0 };
    }
  },

  /**
   * Get a single hall by ID from Firestore
   */
  async getHallById(id: string): Promise<Hall | undefined> {
    try {
      const docRef = doc(db, 'halls', id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          id: docSnap.id,
          ...(docSnap.data() as Omit<Hall, 'id'>),
        };
      }
      return undefined;
    } catch (error) {
      console.error(`Error fetching hall with id ${id}:`, error);
      throw error;
    }
  },

  /**
   * Add a new hall to Firestore
   */
  async addHall(hall: Omit<Hall, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'halls'), hall);
      return docRef.id;
    } catch (error) {
      console.error('Error adding hall:', error);
      throw error;
    }
  },

  /**
   * Update an existing hall in Firestore
   */
  async updateHall(id: string, hallData: Partial<Hall>): Promise<void> {
    try {
      const docRef = doc(db, 'halls', id);
      // Remove id from data if present to avoid overwriting it as a field
      const { id: _, ...data } = hallData as any;
      await updateDoc(docRef, data);
    } catch (error) {
      console.error(`Error updating hall ${id}:`, error);
      throw error;
    }
  },
};

