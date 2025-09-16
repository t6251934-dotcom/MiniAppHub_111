import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
  decimal,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  username: varchar("username").unique(),
  persianTokens: decimal("persian_tokens", { precision: 20, scale: 8 }).default("0"),
  starsBalance: decimal("stars_balance", { precision: 20, scale: 8 }).default("0"),
  tonBalance: decimal("ton_balance", { precision: 20, scale: 8 }).default("0"),
  level: integer("level").default(1),
  role: varchar("role").default("user"),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// App categories enum
export const appCategoryEnum = pgEnum("app_category", [
  "shopping", "finance", "entertainment", "education", "tools", "news", "social", "health", "productivity"
]);

// App status enum
export const appStatusEnum = pgEnum("app_status", [
  "draft", "pending", "approved", "rejected", "suspended"
]);

// App type enum
export const appTypeEnum = pgEnum("app_type", [
  "mini_app", "bot", "channel", "group"
]);

// Apps/Mini-Apps table
export const apps = pgTable("apps", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: appCategoryEnum("category").notNull(),
  type: appTypeEnum("type").notNull(),
  developerId: varchar("developer_id").references(() => users.id).notNull(),
  iconUrl: varchar("icon_url"),
  galleryImages: jsonb("gallery_images"),
  telegramUrl: varchar("telegram_url"),
  status: appStatusEnum("status").default("draft"),
  downloads: integer("downloads").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  totalReviews: integer("total_reviews").default(0),
  price: decimal("price", { precision: 10, scale: 2 }).default("0"),
  features: jsonb("features"),
  version: varchar("version").default("1.0.0"),
  lastUpdate: timestamp("last_update").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  appId: uuid("app_id").references(() => apps.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  isVerified: boolean("is_verified").default(false),
  helpfulCount: integer("helpful_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Transaction types enum
export const transactionTypeEnum = pgEnum("transaction_type", [
  "purchase", "reward", "exchange", "withdrawal", "deposit", "staking", "referral"
]);

// Transaction status enum
export const transactionStatusEnum = pgEnum("transaction_status", [
  "pending", "completed", "failed", "cancelled"
]);

// Transactions table
export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: transactionTypeEnum("type").notNull(),
  status: transactionStatusEnum("status").default("pending"),
  amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
  currency: varchar("currency").notNull(), // PERSIAN, STARS, TON, etc.
  description: text("description"),
  metadata: jsonb("metadata"),
  referenceId: varchar("reference_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Rewards table
export const rewards = pgTable("rewards", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  action: varchar("action").notNull(), // app_install, review, daily_login, etc.
  amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
  currency: varchar("currency").default("PERSIAN"),
  claimed: boolean("claimed").default(false),
  claimedAt: timestamp("claimed_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// User app installations table
export const userApps = pgTable("user_apps", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  appId: uuid("app_id").references(() => apps.id).notNull(),
  installedAt: timestamp("installed_at").defaultNow(),
  lastUsed: timestamp("last_used"),
  usageCount: integer("usage_count").default(0),
});

// Admin actions log table
export const adminActions = pgTable("admin_actions", {
  id: uuid("id").primaryKey().defaultRandom(),
  adminId: varchar("admin_id").references(() => users.id).notNull(),
  action: varchar("action").notNull(),
  targetType: varchar("target_type").notNull(), // user, app, transaction, etc.
  targetId: varchar("target_id").notNull(),
  details: jsonb("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  apps: many(apps),
  reviews: many(reviews),
  transactions: many(transactions),
  rewards: many(rewards),
  userApps: many(userApps),
  adminActions: many(adminActions),
}));

export const appsRelations = relations(apps, ({ one, many }) => ({
  developer: one(users, {
    fields: [apps.developerId],
    references: [users.id],
  }),
  reviews: many(reviews),
  userApps: many(userApps),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  app: one(apps, {
    fields: [reviews.appId],
    references: [apps.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));

export const rewardsRelations = relations(rewards, ({ one }) => ({
  user: one(users, {
    fields: [rewards.userId],
    references: [users.id],
  }),
}));

export const userAppsRelations = relations(userApps, ({ one }) => ({
  user: one(users, {
    fields: [userApps.userId],
    references: [users.id],
  }),
  app: one(apps, {
    fields: [userApps.appId],
    references: [apps.id],
  }),
}));

export const adminActionsRelations = relations(adminActions, ({ one }) => ({
  admin: one(users, {
    fields: [adminActions.adminId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAppSchema = createInsertSchema(apps).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastUpdate: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRewardSchema = createInsertSchema(rewards).omit({
  id: true,
  createdAt: true,
});

export const insertUserAppSchema = createInsertSchema(userApps).omit({
  id: true,
  installedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type App = typeof apps.$inferSelect;
export type InsertApp = z.infer<typeof insertAppSchema>;

export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type Reward = typeof rewards.$inferSelect;
export type InsertReward = z.infer<typeof insertRewardSchema>;

export type UserApp = typeof userApps.$inferSelect;
export type InsertUserApp = z.infer<typeof insertUserAppSchema>;

export type AdminAction = typeof adminActions.$inferSelect;
