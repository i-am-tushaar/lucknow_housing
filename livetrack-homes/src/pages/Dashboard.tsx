import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { DataService } from "@/lib/data-service";
import { HousingData, DashboardMetrics } from "@/types/housing";
import { 
  Home, 
  TrendingUp, 
  MapPin, 
  DollarSign, 
  BarChart3, 
  RefreshCw,
  Building,
  Users
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const Dashboard = () => {
  const [data, setData] = useState<HousingData[]>([]);
  const [filteredData, setFilteredData] = useState<HousingData[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { toast } = useToast();
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedBhk, setSelectedBhk] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const dataService = DataService.getInstance();

  // Get unique filter options
  const locations = useMemo(() => {
    const uniqueLocations = new Set(data.map(item => item.location));
    return Array.from(uniqueLocations).sort();
  }, [data]);

  const propertyTypes = useMemo(() => {
    const uniqueTypes = new Set(data.map(item => item.type));
    return Array.from(uniqueTypes).sort();
  }, [data]);

  const bhkOptions = useMemo(() => {
    const uniqueBhks = new Set(data.map(item => item.bhk));
    return Array.from(uniqueBhks).sort((a, b) => a - b);
  }, [data]);

  const statuses = useMemo(() => {
    const uniqueStatuses = new Set(data.map(item => item.status));
    return Array.from(uniqueStatuses).sort();
  }, [data]);

  // Calculate max price for slider
  const maxPrice = useMemo(() => {
    if (data.length === 0) return 100;
    return Math.max(...data.map(item => item.price_lakh));
  }, [data]);

  // Apply filters
  useEffect(() => {
    if (data.length === 0) return;
    
    const filtered = data.filter(item => {
      // Search term filter
      const matchesSearch = searchTerm === "" || 
        item.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Price range filter
      const matchesPrice = item.price_lakh >= priceRange[0] && item.price_lakh <= priceRange[1];
      
      // Location filter
      const matchesLocation = selectedLocation === "all" || item.location === selectedLocation;
      
      // Type filter
      const matchesType = selectedType === "all" || item.type === selectedType;
      
      // BHK filter
      const matchesBhk = selectedBhk === "all" || item.bhk.toString() === selectedBhk;
      
      // Status filter
      const matchesStatus = selectedStatus === "all" || item.status === selectedStatus;
      
      return matchesSearch && matchesPrice && matchesLocation && matchesType && matchesBhk && matchesStatus;
    });
    
    setFilteredData(filtered);
  }, [data, searchTerm, priceRange, selectedLocation, selectedType, selectedBhk, selectedStatus]);

  // Recalculate metrics when filtered data changes
  useEffect(() => {
    if (filteredData.length > 0) {
      const calculatedMetrics = dataService.calculateMetrics(filteredData);
      setMetrics(calculatedMetrics);
    } else if (data.length > 0) {
      // If no data matches filters, show zero metrics
      setMetrics({
        averagePrice: 0,
        minPrice: 0,
        maxPrice: 0,
        totalListings: 0,
        totalLocalities: 0,
        averagePricePerSqFt: 0,
        medianPrice: 0,
      });
    }
  }, [filteredData, data]);

  const fetchData = async (forceRefresh = false) => {
    try {
      setLoading(true);
      const housingData = await dataService.fetchHousingData(forceRefresh);
      setData(housingData);
      setLastUpdated(new Date());
      
      if (forceRefresh) {
        toast({
          title: "Data refreshed",
          description: "Housing data has been updated successfully.",
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch housing data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm("");
    setPriceRange([0, maxPrice]);
    setSelectedLocation("all");
    setSelectedType("all");
    setSelectedBhk("all");
    setSelectedStatus("all");
  };

  if (loading && !data.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <h2 className="text-xl font-semibold mb-2">Loading Dashboard</h2>
          <p className="text-muted-foreground">Fetching latest housing data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Home className="w-6 h-6" />
            Dashboard Overview
          </h1>
          <p className="text-muted-foreground mt-1">Key performance indicators and housing market insights</p>
        </div>
        <div className="flex items-center gap-4">
          {lastUpdated && (
            <div className="text-sm text-muted-foreground">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          )}
          <Button 
            onClick={() => fetchData(true)} 
            disabled={loading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters Section */}
      <section className="bg-card border rounded-lg p-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold">Filters</h2>
          <Button onClick={resetFilters} variant="outline" size="sm">
            Reset Filters
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search</Label>
            <Input
              id="search"
              placeholder="Location or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label>Price Range (₹L)</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm">{priceRange[0]}</span>
              <Slider
                min={0}
                max={maxPrice}
                step={1}
                value={priceRange}
                onValueChange={setPriceRange}
                className="flex-1"
              />
              <span className="text-sm">{priceRange[1]}</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger id="location">
                <SelectValue placeholder="Select location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {locations.map(location => (
                  <SelectItem key={location} value={location}>{location}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="type">Property Type</Label>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger id="type">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {propertyTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="bhk">BHK</Label>
            <Select value={selectedBhk} onValueChange={setSelectedBhk}>
              <SelectTrigger id="bhk">
                <SelectValue placeholder="Select BHK" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All BHK</SelectItem>
                {bhkOptions.map(bhk => (
                  <SelectItem key={bhk} value={bhk.toString()}>{bhk} BHK</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {statuses.map(status => (
                  <SelectItem key={status} value={status}>{status.replace('Status', '')}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Key Performance Indicators */}
      <section>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Key Performance Indicators
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <MetricCard
            title="Average Price"
            value={`₹${metrics?.averagePrice.toFixed(1)}L`}
            subtitle="Mean housing price"
            icon={<DollarSign className="w-4 h-4" />}
          />
          <MetricCard
            title="Total Listings"
            value={metrics?.totalListings || 0}
            subtitle="Available properties"
            icon={<Home className="w-4 h-4" />}
          />
          <MetricCard
            title="Price Range"
            value={`₹${metrics?.minPrice}L - ₹${metrics?.maxPrice}L`}
            subtitle="Min to Max price"
            icon={<TrendingUp className="w-4 h-4" />}
          />
          <MetricCard
            title="Localities"
            value={metrics?.totalLocalities || 0}
            subtitle="Different locations"
            icon={<MapPin className="w-4 h-4" />}
          />
          <MetricCard
            title="Avg Price/sq.ft"
            value={`₹${Math.round(metrics?.averagePricePerSqFt || 0)}`}
            subtitle="Per square foot"
            icon={<Building className="w-4 h-4" />}
          />
          <MetricCard
            title="Median Price"
            value={`₹${metrics?.medianPrice.toFixed(1)}L`}
            subtitle="Middle value price"
            icon={<Users className="w-4 h-4" />}
          />
        </div>
      </section>
    </div>
  );
};

export default Dashboard;