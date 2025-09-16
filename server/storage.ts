import {
  users,
  apps,
  reviews,
  transactions,
  rewards,
  userApps,
  adminActions,
  type User,
  type UpsertUser,
  type App,
  type InsertApp,
  type Review,
  type InsertReview,
  type Transaction,
  type InsertTransaction,
  type Reward,
  type InsertReward,
  type UserApp,
  type InsertUserApp,
  type AdminAction,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, or, like, count } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByUsername(username: string): Promise<User | undefined>;
  
  // App operations
  getApps(filters?: { category?: string; type?: string; status?: string; limit?: number; offset?: number }): Promise<App[]>;
  getApp(id: string): Promise<App | undefined>;
  createApp(app: InsertApp): Promise<App>;
  updateApp(id: string, updates: Partial<InsertApp>): Promise<App>;
  deleteApp(id: string): Promise<void>;
  getAppsByDeveloper(developerId: string): Promise<App[]>;
  searchApps(query: string): Promise<App[]>;
  
  // Review operations
  getReviews(appId: string, limit?: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  getUserReview(userId: string, appId: string): Promise<Review | undefined>;
  
  // Transaction operations
  getTransactions(userId: string, limit?: number): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction>;
  
  // Reward operations
  getUnclaimedRewards(userId: string): Promise<Reward[]>;
  createReward(reward: InsertReward): Promise<Reward>;
  claimReward(id: string): Promise<Reward>;
  
  // User app operations
  installApp(userId: string, appId: string): Promise<UserApp>;
  getUserApps(userId: string): Promise<UserApp[]>;
  updateAppUsage(userId: string, appId: string): Promise<void>;
  
  // Admin operations
  getPendingApps(): Promise<App[]>;
  approveApp(appId: string, adminId: string): Promise<App>;
  rejectApp(appId: string, adminId: string, reason: string): Promise<App>;
  getAdminActions(limit?: number): Promise<AdminAction[]>;
  
  // Stats operations
  getSystemStats(): Promise<{
    totalUsers: number;
    totalApps: number;
    totalTransactions: number;
    totalRewards: number;
  }>;
  getDeveloperStats(developerId: string): Promise<{
    totalApps: number;
    totalDownloads: number;
    totalEarnings: string;
    averageRating: string;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  // App operations
  async getApps(filters?: { category?: string; type?: string; status?: string; limit?: number; offset?: number }): Promise<App[]> {
    let query = db.select().from(apps);
    
    if (filters?.category) {
      query = query.where(eq(apps.category, filters.category as any));
    }
    if (filters?.type) {
      query = query.where(eq(apps.type, filters.type as any));
    }
    if (filters?.status) {
      query = query.where(eq(apps.status, filters.status as any));
    }
    
    query = query.orderBy(desc(apps.downloads));
    
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }
    
    return query;
  }

  async getApp(id: string): Promise<App | undefined> {
    const [app] = await db.select().from(apps).where(eq(apps.id, id));
    return app;
  }

  async createApp(app: InsertApp): Promise<App> {
    const [newApp] = await db.insert(apps).values(app).returning();
    return newApp;
  }

  async updateApp(id: string, updates: Partial<InsertApp>): Promise<App> {
    const [app] = await db
      .update(apps)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(apps.id, id))
      .returning();
    return app;
  }

  async deleteApp(id: string): Promise<void> {
    await db.delete(apps).where(eq(apps.id, id));
  }

  async getAppsByDeveloper(developerId: string): Promise<App[]> {
    return db.select().from(apps).where(eq(apps.developerId, developerId));
  }

  async searchApps(query: string): Promise<App[]> {
    return db
      .select()
      .from(apps)
      .where(
        or(
          like(apps.name, `%${query}%`),
          like(apps.description, `%${query}%`)
        )
      )
      .orderBy(desc(apps.downloads));
  }

  // Review operations
  async getReviews(appId: string, limit = 10): Promise<Review[]> {
    return db
      .select()
      .from(reviews)
      .where(eq(reviews.appId, appId))
      .orderBy(desc(reviews.createdAt))
      .limit(limit);
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    
    // Update app rating
    const [stats] = await db
      .select({
        avgRating: sql`AVG(${reviews.rating})::decimal`,
        totalReviews: count(reviews.id),
      })
      .from(reviews)
      .where(eq(reviews.appId, review.appId));
    
    await db
      .update(apps)
      .set({
        rating: stats.avgRating,
        totalReviews: stats.totalReviews,
      })
      .where(eq(apps.id, review.appId));
    
    return newReview;
  }

  async getUserReview(userId: string, appId: string): Promise<Review | undefined> {
    const [review] = await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.userId, userId), eq(reviews.appId, appId)));
    return review;
  }

  // Transaction operations
  async getTransactions(userId: string, limit = 20): Promise<Transaction[]> {
    return db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt))
      .limit(limit);
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }

  async updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction> {
    const [transaction] = await db
      .update(transactions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(transactions.id, id))
      .returning();
    return transaction;
  }

  // Reward operations
  async getUnclaimedRewards(userId: string): Promise<Reward[]> {
    return db
      .select()
      .from(rewards)
      .where(and(eq(rewards.userId, userId), eq(rewards.claimed, false)))
      .orderBy(desc(rewards.createdAt));
  }

  async createReward(reward: InsertReward): Promise<Reward> {
    const [newReward] = await db.insert(rewards).values(reward).returning();
    return newReward;
  }

  async claimReward(id: string): Promise<Reward> {
    const [reward] = await db
      .update(rewards)
      .set({ claimed: true, claimedAt: new Date() })
      .where(eq(rewards.id, id))
      .returning();
    return reward;
  }

  // User app operations
  async installApp(userId: string, appId: string): Promise<UserApp> {
    const [userApp] = await db.insert(userApps).values({ userId, appId }).returning();
    
    // Increment app downloads
    await db
      .update(apps)
      .set({ downloads: sql`${apps.downloads} + 1` })
      .where(eq(apps.id, appId));
    
    return userApp;
  }

  async getUserApps(userId: string): Promise<UserApp[]> {
    return db.select().from(userApps).where(eq(userApps.userId, userId));
  }

  async updateAppUsage(userId: string, appId: string): Promise<void> {
    await db
      .update(userApps)
      .set({
        lastUsed: new Date(),
        usageCount: sql`${userApps.usageCount} + 1`,
      })
      .where(and(eq(userApps.userId, userId), eq(userApps.appId, appId)));
  }

  // Admin operations
  async getPendingApps(): Promise<App[]> {
    return db.select().from(apps).where(eq(apps.status, "pending"));
  }

  async approveApp(appId: string, adminId: string): Promise<App> {
    const [app] = await db
      .update(apps)
      .set({ status: "approved" })
      .where(eq(apps.id, appId))
      .returning();
    
    await db.insert(adminActions).values({
      adminId,
      action: "approve_app",
      targetType: "app",
      targetId: appId,
    });
    
    return app;
  }

  async rejectApp(appId: string, adminId: string, reason: string): Promise<App> {
    const [app] = await db
      .update(apps)
      .set({ status: "rejected" })
      .where(eq(apps.id, appId))
      .returning();
    
    await db.insert(adminActions).values({
      adminId,
      action: "reject_app",
      targetType: "app",
      targetId: appId,
      details: { reason },
    });
    
    return app;
  }

  async getAdminActions(limit = 50): Promise<AdminAction[]> {
    return db
      .select()
      .from(adminActions)
      .orderBy(desc(adminActions.createdAt))
      .limit(limit);
  }

  // Stats operations
  async getSystemStats(): Promise<{
    totalUsers: number;
    totalApps: number;
    totalTransactions: number;
    totalRewards: number;
  }> {
    const [userStats] = await db.select({ count: count() }).from(users);
    const [appStats] = await db.select({ count: count() }).from(apps);
    const [transactionStats] = await db.select({ count: count() }).from(transactions);
    const [rewardStats] = await db.select({ count: count() }).from(rewards);
    
    return {
      totalUsers: userStats.count,
      totalApps: appStats.count,
      totalTransactions: transactionStats.count,
      totalRewards: rewardStats.count,
    };
  }

  async getDeveloperStats(developerId: string): Promise<{
    totalApps: number;
    totalDownloads: number;
    totalEarnings: string;
    averageRating: string;
  }> {
    const [stats] = await db
      .select({
        totalApps: count(apps.id),
        totalDownloads: sql`SUM(${apps.downloads})::integer`,
        averageRating: sql`AVG(${apps.rating})::decimal`,
      })
      .from(apps)
      .where(eq(apps.developerId, developerId));
    
    const [earnings] = await db
      .select({
        totalEarnings: sql`SUM(${transactions.amount})::decimal`,
      })
      .from(transactions)
      .where(and(
        eq(transactions.userId, developerId),
        eq(transactions.type, "purchase"),
        eq(transactions.status, "completed")
      ));
    
    return {
      totalApps: stats.totalApps,
      totalDownloads: stats.totalDownloads || 0,
      totalEarnings: earnings?.totalEarnings || "0",
      averageRating: stats.averageRating || "0",
    };
  }
}

export const storage = new DatabaseStorage();
