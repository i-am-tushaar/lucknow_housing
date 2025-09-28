import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/dashboard/DataTable";
import { DataService } from "@/lib/data-service";
import { HousingData } from "@/types/housing";
import { Database, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const RawDataExplorer = () => {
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

  // Calculate max price for slider
  const maxPrice = data.length > 0 ? Math.max(...data.map(item => item.price_lakh)) : 100;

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
          description: "Raw data has been updated successfully.",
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
          <h2 className="text-xl font-semibold mb-2">Loading Data</h2>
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
            <Database className="w-6 h-6" />
            Raw Data Explorer
          </h1>
          <p className="text-muted-foreground mt-1">
            Detailed view of all housing data with filtering and search capabilities
          </p>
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
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <div className="flex-1">
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search by location or property type..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                }}
                className="max-w-md"
              />
            </div>
            <Button onClick={resetFilters} variant="outline" size="sm">
              Reset Filters
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label>Price Range (₹L)</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm w-12">{priceRange[0]}</span>
                <Slider
                  min={0}
                  max={maxPrice}
                  step={1}
                  value={priceRange}
                  onValueChange={setPriceRange}
                  className="flex-1"
                />
                <span className="text-sm w-12 text-right">{priceRange[1]}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="location-filter">Location</Label>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger id="location-filter">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {Array.from(new Set(data.map(item => item.location))).map(location => (
                    <SelectItem key={location} value={location}>{location}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="type-filter">Property Type</Label>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger id="type-filter">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {Array.from(new Set(data.map(item => item.type))).map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bhk-filter">BHK</Label>
              <Select value={selectedBhk} onValueChange={setSelectedBhk}>
                <SelectTrigger id="bhk-filter">
                  <SelectValue placeholder="Select BHK" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All BHK</SelectItem>
                  {Array.from(new Set(data.map(item => item.bhk))).sort((a, b) => a - b).map(bhk => (
                    <SelectItem key={bhk} value={bhk.toString()}>{bhk} BHK</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status-filter">Status</Label>
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger id="status-filter">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {Array.from(new Set(data.map(item => item.status))).map(status => (
                    <SelectItem key={status} value={status}>{status.replace('Status', '')}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <DataTable data={filteredData} />
    </div>
  );
};

export default RawDataExplorer;