import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/navigation/header";
import BottomNav from "@/components/navigation/bottom-nav";
import StatsCard from "@/components/cards/stats-card";
import AppCard from "@/components/cards/app-card";
import { Button } from "@/components/ui/button";
import { App, DeveloperStats } from "@/types";
import { Link } from "wouter";

export default function Developer() {
  const { user } = useAuth();

  const { data: stats } = useQuery<DeveloperStats>({
    queryKey: ["/api/developer/stats"],
    enabled: !!user,
  });

  const { data: myApps = [] } = useQuery<App[]>({
    queryKey: ["/api/developer/apps"],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">خطای احراز هویت</h2>
          <Button onClick={() => window.location.href = "/api/login"}>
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
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">👨‍💻 پنل توسعه‌دهندگان</h2>
          <Button className="persian-gradient text-white" data-testid="button-new-project">
            <i className="fas fa-plus ml-2"></i>
            پروژه جدید
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatsCard
            value={stats?.totalApps?.toString() || "0"}
            label="مینی‌اپ منتشر شده"
            icon="fas fa-rocket"
            color="primary"
            data-testid="stats-total-apps"
          />
          <StatsCard
            value={stats?.totalDownloads?.toLocaleString('fa-IR') || "0"}
            label="کل نصب‌ها"
            icon="fas fa-download"
            color="accent"
            data-testid="stats-total-downloads"
          />
          <StatsCard
            value={stats?.totalEarnings || "0"}
            label="درآمد Stars"
            icon="fas fa-coins"
            color="green-500"
            data-testid="stats-total-earnings"
          />
          <StatsCard
            value={stats?.averageRating || "0.0"}
            label="میانگین امتیاز"
            icon="fas fa-star"
            color="yellow-500"
            data-testid="stats-average-rating"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="persian-gradient text-white rounded-xl p-4 text-center cursor-pointer hover:scale-105 transition-transform" data-testid="button-create-app">
            <i className="fas fa-plus text-2xl mb-2"></i>
            <div className="text-sm font-medium">مینی‌اپ جدید</div>
          </div>
          <div className="glass-card p-4 text-center cursor-pointer hover:scale-105 transition-transform" data-testid="button-view-analytics">
            <i className="fas fa-chart-bar text-2xl mb-2 text-primary"></i>
            <div className="text-sm font-medium">گزارشات</div>
          </div>
        </div>

        {/* Revenue Chart Placeholder */}
        <div className="glass-card p-6 mb-6">
          <h3 className="font-semibold mb-4">درآمد ماهانه</h3>
          <div className="chart-container rounded-xl p-4 h-48 flex items-center justify-center">
            <div className="text-center">
              <i className="fas fa-chart-line text-4xl text-primary mb-4"></i>
              <p className="text-muted-foreground">نمودار درآمد در اینجا نمایش داده می‌شود</p>
              <p className="text-sm text-muted-foreground mt-2">از Chart.js یا React Charts استفاده شود</p>
            </div>
          </div>
        </div>

        {/* My Apps */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">مینی‌اپ‌های من</h3>
            <select className="bg-card border border-border rounded-lg px-3 py-2 text-sm" data-testid="select-app-filter">
              <option>همه پروژه‌ها</option>
              <option>منتشر شده</option>
              <option>در انتظار تأیید</option>
              <option>پیش‌نویس</option>
            </select>
          </div>

          <div className="space-y-3">
            {myApps.length > 0 ? (
              myApps.map((app) => (
                <div key={app.id} className="bg-background/50 rounded-lg p-3" data-testid={`my-app-${app.id}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                      {app.iconUrl ? (
                        <img src={app.iconUrl} alt={app.name} className="w-full h-full rounded-xl object-cover" />
                      ) : (
                        <i className="fas fa-cube text-white"></i>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{app.name}</h4>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{app.downloads.toLocaleString('fa-IR')} نصب</span>
                        <span>⭐ {parseFloat(app.rating).toFixed(1)}</span>
                        <span className={`px-2 py-1 rounded text-xs ${
                          app.status === 'approved' ? 'bg-green-500/20 text-green-500' :
                          app.status === 'pending' ? 'bg-orange-500/20 text-orange-500' :
                          app.status === 'rejected' ? 'bg-red-500/20 text-red-500' :
                          'bg-gray-500/20 text-gray-500'
                        }`}>
                          {app.status === 'approved' ? 'فعال' :
                           app.status === 'pending' ? 'در انتظار' :
                           app.status === 'rejected' ? 'رد شده' : 'پیش‌نویس'}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" data-testid={`button-analytics-${app.id}`}>
                        <i className="fas fa-chart-bar"></i>
                      </Button>
                      <Button size="sm" variant="outline" data-testid={`button-edit-${app.id}`}>
                        <i className="fas fa-edit"></i>
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <i className="fas fa-rocket text-4xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">هنوز اپلیکیشنی ندارید</h3>
                <p className="text-muted-foreground mb-4">اولین مینی‌اپ خود را ایجاد کنید</p>
                <Button className="persian-gradient text-white" data-testid="button-create-first-app">
                  ایجاد اپلیکیشن
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Documentation and Support */}
        <div className="glass-card p-4 mt-6">
          <h3 className="font-semibold mb-4">مستندات و پشتیبانی</h3>
          
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-background/50 rounded-lg p-4 text-center cursor-pointer hover:scale-105 transition-transform" data-testid="button-docs">
              <i className="fas fa-book text-2xl text-blue-500 mb-3"></i>
              <h4 className="font-semibold mb-2">راهنمای توسعه‌دهندگان</h4>
              <p className="text-sm text-muted-foreground">آموزش کامل ساخت مینی‌اپ</p>
            </div>

            <div className="bg-background/50 rounded-lg p-4 text-center cursor-pointer hover:scale-105 transition-transform" data-testid="button-api-reference">
              <i className="fas fa-code text-2xl text-green-500 mb-3"></i>
              <h4 className="font-semibold mb-2">API Reference</h4>
              <p className="text-sm text-muted-foreground">مستندات کامل API</p>
            </div>

            <div className="bg-background/50 rounded-lg p-4 text-center cursor-pointer hover:scale-105 transition-transform" data-testid="button-support">
              <i className="fas fa-life-ring text-2xl text-orange-500 mb-3"></i>
              <h4 className="font-semibold mb-2">پشتیبانی فنی</h4>
              <p className="text-sm text-muted-foreground">تماس با تیم پشتیبانی</p>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
