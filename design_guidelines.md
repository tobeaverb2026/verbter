# Design Guidelines for "to be a verb" Vlog

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Medium's contemplative reading experience and Substack's distraction-free layout, combined with the peaceful aesthetic of Headspace and Calm apps. The design prioritizes readability, quietude, and mindful engagement.

**Core Principle**: Create a sanctuary for thought - every element should invite contemplation rather than demand attention.

## Typography
**Primary Font**: Lora (Google Fonts) - serif font for all text
- Headings: Lora 700 (Bold)
  - H1: 3rem (48px) desktop, 2rem (32px) mobile
  - H2: 2rem (32px) desktop, 1.5rem (24px) mobile
  - H3: 1.5rem (24px)
- Body: Lora 400 (Regular)
  - Article text: 1.125rem (18px) with 1.8 line-height
  - UI text: 1rem (16px) with 1.6 line-height
  - Small text: 0.875rem (14px)
- Quote blocks: Lora 400 Italic, 1.25rem

## Color Palette (Yellow/Green Theme)
**Primary Colors**:
- Soft Sage: #A8B89F (primary green)
- Warm Cream: #F5F1E3 (light background)
- Gentle Olive: #8A9A5B (accent green)
- Soft Gold: #E8C468 (yellow accent)

**Neutrals**:
- Deep Charcoal: #2C3333 (text)
- Warm Gray: #6B7280 (secondary text)
- Light Sage: #E8EFDE (borders, subtle backgrounds)

**Interactive States**:
- Hover: Subtle opacity reduction to 0.85
- Active: Slight scale (0.98)
- Focus: Soft sage outline

## Layout System
**Spacing Units**: Use Tailwind spacing - primarily 4, 6, 8, 12, 16, 20, 24 units
- Section padding: py-20 desktop, py-12 mobile
- Component gaps: gap-8 to gap-12
- Card padding: p-8 desktop, p-6 mobile
- Tight spacing: space-y-4 for related elements

**Container Widths**:
- Article content: max-w-3xl (optimal reading width ~65-75 characters)
- Standard sections: max-w-6xl
- Full-width header/footer: w-full with inner max-w-7xl

## Component Library

### Navigation
**Header**: Minimal, fixed top navigation with gentle shadow
- Logo "to be a verb" (Lora 700, left)
- Category pills (Relationship, Life, Philosophy) - rounded-full with soft sage background
- Subtle divider line in light sage
- Spacing: px-6 py-4, centered content

### Article Cards (Homepage/Listing)
- Vertical cards with generous whitespace
- Category badge (small pill, top)
- Title (H3, Lora 700)
- Excerpt (2-3 lines, warm gray)
- Read time + Date (small, warm gray)
- Like count (heart icon + number)
- Soft border, rounded-lg
- Hover: Gentle lift with subtle shadow

### Article Detail Page
**Hero Section**:
- Title (H1, deep charcoal)
- Category + Date + Read time (warm gray, small)
- Author info if applicable
- Breathing room: py-16

**Content Area**:
- max-w-3xl centered
- Generous line-height (1.8)
- Drop cap for first paragraph (optional enhancement)
- Pull quotes: Italic, larger size, soft gold left border
- Images: Rounded-lg, subtle shadow, my-12 spacing

### Comment Section
**Thread Structure**:
- Top-level comments: pl-0
- Replies: pl-12 (indented), connected by subtle vertical line
- Each comment card: rounded-lg, p-6, light sage background

**Comment Card**:
- Avatar placeholder (circle)
- Name + timestamp
- Comment text (Lora 400)
- Like button (heart outline) + Reply button
- Nested replies below with reduced padding

### Buy Me a Coffee Donation
**Placement**: After article content, before comments
**Design**:
- Centered card, max-w-md
- Soft gold background tint
- Coffee cup icon (top)
- Gentle message: "Enjoy this article? Support the journey"
- Preset amounts: $3, $5, $10 as pill buttons
- Custom amount input
- Stripe integration button (soft sage)
- Rounded-xl, p-8

### Forms (Article Creation)
- Clean, distraction-free editor
- Category selector (radio pills)
- Title input (large, Lora)
- Rich text editor for content
- Publish button (soft sage, rounded-lg)
- Form spacing: space-y-6

### Buttons
**Primary**: Soft sage background, white text, rounded-lg, px-6 py-3
**Secondary**: Light sage background, deep charcoal text
**Text buttons**: No background, soft sage text, underline on hover
**Icon buttons**: Circular, light sage background on hover

### Interactive Elements
- Like heart: Outline when not liked, filled soft gold when liked
- Reply icon: Speech bubble outline
- Share icon: Share arrow
- All icons: Heroicons (outline style)

## Images
**Hero Images**: None - this blog emphasizes text and quietude
**In-Article Images**: User-uploaded images within articles, displayed full-width within content container (max-w-3xl), rounded-lg, subtle shadow
**Placeholders**: Soft sage gradient backgrounds for empty states

## Animations
**Minimal approach**:
- Fade-in on scroll for article cards (subtle, 300ms)
- Smooth transitions for like/unlike (200ms)
- Gentle hover lifts on cards (150ms)
- Page transitions: Soft fade (200ms)
- No parallax, no complex scroll effects

## Responsive Behavior
**Mobile (< 768px)**:
- Single column layouts
- Reduced font sizes
- Stacked navigation (hamburger if needed)
- Comment indentation reduced to pl-6

**Desktop (≥ 768px)**:
- Two-column grid for article listings
- Full navigation visible
- Optimal reading width maintained

## Accessibility
- High contrast ratio (4.5:1 minimum)
- Focus visible states (soft sage outline)
- Semantic HTML structure
- ARIA labels for interactive elements
- Keyboard navigation support

This design creates a peaceful digital space where readers can engage deeply with philosophical content about relationships, life, and philosophy - a true sanctuary for contemplation.