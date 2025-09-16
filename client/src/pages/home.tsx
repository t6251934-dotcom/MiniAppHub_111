import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/navigation/header";
import BottomNav from "@/components/navigation/bottom-nav";
import HeroCarousel from "@/components/carousel/hero-carousel";
import AppCard from "@/components/cards/app-card";
import StatsCard from "@/components/cards/stats-card";
import { App } from "@/types";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();

  const { data: hotApps = [] } = useQuery<App[]>({
    queryKey: ["/api/apps", { limit: 6, category: "entertainment" }],
  });

  const { data: editorChoice = [] } = useQuery<App[]>({
    queryKey: ["/api/apps", { limit: 3, status: "approved" }],
  });

  const { data: popularInIran = [] } = useQuery<App[]>({
    queryKey: ["/api/apps", { limit: 3, type: "channel" }],
  });

  const { data: systemStats } = useQuery({
    queryKey: ["/api/admin/stats"],
    retry: false,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      
      <main className="pb-20">
        {/* Hero Carousel */}
        <section className="hero-bg p-4 pb-8">
          <HeroCarousel />
        </section>

        {/* Quick Stats */}
        <section className="px-4 -mt-6 mb-6">
          <div className="glass-card p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <StatsCard
                value={systemStats?.totalApps?.toString() || "123"}
                label="مینی‌اپ"
                icon="fas fa-cube"
                color="primary"
                data-testid="stats-total-apps"
              />
              <StatsCard
                value="45K"
                label="کاربر فعال"
                icon="fas fa-users"
                color="accent"
                data-testid="stats-active-users"
              />
              <StatsCard
                value="123M"
                label="$PERSIAN"
                icon="fas fa-coins"
                color="primary"
                data-testid="stats-persian-tokens"
              />
            </div>
          </div>
        </section>

        {/* Hot Today Section */}
        <section className="px-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">🔥 داغ‌ترین‌های امروز</h3>
            <Link href="/explore" className="text-primary text-sm" data-testid="link-view-all-hot">
              مشاهده همه
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {hotApps.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                variant="compact"
                data-testid={`card-hot-app-${app.id}`}
              />
            ))}
          </div>
        </section>

        {/* Editor's Choice */}
        <section className="px-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">⭐ انتخاب سردبیر</h3>
            <Link href="/explore" className="text-primary text-sm" data-testid="link-view-all-editor">
              مشاهده همه
            </Link>
          </div>
          <div className="space-y-3">
            {editorChoice.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                variant="featured"
                data-testid={`card-editor-choice-${app.id}`}
              />
            ))}
          </div>
        </section>

        {/* Categories Preview */}
        <section className="px-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">📱 دسته‌بندی‌ها</h3>
            <Link href="/explore" className="text-primary text-sm" data-testid="link-view-all-categories">
              مشاهده همه
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-3">
            <Link href="/explore?category=shopping" data-testid="button-category-shopping">
              <div className="glass-card p-4 text-center transition-all hover:scale-105">
                <div className="w-8 h-8 bg-green-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <i className="fas fa-shopping-bag text-white text-sm"></i>
                </div>
                <span className="text-xs">فروشگاه</span>
              </div>
            </Link>
            <Link href="/explore?category=finance" data-testid="button-category-finance">
              <div className="glass-card p-4 text-center transition-all hover:scale-105">
                <div className="w-8 h-8 bg-blue-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <i className="fas fa-chart-line text-white text-sm"></i>
                </div>
                <span className="text-xs">مالی</span>
              </div>
            </Link>
            <Link href="/explore?category=entertainment" data-testid="button-category-entertainment">
              <div className="glass-card p-4 text-center transition-all hover:scale-105">
                <div className="w-8 h-8 bg-purple-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <i className="fas fa-gamepad text-white text-sm"></i>
                </div>
                <span className="text-xs">سرگرمی</span>
              </div>
            </Link>
            <Link href="/explore?category=education" data-testid="button-category-education">
              <div className="glass-card p-4 text-center transition-all hover:scale-105">
                <div className="w-8 h-8 bg-orange-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <i className="fas fa-graduation-cap text-white text-sm"></i>
                </div>
                <span className="text-xs">آموزشی</span>
              </div>
            </Link>
          </div>
        </section>

        {/* Popular in Iran */}
        <section className="px-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold">🌟 پرطرفدار در ایران</h3>
            <Link href="/explore?type=channel" className="text-primary text-sm" data-testid="link-view-all-popular">
              مشاهده همه
            </Link>
          </div>
          <div className="space-y-3">
            {popularInIran.map((app) => (
              <AppCard
                key={app.id}
                app={app}
                variant="channel"
                data-testid={`card-popular-${app.id}`}
              />
            ))}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
