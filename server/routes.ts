import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertAppSchema, insertReviewSchema, insertTransactionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // App routes
  app.get('/api/apps', async (req, res) => {
    try {
      const { category, type, status = 'approved', limit = 20, offset = 0, search } = req.query;
      
      let apps;
      if (search) {
        apps = await storage.searchApps(search as string);
      } else {
        apps = await storage.getApps({
          category: category as string,
          type: type as string,
          status: status as string,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
        });
      }
      
      res.json(apps);
    } catch (error) {
      console.error("Error fetching apps:", error);
      res.status(500).json({ message: "Failed to fetch apps" });
    }
  });

  app.get('/api/apps/:id', async (req, res) => {
    try {
      const app = await storage.getApp(req.params.id);
      if (!app) {
        return res.status(404).json({ message: "App not found" });
      }
      res.json(app);
    } catch (error) {
      console.error("Error fetching app:", error);
      res.status(500).json({ message: "Failed to fetch app" });
    }
  });

  app.post('/api/apps', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const appData = insertAppSchema.parse({
        ...req.body,
        developerId: userId,
      });
      
      const app = await storage.createApp(appData);
      res.status(201).json(app);
    } catch (error) {
      console.error("Error creating app:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid app data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create app" });
    }
  });

  app.put('/api/apps/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const app = await storage.getApp(req.params.id);
      
      if (!app) {
        return res.status(404).json({ message: "App not found" });
      }
      
      if (app.developerId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this app" });
      }
      
      const updates = insertAppSchema.partial().parse(req.body);
      const updatedApp = await storage.updateApp(req.params.id, updates);
      
      res.json(updatedApp);
    } catch (error) {
      console.error("Error updating app:", error);
      res.status(500).json({ message: "Failed to update app" });
    }
  });

  app.post('/api/apps/:id/install', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const appId = req.params.id;
      
      const userApp = await storage.installApp(userId, appId);
      
      // Create reward for installing app
      await storage.createReward({
        userId,
        action: 'app_install',
        amount: '50',
        currency: 'PERSIAN',
      });
      
      res.status(201).json(userApp);
    } catch (error) {
      console.error("Error installing app:", error);
      res.status(500).json({ message: "Failed to install app" });
    }
  });

  // Review routes
  app.get('/api/apps/:id/reviews', async (req, res) => {
    try {
      const { limit = 10 } = req.query;
      const reviews = await storage.getReviews(req.params.id, parseInt(limit as string));
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post('/api/apps/:id/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const appId = req.params.id;
      
      // Check if user already reviewed this app
      const existingReview = await storage.getUserReview(userId, appId);
      if (existingReview) {
        return res.status(400).json({ message: "You have already reviewed this app" });
      }
      
      const reviewData = insertReviewSchema.parse({
        ...req.body,
        appId,
        userId,
      });
      
      const review = await storage.createReview(reviewData);
      
      // Create reward for writing review
      await storage.createReward({
        userId,
        action: 'write_review',
        amount: '25',
        currency: 'PERSIAN',
      });
      
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid review data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Wallet routes
  app.get('/api/wallet/balance', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({
        persianTokens: user.persianTokens,
        starsBalance: user.starsBalance,
        tonBalance: user.tonBalance,
      });
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      res.status(500).json({ message: "Failed to fetch wallet balance" });
    }
  });

  app.get('/api/wallet/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { limit = 20 } = req.query;
      
      const transactions = await storage.getTransactions(userId, parseInt(limit as string));
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post('/api/wallet/buy-stars', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { amount, paymentMethod } = req.body;
      
      // Create transaction record
      const transaction = await storage.createTransaction({
        userId,
        type: 'purchase',
        amount: amount.toString(),
        currency: 'STARS',
        description: `Purchased ${amount} Stars via ${paymentMethod}`,
        status: 'pending',
      });
      
      // TODO: Integrate with actual payment processor (ZarinPal/IDPay)
      // For now, simulate successful payment
      await storage.updateTransaction(transaction.id, { status: 'completed' });
      
      res.json({ success: true, transaction });
    } catch (error) {
      console.error("Error buying stars:", error);
      res.status(500).json({ message: "Failed to buy stars" });
    }
  });

  app.get('/api/wallet/rewards', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const rewards = await storage.getUnclaimedRewards(userId);
      res.json(rewards);
    } catch (error) {
      console.error("Error fetching rewards:", error);
      res.status(500).json({ message: "Failed to fetch rewards" });
    }
  });

  app.post('/api/wallet/claim-reward/:id', isAuthenticated, async (req: any, res) => {
    try {
      const rewardId = req.params.id;
      const reward = await storage.claimReward(rewardId);
      res.json(reward);
    } catch (error) {
      console.error("Error claiming reward:", error);
      res.status(500).json({ message: "Failed to claim reward" });
    }
  });

  // Developer routes
  app.get('/api/developer/apps', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const apps = await storage.getAppsByDeveloper(userId);
      res.json(apps);
    } catch (error) {
      console.error("Error fetching developer apps:", error);
      res.status(500).json({ message: "Failed to fetch developer apps" });
    }
  });

  app.get('/api/developer/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDeveloperStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching developer stats:", error);
      res.status(500).json({ message: "Failed to fetch developer stats" });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get('/api/admin/pending-apps', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const apps = await storage.getPendingApps();
      res.json(apps);
    } catch (error) {
      console.error("Error fetching pending apps:", error);
      res.status(500).json({ message: "Failed to fetch pending apps" });
    }
  });

  app.post('/api/admin/apps/:id/approve', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const app = await storage.approveApp(req.params.id, user.id);
      res.json(app);
    } catch (error) {
      console.error("Error approving app:", error);
      res.status(500).json({ message: "Failed to approve app" });
    }
  });

  app.post('/api/admin/apps/:id/reject', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const { reason } = req.body;
      const app = await storage.rejectApp(req.params.id, user.id, reason);
      res.json(app);
    } catch (error) {
      console.error("Error rejecting app:", error);
      res.status(500).json({ message: "Failed to reject app" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
