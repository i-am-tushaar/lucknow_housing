import { HousingData, DashboardMetrics, LocationPricing, PropertyTypeDistribution } from '@/types/housing';

const GOOGLE_SHEETS_CSV_URL = 'https://docs.google.com/spreadsheets/d/1jrpQXGmwnMlTD8sKHjvNpmrTwMblxEQ5WF0hP0AlI5s/export?format=csv';

export class DataService {
  private static instance: DataService;
  private cachedData: HousingData[] = [];
  private lastFetch: number = 0;
  private readonly CACHE_DURATION = 30 * 1000; // 30 seconds for more frequent updates

  static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  async fetchHousingData(forceRefresh = false): Promise<HousingData[]> {
    const now = Date.now();
    
    if (!forceRefresh && this.cachedData.length > 0 && (now - this.lastFetch) < this.CACHE_DURATION) {
      return this.cachedData;
    }

    try {
      const response = await fetch(GOOGLE_SHEETS_CSV_URL);
      const csvText = await response.text();
      
      const parsedData = this.parseCSV(csvText);
      this.cachedData = parsedData;
      this.lastFetch = now;
      
      return parsedData;
    } catch (error) {
      console.error('Error fetching housing data:', error);
      return this.cachedData; // Return cached data if available
    }
  }

  private parseCSV(csvText: string): HousingData[] {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    
    return lines.slice(1).map(line => {
      // Handle quoted values that might contain commas
      const values = line.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g) || [];
      const cleanValues = values.map(v => v.trim().replace(/^"(.*)"$/, '$1'));
      
      const row: any = {};
      
      headers.forEach((header, index) => {
        row[header] = cleanValues[index] || '';
      });

      return {
        bhk: parseInt(row.bhk) || 0,
        type: row.type || '',
        area_sq_ft: parseInt(row.area_sq_ft) || 0,
        location: row.location || '',
        price_lakh: parseFloat(row.price_lakh) || 0,
        carpet_area: row.carpet_area ? parseInt(row.carpet_area) : undefined,
        status: row.status || '',
        bathrooms: parseInt(row.bathrooms) || 0,
      };
    }).filter(item => item.price_lakh > 0 && item.area_sq_ft > 0);
  }

  calculateMetrics(data: HousingData[]): DashboardMetrics {
    if (data.length === 0) {
      return {
        averagePrice: 0,
        minPrice: 0,
        maxPrice: 0,
        totalListings: 0,
        totalLocalities: 0,
        averagePricePerSqFt: 0,
        medianPrice: 0,
      };
    }

    const prices = data.map(d => d.price_lakh).sort((a, b) => a - b);
    const uniqueLocations = new Set(data.map(d => d.location));
    const pricesPerSqFt = data
      .filter(d => d.area_sq_ft > 0)
      .map(d => (d.price_lakh * 100000) / d.area_sq_ft);

    return {
      averagePrice: prices.reduce((sum, price) => sum + price, 0) / prices.length,
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      totalListings: data.length,
      totalLocalities: uniqueLocations.size,
      averagePricePerSqFt: pricesPerSqFt.reduce((sum, price) => sum + price, 0) / pricesPerSqFt.length,
      medianPrice: prices[Math.floor(prices.length / 2)],
    };
  }

  getLocationPricing(data: HousingData[]): LocationPricing[] {
    const locationMap = new Map<string, { total: number; count: number; totalArea: number }>();

    data.forEach(item => {
      const existing = locationMap.get(item.location) || { total: 0, count: 0, totalArea: 0 };
      locationMap.set(item.location, {
        total: existing.total + item.price_lakh,
        count: existing.count + 1,
        totalArea: existing.totalArea + item.area_sq_ft,
      });
    });

    return Array.from(locationMap.entries())
      .map(([location, stats]) => ({
        location,
        averagePrice: stats.total / stats.count,
        count: stats.count,
        pricePerSqFt: (stats.total * 100000) / stats.totalArea,
      }))
      .sort((a, b) => b.averagePrice - a.averagePrice);
  }

  getPropertyTypeDistribution(data: HousingData[]): PropertyTypeDistribution[] {
    const typeMap = new Map<string, number>();

    data.forEach(item => {
      typeMap.set(item.type, (typeMap.get(item.type) || 0) + 1);
    });

    const total = data.length;
    return Array.from(typeMap.entries())
      .map(([type, count]) => ({
        type,
        count,
        percentage: (count / total) * 100,
      }))
      .sort((a, b) => b.count - a.count);
  }

  getPriceRangeDistribution(data: HousingData[]) {
    const ranges = [
      { label: '0-25L', min: 0, max: 25 },
      { label: '25-40L', min: 25, max: 40 },
      { label: '40-60L', min: 40, max: 60 },
      { label: '60-80L', min: 60, max: 80 },
      { label: '80L+', min: 80, max: Infinity },
    ];

    return ranges.map(range => ({
      ...range,
      count: data.filter(d => d.price_lakh >= range.min && d.price_lakh < range.max).length,
    }));
  }
}