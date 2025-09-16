import { Link } from "wouter";
import { App } from "@/types";
import { Button } from "@/components/ui/button";

interface AppCardProps {
  app: App;
  variant?: "compact" | "detailed" | "featured" | "channel";
  className?: string;
}

export default function AppCard({ app, variant = "detailed", className = "", ...props }: AppCardProps) {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "shopping": return "fas fa-shopping-bag";
      case "finance": return "fas fa-chart-line";
      case "entertainment": return "fas fa-gamepad";
      case "education": return "fas fa-graduation-cap";
      case "tools": return "fas fa-tools";
      case "news": return "fas fa-newspaper";
      case "social": return "fas fa-users";
      default: return "fas fa-cube";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "shopping": return "from-green-500 to-teal-600";
      case "finance": return "from-blue-500 to-indigo-600";
      case "entertainment": return "from-purple-500 to-pink-600";
      case "education": return "from-yellow-500 to-orange-600";
      case "tools": return "from-gray-500 to-gray-700";
      case "news": return "from-red-500 to-pink-600";
      case "social": return "from-cyan-500 to-blue-600";
      default: return "from-primary to-accent";
    }
  };

  if (variant === "compact") {
    return (
      <Link href={`/app/${app.id}`} {...props}>
        <div className={`glass-card p-3 min-w-[140px] flex-shrink-0 cursor-pointer hover:scale-105 transition-transform ${className}`}>
          <div className={`w-12 h-12 bg-gradient-to-br ${getCategoryColor(app.category)} rounded-xl mb-3 flex items-center justify-center`}>
            {app.iconUrl ? (
              <img src={app.iconUrl} alt={app.name} className="w-full h-full rounded-xl object-cover" />
            ) : (
              <i className={`${getCategoryIcon(app.category)} text-white`}></i>
            )}
          </div>
          <h4 className="font-semibold text-sm mb-1 truncate" data-testid="text-app-name">{app.name}</h4>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <i className="fas fa-star text-yellow-400"></i>
            <span data-testid="text-app-rating">{parseFloat(app.rating).toFixed(1)}</span>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "featured") {
    return (
      <Link href={`/app/${app.id}`} {...props}>
        <div className={`glass-card rounded-xl overflow-hidden cursor-pointer hover:scale-105 transition-transform group ${className}`}>
          <img 
            src={app.galleryImages?.[0] || "https://images.unsplash.com/photo-1611224923853-80b023f02d71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=200"} 
            alt={app.name}
            className="w-full h-32 object-cover group-hover:scale-105 transition-transform" 
          />
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold" data-testid="text-app-name">{app.name}</h4>
              <span className="bg-yellow-500/20 text-yellow-500 px-2 py-1 rounded-full text-xs">ویژه</span>
            </div>
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2" data-testid="text-app-description">
              {app.description || "توضیحاتی برای این اپلیکیشن ارائه نشده است."}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <i
                      key={star}
                      className={`fas fa-star text-sm ${
                        star <= Math.round(parseFloat(app.rating)) ? 'text-yellow-400' : 'text-gray-400'
                      }`}
                    ></i>
                  ))}
                </div>
                <span className="text-sm" data-testid="text-app-rating">{parseFloat(app.rating).toFixed(1)}</span>
                <span className="text-xs text-muted-foreground" data-testid="text-app-reviews">
                  ({app.totalReviews.toLocaleString('fa-IR')} نظر)
                </span>
              </div>
              <Button size="sm" className="persian-gradient text-white" data-testid="button-install">
                نصب
              </Button>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "channel") {
    return (
      <div className={`glass-card p-4 flex items-center gap-4 cursor-pointer hover:scale-105 transition-transform ${className}`} {...props}>
        <div className={`w-16 h-16 bg-gradient-to-br ${getCategoryColor(app.category)} rounded-xl flex items-center justify-center`}>
          {app.iconUrl ? (
            <img src={app.iconUrl} alt={app.name} className="w-full h-full rounded-xl object-cover" />
          ) : (
            <i className={`${getCategoryIcon(app.category)} text-white text-xl`}></i>
          )}
        </div>
        <div className="flex-1">
          <h4 className="font-bold mb-1" data-testid="text-app-name">{app.name}</h4>
          <p className="text-sm text-muted-foreground mb-2" data-testid="text-app-description">
            {app.description || "توضیحاتی ارائه نشده است"}
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span><i className="fas fa-users"></i> {app.downloads.toLocaleString('fa-IR')} عضو</span>
            <span><i className="fas fa-star text-yellow-400"></i> {parseFloat(app.rating).toFixed(1)}</span>
          </div>
        </div>
        <Button className="persian-gradient text-white" size="sm" data-testid="button-join">
          عضویت
        </Button>
      </div>
    );
  }

  // Default detailed variant
  return (
    <Link href={`/app/${app.id}`} {...props}>
      <div className={`glass-card p-4 flex items-center gap-4 cursor-pointer hover:scale-105 transition-transform ${className}`}>
        <div className={`w-12 h-12 bg-gradient-to-br ${getCategoryColor(app.category)} rounded-xl flex items-center justify-center`}>
          {app.iconUrl ? (
            <img src={app.iconUrl} alt={app.name} className="w-full h-full rounded-xl object-cover" />
          ) : (
            <i className={`${getCategoryIcon(app.category)} text-white`}></i>
          )}
        </div>
        <div className="flex-1">
          <h4 className="font-semibold mb-1" data-testid="text-app-name">{app.name}</h4>
          <p className="text-sm text-muted-foreground mb-2 line-clamp-1" data-testid="text-app-description">
            {app.description || "توضیحاتی ارائه نشده است"}
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span data-testid="text-app-downloads">
              <i className="fas fa-download"></i> {app.downloads.toLocaleString('fa-IR')} نصب
            </span>
            <span data-testid="text-app-rating">
              <i className="fas fa-star text-yellow-400"></i> {parseFloat(app.rating).toFixed(1)}
            </span>
          </div>
        </div>
        <span className={`text-xs px-2 py-1 rounded text-xs ${
          parseFloat(app.price) > 0 ? 'bg-orange-500/20 text-orange-500' : 'bg-primary/20 text-primary'
        }`} data-testid="text-app-price">
          {parseFloat(app.price) > 0 ? `${app.price} Stars` : 'رایگان'}
        </span>
      </div>
    </Link>
  );
}
