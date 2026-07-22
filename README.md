# 🐱 SmilePet 🐶

> **Spreading positivity, happiness, and mental well-being through real smiles and playful gamification.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://smile-pet.vercel.app/)
[![Next.js Version](https://img.shields.io/badge/Next.js-16.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL_&_Prisma-336791?style=for-the-badge&logo=postgresql)](https://www.prisma.io/)
[![Face Tracking](https://img.shields.io/badge/Face_Mesh-MediaPipe-00b0ff?style=for-the-badge&logo=google)](https://developers.google.com/mediapipe)

🔗 **Official Deployment:** [smile-pet.vercel.app](https://smile-pet.vercel.app/)

---

## 🌟 The Mission: Spreading Positivity Through Smiles

In a fast-paced digital world, it's easy to forget to smile. **SmilePet** bridges the gap between technology, mental well-being, and play. The app uses your webcam and real-time machine learning models to encourage you to practice small, positive habits. 

By smiling into the camera, you earn **Smile Coins**, which are used to adopt, feed, clean, and play with your digital pet companion. It turns facial expression practice into a satisfying, warm, and gamified daily routine.

---

## 📸 Core Feature: The Smile Lens

The centerpiece of SmilePet is the **Smile Lens** camera view, powered by Google's client-side **MediaPipe Face Mesh** engine running in WASM.

Unlike simple photo filters, SmilePet performs real-time geometric evaluation of **468 facial landmarks** to grade your smile across 5 metrics:

1. **Mouth Curvature (25% Weight):** Measures corner uplift relative to the center of your lips.
2. **Mouth Width (20% Weight):** Calculates the lateral stretch of your lips against your eye-distance baseline.
3. **Symmetry (20% Weight):** Compares left-to-right mouth corner distances from the nose tip.
4. **Cheek Movement (15% Weight):** Evaluates cheek elevations towards the lower eyelids.
5. **Eye Expression / Duchenne Squint (10% Weight):** Detects eye narrowing associated with genuine, heartfelt smiles.
6. **Alignment Confidence (10% Weight):** Standardizes pose alignment to ensure accurate, face-centered measurements.

### The Smile Economy
- Earn coins up to **5 times per calendar day** to prevent fatigue and foster healthy habits.
- Rewards scale with your smile quality:
  - **Slight grin:** 💰 2 to 5 Coins
  - **Medium smile:** 💰 10 to 15 Coins
  - **Huge, happy smile!:** 💰 20 Coins

---

## 🎮 Features & Gameplay

### 1. Adopt & Care for Your Companion
Adopt a pixel pet from four breeds: **Cat 🐱**, **Dog 🐶**, **Panda 🐼**, or **Dragon 🐲**. 
Your pet's well-being is defined by five stats that decay dynamically over time:
- **Happiness:** Boosted by playing or wearing accessories.
- **Hunger:** Reduced by feeding them snacks from the Shop.
- **Energy:** Restored by putting them to sleep.
- **Affection:** Increased by using items, playing, or bathing.
- **Cleanliness:** Keeps your pet clean! If cleanliness falls below 35, dirt splats will appear on their body.

### 2. Daily Limits & Real-Time Cap
To promote healthy routines, direct interactions are capped at **3 actions per calendar day** for:
- **Play (3/day):** Boosts Affection & Happiness (+5%), costs 15 Energy, and increases hunger.
- **Bath (3/day):** Boosts Cleanliness, Energy, Affection, and Happiness (+25%).
- **Sleep (3/day):** Restores Energy (+25%), increases hunger.

### 3. Smile Shop & Inventory
Spend your Smile Coins on items:
- **Snacks & Treats (Apple, Pizza, Candy):** Instantly fill your pet's stomach.
- **Toys (Yarn Ball, Laser Pointer):** Boost energy and happiness.
- **Wearables (Cool Sunglasses, Crown):** Equip your pet to raise affection. Wearables decay and vanish from inventory after 1 week.

### 4. Care Calendar & Activity Logs
- **Activity Log:** Keeps a detailed journal of all actions you take (feeding, playing, bathing).
- **Interactive Calendar:** Visualizes your care consistency day-by-day. Green days indicate care action completed, yellow days indicate missed care, and blue indicates today.

### 5. Account Settings
Access profile settings from the top navbar:
- Update username or profile password.
- View joining date.
- Choose a profile picture preset (emoji) or upload your own avatar (persisted as Base64 in PostgreSQL).

---

## 🛠️ The Tech Stack

### Frontend & Logic
- **Next.js 16 (Pages Router):** Hybrid client/server rendering, fast routing, and clean API endpoints.
- **React 19:** State management, custom hooks, and dynamic component rendering.
- **Tailwind CSS v4:** Sleek, custom dark-mode aesthetics using modern `@theme` properties, custom `xs` breakpoint, and mobile-first responsive grids.
- **Lucide React:** Beautiful, clean icon set.
- **MediaPipe Tasks Vision:** WASM-powered, client-side face landmarking that runs privately on your browser without uploading your camera feed to any server.

### Backend & Database
- **Prisma ORM:** Database abstractions, type safety, and clean migrations.
- **PostgreSQL (Supabase):** Highly scalable relational cloud database utilizing connection pooling for low latency and high concurrency.
- **JSON Web Tokens (JWT) & Bcryptjs:** Secure password hashing and token-based API authentication.

---

## 🚀 Quick Local Setup

Follow these steps to run SmilePet locally:

### 1. Prerequisites
Make sure you have [Node.js (v18+)](https://nodejs.org/) installed.

### 2. Clone the Repository & Install Dependencies
```bash
git clone https://github.com/Aabhash-19/SmilePet.git
cd SmilePet
npm install
```

### 3. Configure Local Environment
Create a file named `.env` in the project root:
```env
JWT_SECRET="generate-a-long-random-string-here"
NODE_ENV="development"
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@[REGION].pooler.supabase.com:6543/postgres"
```

### 4. Setup the Database
Generate your Prisma client and sync schema definitions to your database:
```bash
npx prisma db push
```

*Seed the shop with default items:*
```bash
node prisma/seed.js
```

### 5. Start the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Production Deployment

The project is pre-configured to deploy on **Vercel** with a **Supabase** backend:

1. **Deploy Database:** Create a project on Supabase and run `npx prisma db push` and `node prisma/seed.js` locally to initialize it.
2. **Deploy Frontend:** Connect your repository on Vercel, set `DATABASE_URL` (pooler string on port 6543), `JWT_SECRET`, and `NODE_ENV=production` as environment variables.
3. Click **Deploy**! Vercel handles the rest.

---

## 🤍 Credits & Motto
Developed with a mission to bring positive micro-habits to everyday screen time.
Remember to smile today! 😊
