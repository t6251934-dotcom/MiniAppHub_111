interface StatsCardProps {
  value: string;
  label: string;
  icon: string;
  color: string;
  className?: string;
}

export default function StatsCard({ value, label, icon, color, className = "", ...props }: StatsCardProps) {
  const getColorClasses = (color: string) => {
    switch (color) {
      case "primary": return "text-primary";
      case "accent": return "text-accent";
      case "green-500": return "text-green-500";
      case "blue-500": return "text-blue-500";
      case "yellow-500": return "text-yellow-500";
      case "orange-500": return "text-orange-500";
      case "red-500": return "text-red-500";
      case "purple-500": return "text-purple-500";
      default: return "text-primary";
    }
  };

  return (
    <div className={`glass-card p-4 text-center ${className}`} {...props}>
      <i className={`${icon} text-2xl ${getColorClasses(color)} mb-2`}></i>
      <div className="text-2xl font-bold mb-1" data-testid="stats-value">{value}</div>
      <div className="text-sm text-muted-foreground" data-testid="stats-label">{label}</div>
    </div>
  );
}
