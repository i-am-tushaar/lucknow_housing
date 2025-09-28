import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface BarChartData {
  label: string;
  value: number;
  color?: string;
}

interface SimpleBarChartProps {
  title: string;
  data: BarChartData[];
  className?: string;
  onBarClick?: (label: string) => void;
}

export function SimpleBarChart({ title, data, className, onBarClick }: SimpleBarChartProps) {
  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.map((item, index) => (
            <div key={item.label} className="flex items-center gap-3">
              <div className="w-20 text-sm text-muted-foreground truncate">
                {item.label}
              </div>
              <div className="flex-1 flex items-center gap-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div 
                        className={`h-6 rounded transition-all duration-300 hover:opacity-80 ${onBarClick ? 'cursor-pointer' : ''}`}
                        style={{ 
                          width: `${(item.value / maxValue) * 100}%`,
                          backgroundColor: item.color || `hsl(var(--chart-${(index % 5) + 1}))`,
                          minWidth: '4px'
                        }}
                        onClick={() => onBarClick && onBarClick(item.label)}
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{item.label}: {item.value.toFixed(1)}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <span className="text-sm font-medium min-w-[60px] text-right">
                  {typeof item.value === 'number' ? item.value.toFixed(1) : item.value}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}