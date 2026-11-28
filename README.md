# Coy Discover 💘

A swipe-based campus discovery feature built for **Coy** ([getcoy.com](https://getcoy.com) / [app.getcoy.com](https://app.getcoy.com)).

Built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**, designed mobile-first with genuine tactile micro-interactions, responsive touch/drag physics, and strict compliance with Coy's foundational promise: **absolute double-blind privacy**.

---

## 📋 Table of Contents
1. [Part A: Coy App Exploration & Feature Proposals](#part-a-coy-app-exploration--feature-proposals)
2. [Part B: The Discover Tab Experience](#part-b-the-discover-tab-experience)
3. [Architecture & Design System](#architecture--design-system)
4. [Backend API Specifications](#backend-api-specifications)
5. [Getting Started (Run Locally)](#getting-started-run-locally)
6. [Pushing to Your Public GitHub Repo](#pushing-to-your-public-github-repo)

---

## Part A: Coy App Exploration & Feature Proposals

### Exploration Summary
Going through the Coy experience at [app.getcoy.com](https://app.getcoy.com):
- **Phone OTP Login:** Fast, frictionless phone authentication that anchors identity to an active phone number.
- **Adding a Crush:** Allows entering contacts (phone number or email) into 3 private slots. No notification reveals the identity of the nominator.
- **Email Verification:** Adds a layer of authenticity and campus/workplace verification.
- **Invite Link:** Generates a private viral loop through SMS/WhatsApp inviting contacts with a message: *"Someone you know secretly likes you on Coy."*
- **Extra Slots Screen:** Monetization and growth gating offering additional crush slots beyond the free 3.

---

### Two Core Feature Proposals for Coy

#### 1. "Anonymous Breadcrumbs" (Mutual Context Hints)
* **What it is:** When a user receives an anonymous crush alert stating *"Someone you know likes you"*, they are given 2-3 non-identifying categorical breadcrumbs (e.g., *"Same Graduating Batch"*, *"Shares 1 Mutual Club/Major"*, or *"Interacted on Campus"*). Users who nominate a crush can choose 1-2 pre-approved hint tags from a fixed dropdown.
* **Why this feature is required:**
  * **The Stale Reciprocation Problem:** In double-blind apps, the biggest friction is asymmetric awareness. When a recipient gets an alert saying *"Someone in your phonebook has a crush on you"*, they often feel overwhelmed or skeptical, having hundreds of contacts and only 3 nomination slots. They hesitate to guess, leading to deadlocks.
  * **Higher Reciprocation without Privacy Breach:** Contextual breadcrumbs provide directional intrigue that activates reciprocal nominations without de-anonymizing anyone, directly boosting the double-blind match conversion rate.

#### 2. "Crush Slot Recycling & Timed Seasons"
* **What it is:** A dynamic retention mechanic where unreciprocated crush slots enter an "Inactive / Dormant" phase after 21 days, allowing the user to quietly withdraw and reassign the slot to someone new—or purchase an instant cooldown bypass.
* **Why this feature is required:**
  * **The Permanent Deadlock Problem:** A static 3-slot cap without expiration leads to user churn. Once a user fills their 3 slots with crushes who never download the app or reciprocate, the app becomes a dead end. The user has zero remaining actions to take.
  * **Re-engagement Loops:** Slot recycling gives users an organic reason to return every few weeks, refresh their social circle, and invite new people, revitalizing network effects without requiring artificial paid unlocks.

---

## Part B: The Discover Tab Experience

### Key Highlights
- **Mobile-First Tab Navigation:**
  - **`Home` Tab:** Faithful placeholder representing Coy's existing secret crush interface (slots, encryption status, invite banner).
  - **`Discover` Tab:** High-fidelity swipe deck displaying student cards with college, city, interests, bio, and live counter.
  - **`Matches` Tab:** Dedicated view showing mutual matches with match celebration badges, details, and icebreaker chat drawer.
- **Silky Drag & Touch Physics:**
  - Full pointer-capture drag gestures on mobile and touch devices.
  - Realistic card rotation (`θ = Δx / 250 * 14°`) and dynamic opacity scaling for `LIKE` and `PASS` stamps.
  - Natural spring-back when released below the threshold (`90px`), and smooth fly-out transitions on swipe.
- **Working Desktop Controls & Keyboard Accessibility:**
  - Tactile action buttons: **Pass (X)**, **Like (Heart)**, and **Info (i)**.
  - Keyboard shortcuts: `←` (Pass), `→` (Like).
- **Zero AI Slop:** Handcrafted design system, clean typography, rich portrait imagery, subtle shadows, and zero clunky artifacts.
- **Strict Double-Blind Match Engine:**
  - A match triggers **only** when both users like each other.
  - Profile objects never leak `hasLikedUser` in the feed API.
  - Instant "It's a Match!" celebration modal upon mutual like.
  - Swipes and matches are persisted to disk (`data/db.json`).

---

## Architecture & Design System

```
coy-discover/
├── app/
│   ├── api/
│   │   ├── feed/route.ts      # GET /api/feed (safe un-swiped profiles)
│   │   ├── swipe/route.ts     # POST /api/swipe (records like/pass, detects match)
│   │   ├── matches/route.ts   # GET /api/matches (returns mutual matches)
│   │   └── reset/route.ts     # POST /api/reset (resets demo deck)
│   ├── feed/route.ts          # Direct GET /feed endpoint
│   ├── swipe/route.ts         # Direct POST /swipe endpoint
│   ├── matches/route.ts       # Direct GET /matches endpoint
│   ├── layout.tsx             # Root layout with responsive viewport config
│   ├── page.tsx               # Main SPA handling tab state & swipe deck
│   └── globals.css            # Custom CSS & animations
├── components/
│   ├── Navbar.tsx             # Coy header, pill tabs & reset button
│   ├── SwipeCard.tsx          # Card with drag gestures, stamps & bio
│   ├── SwipeButtons.tsx       # Pass / Info / Like buttons & keyboard hints
│   ├── MatchModal.tsx         # "It's a Match!" celebration overlay
│   ├── MatchesTab.tsx         # Mutual matches gallery & chat drawer
│   ├── HomeTab.tsx            # Coy secret crush placeholder interface
│   └── EmptyFeedState.tsx     # Clean empty state when deck is finished
├── data/
│   ├── profiles.json          # 32 seeded mock profiles with diverse colleges
│   └── db.json                # Persistent JSON store for swipes & matches
├── lib/
│   └── db.ts                  # Safe data-access layer & double-blind logic
└── scripts/
    └── verify-all.mjs         # Automated end-to-end test suite
```

---

## Backend API Specifications

### 1. `GET /feed` (or `GET /api/feed`)
Returns list of profiles the user has not swiped on yet.
```json
{
  "success": true,
  "count": 32,
  "profiles": [
    {
      "id": "coy-1",
      "name": "Ananya Sharma",
      "age": 21,
      "photo": "https://images.unsplash.com/...",
      "bio": "Architecture student obsessed with brutalist buildings...",
      "college": "CEPT University",
      "city": "Ahmedabad",
      "interests": ["Architecture", "Film Photography", "Matcha", "Indie Rock"]
    }
  ]
}
```
*Note: `hasLikedUser` is strictly omitted from the feed output.*

### 2. `POST /swipe` (or `POST /api/swipe`)
Records a swipe action (`like` or `pass`).
```json
// Request
{
  "profileId": "coy-3",
  "action": "like"
}

// Response (Mutual Match)
{
  "success": true,
  "profileId": "coy-3",
  "action": "like",
  "match": true,
  "profile": {
    "id": "coy-3",
    "name": "Tara Sen",
    "age": 20,
    "photo": "https://images.unsplash.com/...",
    "bio": "Psychology sophomore...",
    "college": "St. Xavier's College",
    "city": "Mumbai",
    "interests": ["Psychology", "Thrifting", "Sunset Walks", "Fleabag"]
  },
  "message": "It's a mutual match!"
}
```

### 3. `GET /matches` (or `GET /api/matches`)
Returns only profiles where both the user and the profile liked each other.
```json
{
  "success": true,
  "count": 1,
  "matches": [ ... ]
}
```

### 4. `POST /api/reset`
Resets swipes and matches for a fresh demo run.

---

## Getting Started (Run Locally)

### Prerequisites
- Node.js 18+ (tested on Node v22)
- npm or pnpm

### Installation
```bash
# Clone or navigate to the directory
cd coy-discover

# Install dependencies (if not already installed)
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (or use responsive device mode in Chrome DevTools to view as a mobile app).

### Running Automated Verification
```bash
node scripts/verify-all.mjs
```

---

## Pushing to Your Public GitHub Repo

To publish this standalone app to your own public GitHub repository:

```bash
# 1. Initialize git (if not already initialized)
git init

# 2. Add all files
git add .

# 3. Commit
git commit -m "feat: complete Coy Discover tab with double-blind swipe engine and API routes"

# 4. Create a new public repository on GitHub (e.g. named 'coy-discover')
# 5. Link and push to your remote:
git remote add origin https://github.com/<your-username>/coy-discover.git
git branch -M main
git push -u origin main
```
