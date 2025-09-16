import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/navigation/header";
import BottomNav from "@/components/navigation/bottom-nav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();

  const handleLogout = () => {
    toast({
      title: "در حال خروج...",
      description: "لطفاً منتظر بمانید",
    });
    setTimeout(() => {
      window.location.href = "/api/logout";
    }, 1000);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">خطای احراز هویت</h2>
          <Button onClick={() => window.location.href = "/api/login"} data-testid="button-login">
            ورود
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      
      <main className="pb-20 p-4">
        <h2 className="text-2xl font-bold mb-6">👤 پروفایل کاربری</h2>

        {/* Profile Header */}
        <Card className="glass-card mb-6">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 persian-gradient rounded-full flex items-center justify-center text-2xl font-bold text-white">
                {user.profileImageUrl ? (
                  <img 
                    src={user.profileImageUrl} 
                    alt="Profile" 
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span data-testid="text-user-initials">
                    {(user.firstName?.[0] || user.email?.[0] || 'ک').toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold" data-testid="text-user-name">
                  {user.firstName && user.lastName 
                    ? `${user.firstName} ${user.lastName}`
                    : user.username || user.email || 'کاربر فارسی'
                  }
                </h3>
                <p className="text-muted-foreground" data-testid="text-user-email">
                  {user.email || '@persian_user'}
                </p>
                {user.role === 'admin' && (
                  <span className="inline-block bg-primary/20 text-primary px-2 py-1 rounded-full text-xs mt-1">
                    مدیر سیستم
                  </span>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-lg font-bold text-primary" data-testid="text-user-level">
                  {user.level || 1}
                </div>
                <div className="text-xs text-muted-foreground">سطح کاربری</div>
              </div>
              <div>
                <div className="text-lg font-bold text-accent" data-testid="text-user-persian-tokens">
                  {parseFloat(user.persianTokens || '0').toLocaleString('fa-IR')}
                </div>
                <div className="text-xs text-muted-foreground">$PERSIAN</div>
              </div>
              <div>
                <div className="text-lg font-bold text-yellow-500" data-testid="text-user-stars">
                  {parseFloat(user.starsBalance || '0').toLocaleString('fa-IR')}
                </div>
                <div className="text-xs text-muted-foreground">Stars</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Menu Items */}
        <div className="space-y-3">
          <Card className="glass-card">
            <CardContent className="p-0">
              <button className="w-full p-4 flex items-center justify-between hover:bg-primary/10 transition-colors rounded-xl" data-testid="button-edit-profile">
                <div className="flex items-center gap-3">
                  <i className="fas fa-user text-primary w-5"></i>
                  <span>ویرایش پروفایل</span>
                </div>
                <i className="fas fa-chevron-left text-muted-foreground"></i>
              </button>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-0">
              <button className="w-full p-4 flex items-center justify-between hover:bg-primary/10 transition-colors rounded-xl" data-testid="button-notifications">
                <div className="flex items-center gap-3">
                  <i className="fas fa-bell text-primary w-5"></i>
                  <span>اعلان‌ها</span>
                </div>
                <i className="fas fa-chevron-left text-muted-foreground"></i>
              </button>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-0">
              <button className="w-full p-4 flex items-center justify-between hover:bg-primary/10 transition-colors rounded-xl" data-testid="button-security">
                <div className="flex items-center gap-3">
                  <i className="fas fa-shield-alt text-primary w-5"></i>
                  <span>امنیت و حریم خصوصی</span>
                </div>
                <i className="fas fa-chevron-left text-muted-foreground"></i>
              </button>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-0">
              <button className="w-full p-4 flex items-center justify-between hover:bg-primary/10 transition-colors rounded-xl" data-testid="button-language">
                <div className="flex items-center gap-3">
                  <i className="fas fa-language text-primary w-5"></i>
                  <span>زبان و منطقه</span>
                </div>
                <i className="fas fa-chevron-left text-muted-foreground"></i>
              </button>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-0">
              <button className="w-full p-4 flex items-center justify-between hover:bg-primary/10 transition-colors rounded-xl" data-testid="button-support">
                <div className="flex items-center gap-3">
                  <i className="fas fa-headset text-primary w-5"></i>
                  <span>پشتیبانی و راهنما</span>
                </div>
                <i className="fas fa-chevron-left text-muted-foreground"></i>
              </button>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-0">
              <button className="w-full p-4 flex items-center justify-between hover:bg-primary/10 transition-colors rounded-xl" data-testid="button-about">
                <div className="flex items-center gap-3">
                  <i className="fas fa-info-circle text-primary w-5"></i>
                  <span>درباره پرشین سنتر</span>
                </div>
                <i className="fas fa-chevron-left text-muted-foreground"></i>
              </button>
            </CardContent>
          </Card>

          {/* Logout Button */}
          <Card className="glass-card mt-6">
            <CardContent className="p-0">
              <button 
                onClick={handleLogout}
                className="w-full p-4 flex items-center justify-center hover:bg-red-500/10 transition-colors rounded-xl text-red-500" 
                data-testid="button-logout"
              >
                <i className="fas fa-sign-out-alt ml-2"></i>
                <span>خروج از حساب کاربری</span>
              </button>
            </CardContent>
          </Card>
        </div>

        {/* App Info */}
        <div className="text-center mt-8 text-muted-foreground">
          <p className="text-sm mb-2">پرشین مینی‌اپ سنتر</p>
          <p className="text-xs">نسخه ۱.۰.۰</p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
