import { describe, it, expect } from 'vitest';
import { DataService } from './data-service';
import type { FilterState } from '@/types';

describe('DataService', () => {
  describe('getAllHalls', () => {
    it('should return all halls from the dataset', async () => {
      const halls = await DataService.getAllHalls();
      expect(halls.length).toBeGreaterThanOrEqual(10);
    });

    it('should have required fields in each hall', async () => {
      const halls = await DataService.getAllHalls();
      halls.forEach(hall => {
        expect(hall).toHaveProperty('id');
        expect(hall).toHaveProperty('name');
        expect(hall).toHaveProperty('city');
        expect(hall).toHaveProperty('priceMin');
        expect(hall).toHaveProperty('priceMax');
        expect(hall).toHaveProperty('capacity');
        expect(hall).toHaveProperty('phone');
        expect(hall).toHaveProperty('whatsapp');
      });
    });
  });

  describe('getCities', () => {
    it('should return unique cities', async () => {
      const cities = await DataService.getCities();
      expect(cities.length).toBeGreaterThan(0);
      const uniqueNames = new Set(cities);
      expect(cities.length).toBe(uniqueNames.size);
    });
  });

  describe('getFeaturedHalls', () => {
    it('should return featured halls for a city', async () => {
      const cities = await DataService.getCities();
      const firstCity = cities[0];
      if (firstCity) {
        const featured = await DataService.getFeaturedHalls(firstCity, 3);
        expect(featured.length).toBeLessThanOrEqual(3);
      }
    });

    it('should return halls sorted by rating (highest first)', async () => {
      const cities = await DataService.getCities();
      const firstCity = cities[0];
      if (firstCity) {
        const featured = await DataService.getFeaturedHalls(firstCity, 10);
        for (let i = 1; i < featured.length; i++) {
          const prevRating = featured[i - 1]?.rating || 0;
          const currRating = featured[i]?.rating || 0;
          expect(prevRating).toBeGreaterThanOrEqual(currRating);
        }
      }
    });
  });

  describe('getHallsByCity', () => {
    it('should return halls for a specific city', async () => {
      const cities = await DataService.getCities();
      const firstCity = cities[0];
      if (firstCity) {
        const halls = await DataService.getHallsByCity(firstCity);
        expect(halls.length).toBeGreaterThan(0);
        halls.forEach(hall => {
          expect(hall.city).toBe(firstCity);
        });
      }
    });
  });

  describe('filterHalls', () => {
    it('should filter by budget', async () => {
      const cities = await DataService.getCities();
      const firstCity = cities[0];
      if (firstCity) {
        const filters: FilterState = {
          budgetMin: 1000000,
          budgetMax: 2000000,
          capacityMin: 0,
          capacityMax: 10000,
          eventTypes: [],
          amenities: [],
        };
        const result = await DataService.filterHalls(firstCity, filters);
        result.halls.forEach(hall => {
          expect(hall.priceMin).toBeGreaterThanOrEqual(filters.budgetMin);
          expect(hall.priceMax).toBeLessThanOrEqual(filters.budgetMax);
        });
      }
    });

    it('should filter by capacity', async () => {
      const cities = await DataService.getCities();
      const firstCity = cities[0];
      if (firstCity) {
        const filters: FilterState = {
          budgetMin: 0,
          budgetMax: 100000000,
          capacityMin: 500,
          capacityMax: 1000,
          eventTypes: [],
          amenities: [],
        };
        const result = await DataService.filterHalls(firstCity, filters);
        result.halls.forEach(hall => {
          expect(hall.capacity).toBeGreaterThanOrEqual(filters.capacityMin);
          expect(hall.capacity).toBeLessThanOrEqual(filters.capacityMax);
        });
      }
    });

    it('should filter by event types', async () => {
      const cities = await DataService.getCities();
      const firstCity = cities[0];
      if (firstCity) {
        const filters: FilterState = {
          budgetMin: 0,
          budgetMax: 100000000,
          capacityMin: 0,
          capacityMax: 10000,
          eventTypes: ['wedding'],
          amenities: [],
        };
        const result = await DataService.filterHalls(firstCity, filters);
        result.halls.forEach(hall => {
          expect(hall.eventTypes).toContain('wedding');
        });
      }
    });

    it('should filter by amenities (all selected amenities required)', async () => {
      const cities = await DataService.getCities();
      const firstCity = cities[0];
      if (firstCity) {
        const filters: FilterState = {
          budgetMin: 0,
          budgetMax: 100000000,
          capacityMin: 0,
          capacityMax: 10000,
          eventTypes: [],
          amenities: ['parking', 'ac'],
        };
        const result = await DataService.filterHalls(firstCity, filters);
        result.halls.forEach(hall => {
          expect(hall.amenities).toContain('parking');
          expect(hall.amenities).toContain('ac');
        });
      }
    });

    it('should return correct total count', async () => {
      const cities = await DataService.getCities();
      const firstCity = cities[0];
      if (firstCity) {
        const filters: FilterState = {
          budgetMin: 0,
          budgetMax: 100000000,
          capacityMin: 0,
          capacityMax: 10000,
          eventTypes: [],
          amenities: [],
        };
        const result = await DataService.filterHalls(firstCity, filters);
        expect(result.total).toBe(result.halls.length);
      }
    });
  });

  describe('getHallById', () => {
    it('should return a hall by ID', async () => {
      const halls = await DataService.getAllHalls();
      const firstHall = halls[0];
      if (firstHall) {
        const found = await DataService.getHallById(firstHall.id);
        expect(found).toEqual(firstHall);
      }
    });

    it('should return undefined for non-existent ID', async () => {
      const found = await DataService.getHallById('non_existent_id');
      expect(found).toBeUndefined();
    });
  });
});

