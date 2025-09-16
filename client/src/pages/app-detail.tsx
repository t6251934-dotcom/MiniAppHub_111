import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { App, Review } from "@/types";

export default function AppDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const { data: app, isLoading } = useQuery<App>({
    queryKey: ["/api/apps", id],
    enabled: !!id,
  });

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ["/api/apps", id, "reviews"],
    enabled: !!id,
  });

  const installMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/apps/${id}/install`);
    },
    onSuccess: () => {
      toast({
        title: "نصب موفق",
        description: "اپلیکیشن با موفقیت نصب شد!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/apps", id] });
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
        title: "خطا در نصب",
        description: "متأسفانه نصب اپلیکیشن انجام نشد",
        variant: "destructive",
      });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async (reviewData: { rating: number; comment: string }) => {
      return await apiRequest("POST", `/api/apps/${id}/reviews`, reviewData);
    },
    onSuccess: () => {
      toast({
        title: "نظر ثبت شد",
        description: "نظر شما با موفقیت ثبت شد!",
      });
      setShowReviewForm(false);
      setReviewComment("");
      setReviewRating(5);
      queryClient.invalidateQueries({ queryKey: ["/api/apps", id, "reviews"] });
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
        title: "خطا در ثبت نظر",
        description: "متأسفانه نظر شما ثبت نشد",
        variant: "destructive",
      });
    },
  });

  const handleInstall = () => {
    if (!user) {
      toast({
        title: "خطای احراز هویت",
        description: "برای نصب لطفاً وارد شوید",
        variant: "destructive",
      });
      return;
    }
    installMutation.mutate();
  };

  const handleSubmitReview = () => {
    if (!reviewComment.trim()) {
      toast({
        title: "خطا",
        description: "لطفاً نظر خود را بنویسید",
        variant: "destructive",
      });
      return;
    }
    reviewMutation.mutate({
      rating: reviewRating,
      comment: reviewComment,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">اپلیکیشن یافت نشد</h2>
          <Button onClick={() => navigate("/explore")} data-testid="button-back-to-explore">
            بازگشت به کشف
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header with back button */}
      <div className="sticky top-0 z-10 glass-card p-4">
        <button 
          onClick={() => navigate("/explore")} 
          className="w-10 h-10 glass-card rounded-full flex items-center justify-center"
          data-testid="button-back"
        >
          <i className="fas fa-arrow-right text-foreground"></i>
        </button>
      </div>

      {/* Hero Image */}
      <div className="h-48 bg-gradient-to-br from-primary to-accent relative">
        <img 
          src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400" 
          alt={app.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20"></div>
      </div>

      {/* App Info */}
      <div className="p-4 -mt-8 relative z-10">
        <div className="glass-card p-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
              {app.iconUrl ? (
                <img src={app.iconUrl} alt={app.name} className="w-full h-full rounded-2xl object-cover" />
              ) : (
                <i className="fas fa-cube text-white text-2xl"></i>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold mb-1" data-testid="text-app-name">{app.name}</h1>
              <p className="text-muted-foreground text-sm mb-2" data-testid="text-app-developer">
                توسعه‌دهنده: {app.developerId}
              </p>
              <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <i className="fas fa-star text-yellow-400"></i>
                  <span data-testid="text-app-rating">{parseFloat(app.rating).toFixed(1)}</span>
                </span>
                <span data-testid="text-app-downloads">{app.downloads.toLocaleString('fa-IR')} نصب</span>
                <span className="bg-primary/20 text-primary px-2 py-1 rounded text-xs" data-testid="text-app-price">
                  {parseFloat(app.price) > 0 ? `${app.price} Stars` : "رایگان"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mb-6">
            <Button
              onClick={handleInstall}
              disabled={installMutation.isPending}
              className="flex-1 persian-gradient text-white font-medium"
              data-testid="button-install-app"
            >
              {installMutation.isPending ? (
                <div className="loading-spinner"></div>
              ) : (
                <>
                  <i className="fas fa-download ml-2"></i>
                  نصب اپلیکیشن
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12"
              data-testid="button-favorite"
            >
              <i className="fas fa-heart"></i>
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12"
              data-testid="button-share"
            >
              <i className="fas fa-share"></i>
            </Button>
          </div>
        </div>
      </div>

      {/* App Details */}
      <div className="px-4 space-y-4">
        {/* Description */}
        <div className="glass-card p-4">
          <h3 className="font-semibold mb-2">توضیحات</h3>
          <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-app-description">
            {app.description || "توضیحاتی برای این اپلیکیشن ارائه نشده است."}
          </p>
        </div>

        {/* Features */}
        {app.features && app.features.length > 0 && (
          <div className="glass-card p-4">
            <h3 className="font-semibold mb-3">ویژگی‌ها</h3>
            <div className="space-y-2 text-sm">
              {app.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                  <i className="fas fa-check text-green-500"></i>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">نظرات کاربران</h3>
            <Button
              onClick={() => setShowReviewForm(!showReviewForm)}
              size="sm"
              data-testid="button-write-review"
            >
              نوشتن نظر
            </Button>
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <div className="mb-4 p-4 bg-background/50 rounded-lg">
              <div className="mb-3">
                <label className="block text-sm font-medium mb-2">امتیاز:</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className={`text-2xl ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-400'}`}
                      data-testid={`button-rating-${star}`}
                    >
                      <i className="fas fa-star"></i>
                    </button>
                  ))}
                </div>
              </div>
              <Textarea
                placeholder="نظر خود را بنویسید..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="mb-3"
                data-testid="textarea-review-comment"
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleSubmitReview}
                  disabled={reviewMutation.isPending}
                  size="sm"
                  data-testid="button-submit-review"
                >
                  {reviewMutation.isPending ? "در حال ارسال..." : "ارسال نظر"}
                </Button>
                <Button
                  onClick={() => setShowReviewForm(false)}
                  variant="outline"
                  size="sm"
                  data-testid="button-cancel-review"
                >
                  انصراف
                </Button>
              </div>
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {reviews.length > 0 ? (
              reviews.map((review) => (
                <div key={review.id} className="flex gap-3" data-testid={`review-${review.id}`}>
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-sm font-bold">
                    {review.userId.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{review.userId}</span>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <i
                            key={star}
                            className={`fas fa-star text-xs ${
                              star <= review.rating ? 'text-yellow-400' : 'text-gray-400'
                            }`}
                          ></i>
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                هنوز نظری ثبت نشده است
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="h-20"></div>
    </div>
  );
}
