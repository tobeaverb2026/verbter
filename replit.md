# to be a verb - Vlog Website

## Overview
A contemplative vlog website featuring articles on relationship, life, and philosophy. The design emphasizes quiet, peaceful reading with a yellow/green color palette and Lora serif typography.

## Current State
- MVP implementation with full CRUD for articles
- Comment system with nested replies and likes
- Stripe-powered "Buy me a coffee" donation feature
- Three category organization: relationship, life, philosophy
- Admin authentication with Replit Auth
- Article drafts and scheduling system
- Search functionality for articles
- About page with author profile
- Social sharing buttons (Twitter/X, Facebook, LinkedIn, copy link)

## Project Architecture

### Frontend (client/src/)
- **App.tsx** - Main router with Header/Footer layout
- **pages/** - Home, ArticleDetail, Admin, About, DonationSuccess
- **components/** - Header (with search), ArticleCard, CommentSection, DonationSection, ShareButtons, Footer
- **hooks/** - useAuth (Replit Auth integration)
- **lib/** - queryClient, visitorId, authUtils

### Backend (server/)
- **index.ts** - Express server with Stripe webhook handling
- **routes.ts** - API endpoints for articles, comments, likes, donations, auth
- **storage.ts** - Database operations using Drizzle ORM
- **stripeClient.ts** - Stripe integration with Replit connector
- **replitAuth.ts** - Replit Auth OpenID Connect integration
- **webhookHandlers.ts** - Stripe webhook processing

### Database Schema (shared/schema.ts)
- **sessions** - Replit Auth session storage
- **users** - Authenticated user profiles
- **articles** - title, content, excerpt, category, status (draft/scheduled/published), scheduledPublishAt, readTime, likesCount
- **comments** - articleId, parentId (for replies), authorName, content, likesCount
- **articleLikes** / **commentLikes** - visitor-based like tracking
- **donations** - amount, message, donorName, stripeSessionId

## API Endpoints
### Public
- `GET /api/articles` - List published articles (optional ?category filter)
- `GET /api/articles/search?q=` - Search articles by keyword
- `GET /api/articles/:id` - Get single article
- `GET /api/articles/:id/comments` - Get comments with nested replies
- `POST /api/comments` - Create comment or reply
- `POST /api/articles/:id/like` - Like article
- `POST /api/articles/:id/unlike` - Unlike article
- `POST /api/comments/:id/like` - Like comment
- `POST /api/donate` - Create Stripe checkout session for donation

### Protected (requires authentication)
- `GET /api/auth/user` - Get current user (returns null for guests, no 401)
- `GET /api/admin/articles` - List all articles (drafts, scheduled, published)
- `POST /api/articles` - Create article
- `PUT /api/articles/:id` - Update article
- `DELETE /api/articles/:id` - Delete article

### Auth Routes
- `GET /api/login` - Initiate Replit Auth login
- `GET /api/callback` - OAuth callback
- `GET /api/logout` - Log out user

## User Preferences
- Yellow/green peaceful color palette
- Lora font throughout
- Quiet, contemplative aesthetic
- No emojis in UI

## Technical Details
- **Scheduled Publishing**: Server runs `publishScheduledArticles()` every minute and on startup to automatically publish scheduled articles
- **Clipboard Copy**: ShareButtons uses modern Clipboard API with fallback to execCommand for older browsers
- **Authentication**: /api/auth/user returns null for guests instead of 401 to avoid error toasts

## Recent Changes
- Initial MVP build (December 2025)
- Implemented full article CRUD
- Added comment system with replies
- Integrated Stripe for donations
- Created admin page for article management
- Added Replit Auth for admin authentication (December 2025)
- Implemented article drafts and scheduling system
- Added search functionality in header
- Created About page with author profile
- Added social sharing buttons to article detail page
- Fixed auth endpoint to return null for guests (December 2025)
- Added scheduled article publisher running every minute
- Improved copy-to-clipboard with robust fallback mechanism
