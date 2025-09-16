import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

const navItems = [
  { id: "home", path: "/", icon: "fas fa-home", label: "خانه" },
  { id: "explore", path: "/explore", icon: "fas fa-search", label: "کشف" },
  { id: "wallet", path: "/wallet", icon: "fas fa-wallet", label: "کیف پول" },
  { id: "developer", path: "/developer", icon: "fas fa-code", label: "توسعه" },
  { id: "profile", path: "/profile", icon: "fas fa-user", label: "پروفایل" },
];

export default function BottomNav() {
  const [location, navigate] = useLocation();

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto glass-card border-t border-border p-4 z-50">
      <div className="flex justify-around">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            className={cn(
              "flex flex-col items-center gap-1 transition-colors",
              isActive(item.path) 
                ? "text-primary" 
                : "text-muted-foreground hover:text-foreground"
            )}
            data-testid={`nav-button-${item.id}`}
          >
            <i className={`${item.icon} text-lg`}></i>
            <span className="text-xs">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
