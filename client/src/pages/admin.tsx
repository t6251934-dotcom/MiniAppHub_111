import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/navigation/header";
import BottomNav from "@/components/navigation/bottom-nav";
import StatsCard from "@/components/cards/stats-card";
import AppCard from "@/components/cards/app-card";
import { Button } from "@/components/ui/button";
import { App, SystemStats } from "@/types";
import { useEffect } from "react";

export default function Admin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Redirect if not admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      toast({
        title: "دسترسی غیرمجاز",
        description: "شما به این بخش دسترسی ندارید",
        variant: "destructive",
      });
    }
  }, [user, toast]);

  const { data: systemStats } = useQuery<SystemStats>({
    queryKey: ["/api/admin/stats"],
    enabled: !!user && user.role === 'admin',
  });

  const { data: pendingApps = [] } = useQuery<App[]>({
    queryKey: ["/api/admin/pending-apps"],
    enabled: !!user && user.role === 'admin',
  });

  const approveAppMutation = useMutation({
    mutationFn: async (appId: string) => {
      return await apiRequest("POST", `/api/admin/apps/${appId}/approve`);
    },
    onSuccess: () => {
      toast({
        title: "اپلیکیشن تأیید شد",
        description: "اپلیکیشن با موفقیت تأیید شد",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-apps"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "خطای احراز هویت",
          description: "لطفاً دوباره وارد شوید...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "خطا در تأیید",
        description: "متأسفانه تأیید انجام نشد",
        variant: "destructive",
      });
    },
  });

  const rejectAppMutation = useMutation({
    mutationFn: async ({ appId, reason }: { appId: string; reason: string }) => {
      return await apiRequest("POST", `/api/admin/apps/${appId}/reject`, { reason });
    },
    onSuccess: () => {
      toast({
        title: "اپلیکیشن رد شد",
        description: "اپلیکیشن با موفقیت رد شد",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-apps"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "خطای احراز هویت",
          description: "لطفاً دوباره وارد شوید...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "خطا در رد کردن",
        description: "متأسفانه عملیات انجام نشد",
        variant: "destructive",
      });
    },
  });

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

  if (user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">دسترسی غیرمجاز</h2>
          <p className="text-muted-foreground mb-4">شما به این بخش دسترسی ندارید</p>
          <Button onClick={() => window.history.back()} data-testid="button-go-back">
            بازگشت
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
          <h2 className="text-2xl font-bold">⚙️ پنل مدیریت</h2>
          <div className="flex gap-2">
            <Button variant="destructive" size="sm" data-testid="button-emergency-reports">
              <i className="fas fa-exclamation-triangle ml-2"></i>
              گزارش‌های اضطراری
            </Button>
            <Button className="persian-gradient text-white" size="sm" data-testid="button-add-admin">
              <i className="fas fa-plus ml-2"></i>
              ادمین جدید
            </Button>
          </div>
        </div>

        {/* System Overview */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <StatsCard
            value={systemStats?.totalUsers?.toLocaleString('fa-IR') || "0"}
            label="کل کاربران"
            icon="fas fa-users"
            color="blue-500"
            data-testid="stats-total-users"
          />
          <StatsCard
            value={systemStats?.totalApps?.toLocaleString('fa-IR') || "0"}
            label="کل مینی‌اپ‌ها"
            icon="fas fa-cube"
            color="accent"
            data-testid="stats-total-apps"
          />
          <StatsCard
            value="۱.۲M"
            label="درآمد کل"
            icon="fas fa-coins"
            color="green-500"
            data-testid="stats-total-revenue"
          />
          <StatsCard
            value={pendingApps.length.toString()}
            label="در انتظار تأیید"
            icon="fas fa-clock"
            color="orange-500"
            data-testid="stats-pending-approvals"
          />
        </div>

        {/* Quick Actions */}
        <div className="glass-card p-4 mb-6">
          <h3 className="font-semibold mb-4">اقدامات سریع</h3>
          
          <div className="grid grid-cols-2 gap-3">
            <Button
              className="bg-green-500/20 text-green-500 hover:bg-green-500/30 h-16 flex flex-col gap-1"
              data-testid="button-approve-apps"
            >
              <i className="fas fa-check-circle text-xl"></i>
              <div className="text-sm font-semibold">تأیید اپ‌ها</div>
              <div className="text-xs">{pendingApps.length} در انتظار</div>
            </Button>

            <Button
              variant="outline"
              className="bg-red-500/20 text-red-500 hover:bg-red-500/30 border-red-500/30 h-16 flex flex-col gap-1"
              data-testid="button-review-reports"
            >
              <i className="fas fa-exclamation-triangle text-xl"></i>
              <div className="text-sm font-semibold">بررسی گزارش‌ها</div>
              <div className="text-xs">۲۳ مورد جدید</div>
            </Button>

            <Button
              variant="outline"
              className="bg-blue-500/20 text-blue-500 hover:bg-blue-500/30 border-blue-500/30 h-16 flex flex-col gap-1"
              data-testid="button-manage-payments"
            >
              <i className="fas fa-credit-card text-xl"></i>
              <div className="text-sm font-semibold">مدیریت پرداخت</div>
              <div className="text-xs">۱۸ تراکنش</div>
            </Button>

            <Button
              variant="outline"
              className="bg-purple-500/20 text-purple-500 hover:bg-purple-500/30 border-purple-500/30 h-16 flex flex-col gap-1"
              data-testid="button-view-analytics"
            >
              <i className="fas fa-chart-line text-xl"></i>
              <div className="text-sm font-semibold">آنالیز سیستم</div>
              <div className="text-xs">گزارش کامل</div>
            </Button>
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="glass-card p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">تأیید‌های در انتظار</h3>
            <select className="bg-card border border-border rounded-lg px-3 py-2 text-sm" data-testid="select-approval-filter">
              <option>همه موارد</option>
              <option>اپلیکیشن‌ها</option>
              <option>پرداخت‌ها</option>
              <option>گزارش‌ها</option>
            </select>
          </div>

          <div className="space-y-3">
            {pendingApps.length > 0 ? (
              pendingApps.map((app) => (
                <div key={app.id} className="bg-background/50 rounded-lg p-4" data-testid={`pending-app-${app.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                        {app.iconUrl ? (
                          <img src={app.iconUrl} alt={app.name} className="w-full h-full rounded-xl object-cover" />
                        ) : (
                          <i className="fas fa-mobile-alt text-white"></i>
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold mb-1">{app.name}</h4>
                        <p className="text-sm text-muted-foreground mb-1">توسط: {app.developerId}</p>
                        <div className="flex items-center gap-3">
                          <span className="text-xs bg-orange-500/20 text-orange-500 px-2 py-1 rounded-full">
                            {app.type === 'mini_app' ? 'مینی‌اپ جدید' : 
                             app.type === 'bot' ? 'ربات جدید' : 
                             app.type === 'channel' ? 'کانال جدید' : 'گروه جدید'}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ارسال شده: {new Date(app.createdAt).toLocaleDateString('fa-IR')}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => approveAppMutation.mutate(app.id)}
                        disabled={approveAppMutation.isPending}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white"
                        data-testid={`button-approve-${app.id}`}
                      >
                        <i className="fas fa-check ml-1"></i>
                        تأیید
                      </Button>
                      <Button
                        onClick={() => rejectAppMutation.mutate({ appId: app.id, reason: "نیازمند بررسی بیشتر" })}
                        disabled={rejectAppMutation.isPending}
                        size="sm"
                        variant="destructive"
                        data-testid={`button-reject-${app.id}`}
                      >
                        <i className="fas fa-times ml-1"></i>
                        رد
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid={`button-view-details-${app.id}`}
                      >
                        <i className="fas fa-eye"></i>
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <i className="fas fa-check-circle text-4xl text-green-500 mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">همه موارد تأیید شده</h3>
                <p className="text-muted-foreground">در حال حاضر موردی برای تأیید وجود ندارد</p>
              </div>
            )}
          </div>
        </div>

        {/* Admin Tools */}
        <div className="space-y-4">
          <div className="glass-card p-4">
            <h3 className="font-semibold mb-3">مدیریت محتوا</h3>
            <div className="grid grid-cols-2 gap-3">
              <Button className="persian-gradient text-white" data-testid="button-manage-content">
                مدیریت اپ‌ها
              </Button>
              <Button variant="outline" data-testid="button-manage-users">
                مدیریت کاربران
              </Button>
            </div>
          </div>

          <div className="glass-card p-4">
            <h3 className="font-semibold mb-3">مالی</h3>
            <div className="grid grid-cols-2 gap-3">
              <Button className="bg-green-500 hover:bg-green-600 text-white" data-testid="button-payments">
                پرداخت‌ها
              </Button>
              <Button className="bg-orange-500 hover:bg-orange-600 text-white" data-testid="button-revenue-report">
                گزارش درآمد
              </Button>
            </div>
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
