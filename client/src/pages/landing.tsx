import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 persian-gradient rounded-xl flex items-center justify-center">
            <i className="fas fa-cube text-white text-xl"></i>
          </div>
          <h1 className="text-2xl font-bold">پرشین مینی‌اپ سنتر</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-8 text-center">
          {/* Hero Section */}
          <div className="space-y-4">
            <div className="w-24 h-24 persian-gradient rounded-2xl mx-auto flex items-center justify-center mb-6 animate-glow">
              <i className="fas fa-rocket text-white text-3xl"></i>
            </div>
            <h2 className="text-3xl font-bold">خوش آمدید</h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              به اکوسیستم کامل مینی‌اپ‌های فارسی در تلگرام بپیوندید
            </p>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <Card className="glassmorphism border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <i className="fas fa-star text-primary"></i>
                  </div>
                  <div className="text-right">
                    <h3 className="font-semibold">کسب پاداش</h3>
                    <p className="text-sm text-muted-foreground">با توکن $PERSIAN درآمد کسب کنید</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glassmorphism border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                    <i className="fas fa-rocket text-accent"></i>
                  </div>
                  <div className="text-right">
                    <h3 className="font-semibold">مینی‌اپ‌های منحصربه‌فرد</h3>
                    <p className="text-sm text-muted-foreground">دسترسی به بهترین اپ‌های فارسی</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glassmorphism border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <i className="fas fa-wallet text-green-500"></i>
                  </div>
                  <div className="text-right">
                    <h3 className="font-semibold">کیف پول یکپارچه</h3>
                    <p className="text-sm text-muted-foreground">مدیریت Stars و ارزهای دیجیتال</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Login Button */}
          <div className="pt-4">
            <Button 
              onClick={handleLogin}
              className="w-full persian-gradient text-white py-6 text-lg font-semibold rounded-xl hover:scale-105 transition-transform"
              data-testid="button-login"
            >
              <i className="fas fa-sign-in-alt ml-2"></i>
              ورود با تلگرام
            </Button>
          </div>

          {/* Footer */}
          <div className="text-xs text-muted-foreground">
            با ورود، شما با قوانین و مقررات موافقت می‌کنید
          </div>
        </div>
      </main>
    </div>
  );
}
