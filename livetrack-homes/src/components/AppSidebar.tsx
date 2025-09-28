import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Home,
  BarChart3,
  Database,
  Settings,
  TrendingUp,
  MapPin,
  Building,
  DollarSign,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataService } from "@/lib/data-service";
import { HousingData, DashboardMetrics } from "@/types/housing";

const navigationItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Analytics", url: "/analytics", icon: BarChart3 },
  { title: "Data Explorer", url: "/data", icon: Database },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";
  
  const [data, setData] = useState<HousingData[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [mostPopularType, setMostPopularType] = useState<string>("N/A");

  const dataService = DataService.getInstance();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const housingData = await dataService.fetchHousingData();
        const calculatedMetrics = dataService.calculateMetrics(housingData);
        setData(housingData);
        setMetrics(calculatedMetrics);

        // Calculate most popular property type
        if (housingData.length > 0) {
          const typeCounts = housingData.reduce((acc, item) => {
            acc[item.type] = (acc[item.type] || 0) + 1;
            return acc;
          }, {} as Record<string, number>);
          const popular = Object.entries(typeCounts).sort(([,a], [,b]) => b - a)[0];
          setMostPopularType(popular ? popular[0] : "N/A");
        }
      } catch (error) {
        console.error('Error fetching sidebar data:', error);
      }
    };

    fetchData();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const isActive = (path: string) => currentPath === path;
  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive 
      ? "bg-primary text-primary-foreground font-bold" 
      : "hover:bg-accent hover:text-accent-foreground font-medium";

  const formatValue = (value: number | undefined) => {
    if (!value) return "0";
    return value > 1000 ? `${(value / 1000).toFixed(1)}K` : value.toString();
  };

  return (
    <Sidebar className={collapsed ? "w-16" : "w-64"}>
      <SidebarContent className="bg-sidebar-background text-sidebar-foreground">
        {/* Main Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 py-2 text-xs font-semibold text-sidebar-foreground uppercase tracking-wide">
            {!collapsed && "Navigation"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="h-10">
                    <NavLink to={item.url} end className={getNavCls}>
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="ml-3">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Data Insights */}
        {!collapsed && (
          <SidebarGroup className="mt-6">
            <SidebarGroupLabel className="px-4 py-2 text-xs font-semibold text-sidebar-foreground uppercase tracking-wide">
              Quick Insights
            </SidebarGroupLabel>
            <SidebarGroupContent className="px-2 space-y-3">
              <Card className="shadow-sm border border-sidebar-border bg-card text-card-foreground">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Total Listings</p>
                      <p className="text-sm font-semibold truncate">
                        {formatValue(metrics?.totalListings)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm border border-sidebar-border bg-card text-card-foreground">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-success" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Avg Price</p>
                      <p className="text-sm font-semibold truncate">
                        ₹{metrics?.averagePrice ? metrics.averagePrice.toFixed(1) : "0"}L
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm border border-sidebar-border bg-card text-card-foreground">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-warning" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Median Price</p>
                      <p className="text-sm font-semibold truncate">
                        ₹{metrics?.medianPrice ? metrics.medianPrice.toFixed(1) : "0"}L
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm border border-sidebar-border bg-card text-card-foreground">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-chart-4" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Localities</p>
                      <p className="text-sm font-semibold truncate">
                        {formatValue(metrics?.totalLocalities)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm border border-sidebar-border bg-card text-card-foreground">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-chart-5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground">Popular Type</p>
                      <Badge variant="secondary" className="text-xs">
                        {mostPopularType}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}