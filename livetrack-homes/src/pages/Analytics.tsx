import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SimpleBarChart } from "@/components/dashboard/SimpleBarChart";
import { SimplePieChart } from "@/components/dashboard/SimplePieChart";
import { DataService } from "@/lib/data-service";
import { HousingData } from "@/types/housing";
import { TrendingUp, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const Analytics = () => {
  const [data, setData] = useState<HousingData[]>([]);
  const [filteredData, setFilteredData] = useState<HousingData[]>([]);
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

  const fetchData = async (forceRefresh = false) => {
    try {
      setLoading(true);
      const housingData = await dataService.fetchHousingData(forceRefresh);
      setData(housingData);
      setLastUpdated(new Date());
      
      if (forceRefresh) {
        toast({
          title: "Data refreshed",
          description: "Analytics data has been updated successfully.",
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

  const locationData = filteredData.length > 0 ? dataService.getLocationPricing(filteredData).slice(0, 10) : [];
  const propertyTypeData = filteredData.length > 0 ? dataService.getPropertyTypeDistribution(filteredData) : [];
  const priceRangeData = filteredData.length > 0 ? dataService.getPriceRangeDistribution(filteredData) : [];

  // Handle chart interactions
  const handleLocationClick = (location: string) => {
    setSelectedLocation(location);
  };

  const handlePropertyTypeClick = (type: string) => {
    setSelectedType(type);
  };

  if (loading && !data.length) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <h2 className="text-xl font-semibold mb-2">Loading Analytics</h2>
          <p className="text-muted-foreground">Fetching latest data...</p>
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
            <TrendingUp className="w-6 h-6" />
            Analytics & Visualizations
          </h1>
          <p className="text-muted-foreground mt-1">Interactive charts and market insights</p>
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

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SimpleBarChart
          title="Top Localities by Average Price"
          data={locationData.map(item => ({
            label: item.location,
            value: item.averagePrice,
          }))}
          onBarClick={handleLocationClick}
        />
        
        <SimplePieChart
          title="Property Type Distribution"
          data={propertyTypeData.map(item => ({
            label: item.type,
            value: item.count,
          }))}
          onSegmentClick={handlePropertyTypeClick}
        />
        
        <SimpleBarChart
          title="Price Range Distribution"
          data={priceRangeData.map(item => ({
            label: item.label,
            value: item.count,
          }))}
        />
        
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Market Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Ready Properties</span>
              <span className="font-medium">
                {filteredData.filter(d => d.status === 'StatusReady').length} properties
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Under Construction</span>
              <span className="font-medium">
                {filteredData.filter(d => d.status === 'StatusUnder').length} properties
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Most Popular BHK</span>
              <span className="font-medium">
                {(() => {
                  const bhkCounts = filteredData.reduce((acc, item) => {
                    acc[item.bhk] = (acc[item.bhk] || 0) + 1;
                    return acc;
                  }, {} as Record<number, number>);
                  const mostPopular = Object.entries(bhkCounts).sort(([,a], [,b]) => b - a)[0];
                  return mostPopular ? `${mostPopular[0]} BHK` : 'N/A';
                })()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Average Area</span>
              <span className="font-medium">
                {filteredData.length > 0 
                  ? Math.round(filteredData.reduce((sum, item) => sum + item.area_sq_ft, 0) / filteredData.length).toLocaleString() 
                  : 0} sq.ft
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;