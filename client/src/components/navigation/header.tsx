import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 glass-card border-b border-border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 persian-gradient rounded-xl flex items-center justify-center">
            <i className="fas fa-cube text-white text-xl"></i>
          </div>
          <h1 className="text-xl font-bold" data-testid="text-app-title">پرشین مینی‌اپ سنتر</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
            data-testid="button-notifications"
          >
            <i className="fas fa-bell"></i>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full"></span>
          </button>
          
          <Link href="/profile" data-testid="link-profile">
            <div className="flex items-center gap-2 cursor-pointer hover:bg-card rounded-lg p-2 transition-colors">
              {user?.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full object-cover"
                  data-testid="img-user-avatar"
                />
              ) : (
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-sm font-bold text-white">
                  <span data-testid="text-user-avatar-initials">
                    {(user?.firstName?.[0] || user?.email?.[0] || 'ک').toUpperCase()}
                  </span>
                </div>
              )}
              <div className="hidden sm:block">
                <span className="text-sm font-medium" data-testid="text-user-display-name">
                  {user?.firstName && user?.lastName 
                    ? `${user.firstName} ${user.lastName}`
                    : user?.username || user?.email || 'کاربر'
                  }
                </span>
              </div>
              <i className="fas fa-chevron-down text-xs text-muted-foreground"></i>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
