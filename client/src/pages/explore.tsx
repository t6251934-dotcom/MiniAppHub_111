import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Header from "@/components/navigation/header";
import BottomNav from "@/components/navigation/bottom-nav";
import AppCard from "@/components/cards/app-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { App } from "@/types";

const categories = [
  { id: "shopping", name: "فروشگاه", icon: "fas fa-shopping-bag", color: "green-500" },
  { id: "finance", name: "مالی", icon: "fas fa-chart-line", color: "blue-500" },
  { id: "entertainment", name: "سرگرمی", icon: "fas fa-gamepad", color: "purple-500" },
  { id: "education", name: "آموزشی", icon: "fas fa-graduation-cap", color: "orange-500" },
  { id: "tools", name: "ابزارها", icon: "fas fa-tools", color: "gray-500" },
  { id: "news", name: "اخبار", icon: "fas fa-newspaper", color: "red-500" },
];

const appTypes = [
  { id: "all", name: "همه" },
  { id: "mini_app", name: "مینی‌اپ" },
  { id: "bot", name: "ربات‌ها" },
  { id: "channel", name: "کانال‌ها" },
  { id: "group", name: "گروه‌ها" },
];

export default function Explore() {
  const [location, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Parse URL params
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const categoryFromUrl = urlParams.get('category');
  const typeFromUrl = urlParams.get('type');

  const { data: apps = [], isLoading } = useQuery<App[]>({
    queryKey: ["/api/apps", { 
      category: selectedCategory || categoryFromUrl,
      type: selectedType === "all" ? (typeFromUrl || undefined) : selectedType,
      search: searchQuery || undefined,
      limit: 50 
    }],
  });

  const { data: searchResults = [] } = useQuery<App[]>({
    queryKey: ["/api/apps", { search: searchQuery }],
    enabled: !!searchQuery,
  });

  const displayApps = searchQuery ? searchResults : apps;

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategory(categoryId);
    navigate(`/explore?category=${categoryId}`);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      
      <main className="pb-20 p-4">
        <h2 className="text-2xl font-bold mb-6">🔍 کشف و جستجو</h2>
        
        {/* Search Bar */}
        <div className="relative mb-6">
          <Input
            type="text"
            placeholder="جستجو در مینی‌اپ‌ها، ربات‌ها و کانال‌ها..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-12"
            data-testid="input-search"
          />
          <i className="fas fa-search absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
        </div>

        {/* Type Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {appTypes.map((type) => (
            <Button
              key={type.id}
              variant={selectedType === type.id ? "default" : "secondary"}
              size="sm"
              onClick={() => setSelectedType(type.id)}
              className="whitespace-nowrap"
              data-testid={`button-type-${type.id}`}
            >
              {type.name}
            </Button>
          ))}
        </div>

        {!searchQuery && (
          <>
            {/* Categories Grid */}
            <div className="space-y-6 mb-8">
              {categories.map((category) => (
                <section key={category.id}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <span className={`w-8 h-8 bg-${category.color} rounded-lg flex items-center justify-center`}>
                        <i className={`${category.icon} text-white text-sm`}></i>
                      </span>
                      {category.name}
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCategoryClick(category.id)}
                      data-testid={`button-view-all-${category.id}`}
                    >
                      مشاهده همه
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {apps
                      .filter(app => app.category === category.id)
                      .slice(0, 2)
                      .map((app) => (
                        <AppCard
                          key={app.id}
                          app={app}
                          variant="detailed"
                          data-testid={`card-category-${category.id}-${app.id}`}
                        />
                      ))}
                  </div>
                </section>
              ))}
            </div>
          </>
        )}

        {/* Search Results or Filtered Apps */}
        {(searchQuery || selectedCategory || selectedType !== "all") && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">
                {searchQuery ? `نتایج جستجو برای "${searchQuery}"` : "نتایج فیلتر"}
              </h3>
              <span className="text-sm text-muted-foreground" data-testid="text-results-count">
                {displayApps.length} مورد
              </span>
            </div>
            
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="loading-spinner"></div>
              </div>
            ) : displayApps.length > 0 ? (
              <div className="space-y-3">
                {displayApps.map((app) => (
                  <AppCard
                    key={app.id}
                    app={app}
                    variant="detailed"
                    data-testid={`card-result-${app.id}`}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <i className="fas fa-search text-4xl text-muted-foreground mb-4"></i>
                <h3 className="text-lg font-semibold mb-2">نتیجه‌ای یافت نشد</h3>
                <p className="text-muted-foreground">
                  {searchQuery 
                    ? "متأسفانه برای جستجوی شما نتیجه‌ای یافت نشد"
                    : "در این دسته‌بندی موردی یافت نشد"
                  }
                </p>
              </div>
            )}
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
