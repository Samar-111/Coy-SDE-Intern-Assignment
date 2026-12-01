# Coy Discover

A standalone mobile-first web app implementing Coy's secret crush slots and a swipe-based **Discover** tab with double-blind matching.

**Live Link:** https://coy-sde-intern-assignment-ccbx.onrender.com/  
**Stack:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, JSON file persistence (`data/db.json`).

---

## Part A: Two Core Feature Suggestions for Coy

### 1. Anonymous Breadcrumbs (Mutual Context Hints)
When someone receives an anonymous alert (*"Someone you know added you on Coy"*), they are shown 1–2 non-identifying context tags chosen by the sender from a fixed list (e.g., *Same batch*, *Same club/major*, *Met on campus*).

**Why it is required:**
With only 3 free slots and hundreds of phone contacts, recipients often hesitate to guess who added them, leading to unreciprocated deadlocks. Non-identifying context narrows down the mental pool enough to prompt action without breaking anonymity.

### 2. Crush Slot Recycling & Cooldowns
Unreciprocated crush slots become eligible for quiet withdrawal and reassignment after a 21-day window (with an optional paid/referral cooldown skip).

**Why it is required:**
A permanent 3-slot cap creates a dead end once a user fills all slots with people who never join or don't reciprocate. Recycling slots gives users a natural reason to return, update their list, and bring new contacts into the app.

---

## Part B: App Features & APIs

- **Home:** Add up to 3 secret crushes (phone or email), copy invite links, remove crushes, and view the extra-slots screen.
- **Discover:** Single-card swipe stack seeded with 32 profiles (16 pre-liked for match demos). Supports touch/mouse drag, Pass/Like/Undo buttons, photo tapping, full profile drawer, empty state, and persistent state across reloads.
- **Matches:** Mutual-only matching ("It's a match!" modal + Matches view with profile drawer). `hasLikedUser` is never exposed by the feed API.

### Endpoints
- `GET /feed` (`/api/feed`) — returns profiles the user has not swiped on yet
- `POST /swipe` (`/api/swipe`) — records `{ profileId, action: "like" | "pass" }` and returns `{ match, profile }`
- `GET /matches` (`/api/matches`) — returns mutual matches
- `POST /api/undo` — rewinds the last swipe
- `POST /api/crush` / `DELETE /api/crush?id=...` — manages secret crush slots
- `POST /api/reset` — resets swipes, matches, and crushes

---

## Run Locally

```bash
git clone https://github.com/Samar-111/Coy-SDE-Intern-Assignment.git
cd Coy-SDE-Intern-Assignment
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.
