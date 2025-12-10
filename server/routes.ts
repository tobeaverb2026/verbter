import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertArticleSchema, insertCommentSchema, type Category } from "@shared/schema";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Setup Replit Auth
  await setupAuth(app);

  // Auth routes - returns user or null (no auth required)
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      if (!req.isAuthenticated() || !req.user?.claims?.sub) {
        return res.json(null);
      }
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.json(null);
    }
  });

  // Get all articles for admin (includes drafts and scheduled)
  app.get('/api/admin/articles', isAuthenticated, async (req: Request, res: Response) => {
    try {
      const articles = await storage.getAllArticles();
      res.json(articles);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get Stripe publishable key
  app.get("/api/stripe/publishable-key", async (req: Request, res: Response) => {
    try {
      const key = await getStripePublishableKey();
      res.json({ publishableKey: key });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create donation checkout session
  app.post("/api/donate", async (req: Request, res: Response) => {
    try {
      const { amount, articleId, message, donorName } = req.body;
      
      if (!amount || amount < 100) {
        return res.status(400).json({ error: "Minimum donation is $1" });
      }

      const stripe = await getUncachableStripeClient();
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Buy me a coffee',
              description: message ? `Message: ${message}` : 'Support the writer',
            },
            unit_amount: amount,
          },
          quantity: 1,
        }],
        mode: 'payment',
        success_url: `${req.protocol}://${req.get('host')}/donation-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.protocol}://${req.get('host')}/article/${articleId || ''}`,
        metadata: {
          articleId: articleId || '',
          donorName: donorName || '',
          message: message || '',
        },
      });

      // Record the donation
      await storage.createDonation({
        articleId,
        amount,
        message,
        donorName,
        stripeSessionId: session.id,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Donation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Search articles (must be before /api/articles/:id to match first)
  app.get("/api/articles/search", async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string;
      if (!query || query.length < 2) {
        return res.json([]);
      }
      const articles = await storage.searchArticles(query);
      res.json(articles);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Articles
  app.get("/api/articles", async (req: Request, res: Response) => {
    try {
      const category = req.query.category as Category | undefined;
      const articles = await storage.getArticles(category);
      res.json(articles);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/articles/:id", async (req: Request, res: Response) => {
    try {
      const article = await storage.getArticle(req.params.id);
      if (!article) {
        return res.status(404).json({ error: "Article not found" });
      }
      res.json(article);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Protected article management routes (require authentication)
  app.post("/api/articles", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const parsed = insertArticleSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const article = await storage.createArticle(parsed.data);
      res.status(201).json(article);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/articles/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const article = await storage.updateArticle(req.params.id, req.body);
      if (!article) {
        return res.status(404).json({ error: "Article not found" });
      }
      res.json(article);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/articles/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      await storage.deleteArticle(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Comments
  app.get("/api/articles/:id/comments", async (req: Request, res: Response) => {
    try {
      const comments = await storage.getComments(req.params.id);
      res.json(comments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/comments", async (req: Request, res: Response) => {
    try {
      const parsed = insertCommentSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const comment = await storage.createComment(parsed.data);
      res.status(201).json(comment);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Article Likes
  app.post("/api/articles/:id/like", async (req: Request, res: Response) => {
    try {
      const visitorId = req.body.visitorId || req.ip;
      await storage.likeArticle(req.params.id, visitorId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/articles/:id/unlike", async (req: Request, res: Response) => {
    try {
      const visitorId = req.body.visitorId || req.ip;
      await storage.unlikeArticle(req.params.id, visitorId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/articles/:id/liked", async (req: Request, res: Response) => {
    try {
      const visitorId = (req.query.visitorId as string) || req.ip || '';
      const liked = await storage.hasLikedArticle(req.params.id, visitorId);
      res.json({ liked });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Comment Likes
  app.post("/api/comments/:id/like", async (req: Request, res: Response) => {
    try {
      const visitorId = req.body.visitorId || req.ip;
      await storage.likeComment(req.params.id, visitorId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/comments/:id/unlike", async (req: Request, res: Response) => {
    try {
      const visitorId = req.body.visitorId || req.ip;
      await storage.unlikeComment(req.params.id, visitorId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
