# to be a verb - Vlog Website

## Overview
A contemplative vlog website featuring articles on relationship, life, and philosophy. The design emphasizes quiet, peaceful reading with a yellow/green color palette and Lora serif typography.

## Current State
- MVP implementation with full CRUD for articles
- Comment system with nested replies and likes
- Stripe-powered "Buy me a coffee" donation feature
- Three category organization: relationship, life, philosophy

## Project Architecture

### Frontend (client/src/)
- **App.tsx** - Main router with Header/Footer layout
- **pages/** - Home, ArticleDetail, Admin, DonationSuccess
- **components/** - Header, ArticleCard, CommentSection, DonationSection, Footer
- **lib/** - queryClient, visitorId (for anonymous likes)

### Backend (server/)
- **index.ts** - Express server with Stripe webhook handling
- **routes.ts** - API endpoints for articles, comments, likes, donations
- **storage.ts** - Database operations using Drizzle ORM
- **stripeClient.ts** - Stripe integration with Replit connector
- **webhookHandlers.ts** - Stripe webhook processing

### Database Schema (shared/schema.ts)
- **articles** - title, content, excerpt, category, readTime, likesCount
- **comments** - articleId, parentId (for replies), authorName, content, likesCount
- **articleLikes** / **commentLikes** - visitor-based like tracking
- **donations** - amount, message, donorName, stripeSessionId

## API Endpoints
- `GET /api/articles` - List articles (optional ?category filter)
- `GET /api/articles/:id` - Get single article
- `POST /api/articles` - Create article
- `PUT /api/articles/:id` - Update article
- `DELETE /api/articles/:id` - Delete article
- `GET /api/articles/:id/comments` - Get comments with nested replies
- `POST /api/comments` - Create comment or reply
- `POST /api/articles/:id/like` - Like article
- `POST /api/articles/:id/unlike` - Unlike article
- `POST /api/comments/:id/like` - Like comment
- `POST /api/donate` - Create Stripe checkout session for donation

## User Preferences
- Yellow/green peaceful color palette
- Lora font throughout
- Quiet, contemplative aesthetic
- No emojis in UI

## Recent Changes
- Initial MVP build (December 2025)
- Implemented full article CRUD
- Added comment system with replies
- Integrated Stripe for donations
- Created admin page for article management
