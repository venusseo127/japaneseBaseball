import { Card, CardContent } from "@/components/ui/card";
import { StatsCardData } from "@/types";

interface StatsCardProps {
  data: StatsCardData;
}

export default function StatsCard({ data }: StatsCardProps) {
  // Map icon names to remix icons
  const getIconClass = (iconName: string) => {
    return `ri-${iconName} text-2xl`;
  };

  // Map color classes based on icon type
  const getIconColorClass = (iconName: string) => {
    if (iconName.includes("calendar")) return "text-primary";
    if (iconName.includes("trophy")) return "text-accent-DEFAULT";
    if (iconName.includes("bar-chart")) return "text-secondary";
    if (iconName.includes("bubble-chart")) return "text-success";
    return "text-primary";
  };

  return (
    <Card className="flex flex-col">
      <CardContent className="p-6">
        <span className="text-neutral-500 text-sm">{data.title}</span>
        <div className="mt-2 flex justify-between items-center">
          <div>
            <span className="font-bold text-xl">{data.value}</span>
            <p className="text-sm text-neutral-600">{data.subtitle}</p>
          </div>
          <i className={`${getIconClass(data.icon)} ${getIconColorClass(data.icon)}`}></i>
        </div>
      </CardContent>
    </Card>
  );
}
