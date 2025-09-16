import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/navigation/header";
import BottomNav from "@/components/navigation/bottom-nav";
import BalanceCard from "@/components/wallet/balance-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { WalletBalance, Transaction, Reward } from "@/types";

export default function Wallet() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [buyAmount, setBuyAmount] = useState("");

  const { data: balance } = useQuery<WalletBalance>({
    queryKey: ["/api/wallet/balance"],
    enabled: !!user,
  });

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/wallet/transactions"],
    enabled: !!user,
  });

  const { data: rewards = [] } = useQuery<Reward[]>({
    queryKey: ["/api/wallet/rewards"],
    enabled: !!user,
  });

  const buyStarsMutation = useMutation({
    mutationFn: async (amount: string) => {
      return await apiRequest("POST", "/api/wallet/buy-stars", {
        amount: parseInt(amount),
        paymentMethod: "iranian_gateway"
      });
    },
    onSuccess: () => {
      toast({
        title: "خرید موفق",
        description: "Stars با موفقیت خریداری شد!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/transactions"] });
      setBuyAmount("");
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
        title: "خطا در خرید",
        description: "متأسفانه خرید انجام نشد",
        variant: "destructive",
      });
    },
  });

  const claimRewardMutation = useMutation({
    mutationFn: async (rewardId: string) => {
      return await apiRequest("POST", `/api/wallet/claim-reward/${rewardId}`);
    },
    onSuccess: () => {
      toast({
        title: "پاداش دریافت شد",
        description: "پاداش شما با موفقیت دریافت شد!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/rewards"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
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
        title: "خطا در دریافت پاداش",
        description: "متأسفانه پاداش دریافت نشد",
        variant: "destructive",
      });
    },
  });

  const handleBuyStars = () => {
    if (!buyAmount || parseInt(buyAmount) <= 0) {
      toast({
        title: "خطا",
        description: "لطفاً مقدار معتبری وارد کنید",
        variant: "destructive",
      });
      return;
    }
    buyStarsMutation.mutate(buyAmount);
  };

  const handleClaimReward = (rewardId: string) => {
    claimRewardMutation.mutate(rewardId);
  };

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
        <h2 className="text-2xl font-bold mb-6">💰 کیف پول</h2>

        {/* Balance Cards */}
        <div className="space-y-4 mb-6">
          <BalanceCard
            currency="Stars"
            balance={balance?.starsBalance || "0"}
            icon="fas fa-star"
            gradient="persian-gradient"
            subtitle="≈ ۱۲,۳۴۰ تومان"
            actionText="خرید"
            onAction={() => {}}
            data-testid="card-stars-balance"
          />

          <BalanceCard
            currency="$PERSIAN"
            balance={balance?.persianTokens || "0"}
            icon="fas fa-coins"
            gradient="glassmorphism"
            subtitle="≈ ۵۶.۷۸ USDT"
            actionText="تبدیل"
            onAction={() => {}}
            data-testid="card-persian-balance"
          />

          <BalanceCard
            currency="TON"
            balance={balance?.tonBalance || "0"}
            icon="fas fa-gem"
            gradient="glassmorphism"
            subtitle="شبکه TON"
            actionText="ارسال"
            onAction={() => {}}
            data-testid="card-ton-balance"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Dialog>
            <DialogTrigger asChild>
              <div className="glass-card p-4 text-center cursor-pointer hover:scale-105 transition-transform" data-testid="button-buy-stars">
                <div className="w-12 h-12 bg-green-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
                  <i className="fas fa-credit-card text-white"></i>
                </div>
                <span className="text-sm font-medium">خرید Stars</span>
              </div>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>خرید Telegram Stars</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">تعداد Stars</label>
                  <Input
                    type="number"
                    placeholder="مثال: 100"
                    value={buyAmount}
                    onChange={(e) => setBuyAmount(e.target.value)}
                    data-testid="input-buy-amount"
                  />
                </div>
                <div className="text-sm text-muted-foreground">
                  هزینه: {buyAmount ? (parseInt(buyAmount) * 100).toLocaleString('fa-IR') : '0'} تومان
                </div>
                <Button
                  onClick={handleBuyStars}
                  disabled={buyStarsMutation.isPending}
                  className="w-full"
                  data-testid="button-confirm-buy"
                >
                  {buyStarsMutation.isPending ? "در حال پردازش..." : "خرید"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <div className="glass-card p-4 text-center cursor-pointer hover:scale-105 transition-transform" data-testid="button-exchange">
            <div className="w-12 h-12 bg-blue-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
              <i className="fas fa-exchange-alt text-white"></i>
            </div>
            <span className="text-sm font-medium">تبدیل ارز</span>
          </div>
        </div>

        {/* Pending Rewards */}
        {rewards.length > 0 && (
          <div className="glass-card p-4 mb-6">
            <h3 className="font-semibold mb-4">پاداش‌های در انتظار</h3>
            <div className="space-y-3">
              {rewards.map((reward) => (
                <div key={reward.id} className="flex items-center justify-between" data-testid={`reward-${reward.id}`}>
                  <div>
                    <div className="font-medium text-sm">{reward.action}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(reward.createdAt).toLocaleDateString('fa-IR')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-sm text-green-500">
                      +{reward.amount} {reward.currency}
                    </div>
                    <Button
                      onClick={() => handleClaimReward(reward.id)}
                      disabled={claimRewardMutation.isPending}
                      size="sm"
                      variant="outline"
                      data-testid={`button-claim-${reward.id}`}
                    >
                      دریافت
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transaction History */}
        <div className="glass-card p-4">
          <h3 className="font-semibold mb-4">تاریخچه تراکنش‌ها</h3>
          <div className="space-y-3">
            {transactions.length > 0 ? (
              transactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between" data-testid={`transaction-${transaction.id}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      transaction.type === 'purchase' || transaction.type === 'reward' 
                        ? 'bg-green-500/20' 
                        : 'bg-red-500/20'
                    }`}>
                      <i className={`fas ${
                        transaction.type === 'purchase' || transaction.type === 'reward' 
                          ? 'fa-plus text-green-500' 
                          : 'fa-minus text-red-500'
                      }`}></i>
                    </div>
                    <div>
                      <div className="font-medium text-sm">{transaction.description}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(transaction.createdAt).toLocaleDateString('fa-IR')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-medium text-sm ${
                      transaction.type === 'purchase' || transaction.type === 'reward' 
                        ? 'text-green-500' 
                        : 'text-red-500'
                    }`}>
                      {transaction.type === 'purchase' || transaction.type === 'reward' ? '+' : '-'}
                      {transaction.amount} {transaction.currency}
                    </div>
                    <div className="text-xs text-muted-foreground">{transaction.status}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                تراکنشی یافت نشد
              </div>
            )}
          </div>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
