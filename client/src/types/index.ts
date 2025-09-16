export interface App {
  id: string;
  name: string;
  description: string | null;
  category: string;
  type: string;
  developerId: string;
  iconUrl: string | null;
  galleryImages: string[] | null;
  telegramUrl: string | null;
  status: string;
  downloads: number;
  rating: string;
  totalReviews: number;
  price: string;
  features: string[] | null;
  version: string;
  lastUpdate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  appId: string;
  userId: string;
  rating: number;
  comment: string | null;
  isVerified: boolean;
  helpfulCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: string;
  status: string;
  amount: string;
  currency: string;
  description: string | null;
  metadata: any;
  referenceId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Reward {
  id: string;
  userId: string;
  action: string;
  amount: string;
  currency: string;
  claimed: boolean;
  claimedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface WalletBalance {
  persianTokens: string;
  starsBalance: string;
  tonBalance: string;
}

export interface DeveloperStats {
  totalApps: number;
  totalDownloads: number;
  totalEarnings: string;
  averageRating: string;
}

export interface SystemStats {
  totalUsers: number;
  totalApps: number;
  totalTransactions: number;
  totalRewards: number;
}
