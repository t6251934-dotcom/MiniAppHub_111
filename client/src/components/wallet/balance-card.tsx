import { Button } from "@/components/ui/button";

interface BalanceCardProps {
  currency: string;
  balance: string;
  icon: string;
  gradient: string;
  subtitle?: string;
  actionText: string;
  onAction: () => void;
  className?: string;
}

export default function BalanceCard({
  currency,
  balance,
  icon,
  gradient,
  subtitle,
  actionText,
  onAction,
  className = "",
  ...props
}: BalanceCardProps) {
  const isMainCard = gradient === "persian-gradient";

  return (
    <div className={`${gradient} rounded-xl p-6 ${isMainCard ? 'text-white' : 'glass-card'} ${className}`} {...props}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <i className={`${icon} text-2xl`}></i>
          <span className="font-semibold" data-testid="currency-name">{currency}</span>
        </div>
        <Button
          onClick={onAction}
          size="sm"
          variant={isMainCard ? "secondary" : "outline"}
          className={isMainCard ? "bg-white/20 hover:bg-white/30 text-white border-white/30" : ""}
          data-testid="balance-action-button"
        >
          <i className="fas fa-plus ml-1"></i>
          {actionText}
        </Button>
      </div>
      <div className="text-3xl font-bold mb-2" data-testid="balance-amount">
        {parseFloat(balance).toLocaleString('fa-IR')}
      </div>
      {subtitle && (
        <div className={`text-sm ${isMainCard ? 'opacity-90' : 'text-muted-foreground'}`} data-testid="balance-subtitle">
          {subtitle}
        </div>
      )}
    </div>
  );
}
