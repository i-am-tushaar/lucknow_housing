export interface HousingData {
  bhk: number;
  type: string;
  area_sq_ft: number;
  location: string;
  price_lakh: number;
  carpet_area?: number;
  status: string;
  bathrooms: number;
}

export interface DashboardMetrics {
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
  totalListings: number;
  totalLocalities: number;
  averagePricePerSqFt: number;
  medianPrice: number;
}

export interface LocationPricing {
  location: string;
  averagePrice: number;
  count: number;
  pricePerSqFt: number;
}

export interface PropertyTypeDistribution {
  type: string;
  count: number;
  percentage: number;
}