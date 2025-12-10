import { 
  articles, comments, articleLikes, commentLikes, donations, users,
  type Article, type InsertArticle,
  type Comment, type InsertComment, type CommentWithReplies,
  type ArticleLike, type InsertArticleLike,
  type CommentLike, type InsertCommentLike,
  type Donation, type InsertDonation,
  type Category,
  type User, type UpsertUser
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, isNull } from "drizzle-orm";

export interface IStorage {
  // Users (for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Articles
  getArticles(category?: Category): Promise<Article[]>;
  getAllArticles(): Promise<Article[]>;
  searchArticles(query: string): Promise<Article[]>;
  getArticle(id: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article | undefined>;
  deleteArticle(id: string): Promise<boolean>;
  publishScheduledArticles(): Promise<number>;
  
  // Comments
  getComments(articleId: string): Promise<CommentWithReplies[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  // Article Likes
  likeArticle(articleId: string, visitorId: string): Promise<boolean>;
  unlikeArticle(articleId: string, visitorId: string): Promise<boolean>;
  hasLikedArticle(articleId: string, visitorId: string): Promise<boolean>;
  
  // Comment Likes
  likeComment(commentId: string, visitorId: string): Promise<boolean>;
  unlikeComment(commentId: string, visitorId: string): Promise<boolean>;
  hasLikedComment(commentId: string, visitorId: string): Promise<boolean>;
  
  // Donations
  createDonation(donation: InsertDonation): Promise<Donation>;
}

export class DatabaseStorage implements IStorage {
  // Users (for Replit Auth)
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

  // Articles
  async getArticles(category?: Category): Promise<Article[]> {
    if (category) {
      return db.select().from(articles)
        .where(and(eq(articles.category, category), eq(articles.status, "published")))
        .orderBy(desc(articles.publishedAt));
    }
    return db.select().from(articles)
      .where(eq(articles.status, "published"))
      .orderBy(desc(articles.publishedAt));
  }

  async getAllArticles(): Promise<Article[]> {
    return db.select().from(articles).orderBy(desc(articles.publishedAt));
  }

  async searchArticles(query: string): Promise<Article[]> {
    const searchPattern = `%${query.toLowerCase()}%`;
    return db.select().from(articles)
      .where(and(
        eq(articles.status, "published"),
        sql`(LOWER(${articles.title}) LIKE ${searchPattern} OR LOWER(${articles.content}) LIKE ${searchPattern} OR LOWER(${articles.excerpt}) LIKE ${searchPattern})`
      ))
      .orderBy(desc(articles.publishedAt));
  }

  async getArticle(id: string): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.id, id));
    return article;
  }

  async createArticle(article: InsertArticle): Promise<Article> {
    const articleData: any = { ...article };
    if (article.scheduledPublishAt) {
      articleData.scheduledPublishAt = new Date(article.scheduledPublishAt);
    }
    const [newArticle] = await db.insert(articles).values(articleData).returning();
    return newArticle;
  }

  async updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article | undefined> {
    const articleData: any = { ...article };
    if (article.scheduledPublishAt) {
      articleData.scheduledPublishAt = new Date(article.scheduledPublishAt);
    }
    const [updated] = await db.update(articles).set(articleData).where(eq(articles.id, id)).returning();
    return updated;
  }

  async deleteArticle(id: string): Promise<boolean> {
    await db.delete(articles).where(eq(articles.id, id));
    return true;
  }

  async publishScheduledArticles(): Promise<number> {
    const now = new Date();
    const result = await db.update(articles)
      .set({ status: "published", publishedAt: now })
      .where(and(
        eq(articles.status, "scheduled"),
        sql`${articles.scheduledPublishAt} <= ${now}`
      ))
      .returning();
    return result.length;
  }

  // Comments
  async getComments(articleId: string): Promise<CommentWithReplies[]> {
    const allComments = await db.select().from(comments)
      .where(eq(comments.articleId, articleId))
      .orderBy(desc(comments.createdAt));
    
    // Build nested structure
    const commentMap = new Map<string, CommentWithReplies>();
    const rootComments: CommentWithReplies[] = [];

    // First pass: create map
    allComments.forEach(comment => {
      commentMap.set(comment.id, { ...comment, replies: [] });
    });

    // Second pass: build hierarchy
    allComments.forEach(comment => {
      const commentWithReplies = commentMap.get(comment.id)!;
      if (comment.parentId) {
        const parent = commentMap.get(comment.parentId);
        if (parent) {
          parent.replies = parent.replies || [];
          parent.replies.push(commentWithReplies);
        }
      } else {
        rootComments.push(commentWithReplies);
      }
    });

    return rootComments;
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  // Article Likes
  async likeArticle(articleId: string, visitorId: string): Promise<boolean> {
    const existing = await db.select().from(articleLikes)
      .where(and(eq(articleLikes.articleId, articleId), eq(articleLikes.visitorId, visitorId)));
    
    if (existing.length > 0) return false;

    await db.insert(articleLikes).values({ articleId, visitorId });
    await db.update(articles)
      .set({ likesCount: sql`${articles.likesCount} + 1` })
      .where(eq(articles.id, articleId));
    return true;
  }

  async unlikeArticle(articleId: string, visitorId: string): Promise<boolean> {
    const result = await db.delete(articleLikes)
      .where(and(eq(articleLikes.articleId, articleId), eq(articleLikes.visitorId, visitorId)));
    
    await db.update(articles)
      .set({ likesCount: sql`GREATEST(${articles.likesCount} - 1, 0)` })
      .where(eq(articles.id, articleId));
    return true;
  }

  async hasLikedArticle(articleId: string, visitorId: string): Promise<boolean> {
    const [like] = await db.select().from(articleLikes)
      .where(and(eq(articleLikes.articleId, articleId), eq(articleLikes.visitorId, visitorId)));
    return !!like;
  }

  // Comment Likes
  async likeComment(commentId: string, visitorId: string): Promise<boolean> {
    const existing = await db.select().from(commentLikes)
      .where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.visitorId, visitorId)));
    
    if (existing.length > 0) return false;

    await db.insert(commentLikes).values({ commentId, visitorId });
    await db.update(comments)
      .set({ likesCount: sql`${comments.likesCount} + 1` })
      .where(eq(comments.id, commentId));
    return true;
  }

  async unlikeComment(commentId: string, visitorId: string): Promise<boolean> {
    await db.delete(commentLikes)
      .where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.visitorId, visitorId)));
    
    await db.update(comments)
      .set({ likesCount: sql`GREATEST(${comments.likesCount} - 1, 0)` })
      .where(eq(comments.id, commentId));
    return true;
  }

  async hasLikedComment(commentId: string, visitorId: string): Promise<boolean> {
    const [like] = await db.select().from(commentLikes)
      .where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.visitorId, visitorId)));
    return !!like;
  }

  // Donations
  async createDonation(donation: InsertDonation): Promise<Donation> {
    const [newDonation] = await db.insert(donations).values(donation).returning();
    return newDonation;
  }
}

export const storage = new DatabaseStorage();
