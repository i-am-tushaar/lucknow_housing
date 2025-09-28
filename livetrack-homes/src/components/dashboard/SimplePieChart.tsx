import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMemo } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface PieChartData {
  label: string;
  value: number;
  color?: string;
}

interface SimplePieChartProps {
  title: string;
  data: PieChartData[];
  className?: string;
  onSegmentClick?: (label: string) => void;
}

export function SimplePieChart({ title, data, className, onSegmentClick }: SimplePieChartProps) {
  const { segments, total } = useMemo(() => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let cumulativePercentage = 0;
    
    const segments = data.map((item, index) => {
      const percentage = (item.value / total) * 100;
      const startAngle = cumulativePercentage * 3.6; // Convert to degrees
      const endAngle = (cumulativePercentage + percentage) * 3.6;
      cumulativePercentage += percentage;
      
      return {
        ...item,
        percentage,
        startAngle,
        endAngle,
        color: item.color || `hsl(var(--chart-${(index % 5) + 1}))`,
      };
    });
    
    return { segments, total };
  }, [data]);

  const createArcPath = (centerX: number, centerY: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(centerX, centerY, radius, endAngle);
    const end = polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    return [
      "M", centerX, centerY,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  const centerX = 120;
  const centerY = 120;
  const radius = 80;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            <svg width="240" height="240" className="transform -rotate-90">
              {segments.map((segment, index) => (
                <TooltipProvider key={segment.label}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <path
                        d={createArcPath(centerX, centerY, radius, segment.startAngle, segment.endAngle)}
                        fill={segment.color}
                        className={`transition-opacity cursor-pointer ${onSegmentClick ? 'hover:opacity-80' : ''}`}
                        stroke="white"
                        strokeWidth="2"
                        onClick={() => onSegmentClick && onSegmentClick(segment.label)}
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{segment.label}: {segment.value} ({segment.percentage.toFixed(1)}%)</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ))}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold">{total}</div>
                <div className="text-xs text-muted-foreground">Total</div>
              </div>
            </div>
          </div>
          
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {segments.map((segment) => (
              <div 
                key={segment.label} 
                className={`flex items-center gap-3 p-2 rounded cursor-pointer hover:bg-muted transition-colors ${onSegmentClick ? '' : ''}`}
                onClick={() => onSegmentClick && onSegmentClick(segment.label)}
              >
                <div 
                  className="w-4 h-4 rounded-sm"
                  style={{ backgroundColor: segment.color }}
                />
                <div className="flex-1">
                  <div className="text-sm font-medium">{segment.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {segment.value} ({segment.percentage.toFixed(1)}%)
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}