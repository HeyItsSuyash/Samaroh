import { useQuery } from '@tanstack/react-query';
import { DataService } from '@/lib/data-service';
import type { Hall, FilterState } from '@/types';

/**
 * Hook to fetch all unique cities
 */
export function useCities() {
  return useQuery({
    queryKey: ['cities'],
    queryFn: () => DataService.getCities(),
  });
}

/**
 * Hook to fetch featured halls for a city
 */
export function useFeaturedHalls(city: string | null, limit: number = 3) {
  return useQuery({
    queryKey: ['halls', 'featured', city, limit],
    queryFn: () => (city ? DataService.getFeaturedHalls(city, limit) : Promise.resolve([])),
    enabled: !!city,
  });
}

/**
 * Hook to fetch all halls for a city
 */
export function useHallsByCity(city: string | null) {
  return useQuery({
    queryKey: ['halls', 'city', city],
    queryFn: () => (city ? DataService.getHallsByCity(city) : Promise.resolve([])),
    enabled: !!city,
  });
}

/**
 * Hook to fetch a single hall by ID
 */
export function useHallDetail(hallId: string | null) {
  return useQuery({
    queryKey: ['halls', 'detail', hallId],
    queryFn: () => (hallId ? DataService.getHallById(hallId) : Promise.resolve(undefined)),
    enabled: !!hallId,
  });
}

/**
 * Hook to fetch filtered halls
 */
export function useFilteredHallsList(city: string | null, filters: FilterState) {
  return useQuery({
    queryKey: ['halls', 'filtered', city, filters],
    queryFn: () => (city ? DataService.filterHalls(city, filters) : Promise.resolve({ halls: [], total: 0 })),
    enabled: !!city,
  });
}

/**
 * Hook to fetch halls for a specific vendor
 */
export function useVendorHalls(vendorId: string | null) {
  return useQuery({
    queryKey: ['halls', 'vendor', vendorId],
    queryFn: async () => {
      if (!vendorId) return [];
      const { collection, query, where, getDocs } = await import('firebase/firestore');
      const { db } = await import('@/lib/firebase-config');
      const q = query(collection(db, 'halls'), where('vendorId', '==', vendorId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as any),
      }));
    },
    enabled: !!vendorId,
  });
}

