# SmilePet

SmilePet is a joyful, gamified web experience where users can share a smile, earn rewards, and care for a lovable digital pet. The project’s core mission is simple and heartfelt: spreading positivity through smiles and gamification.

At its heart, SmilePet turns everyday happiness into a loop of encouragement, self-expression, and playful progress. Every smile becomes a small act of light, and every smile is rewarded with coins that help users nurture their pet, unlock goodies, and build a warm routine around wellbeing.

## 🌟 The Vision

SmilePet exists to make positivity feel tangible.

Instead of treating happiness as something abstract, the app turns it into a living interaction:

- Smile into the camera and receive instant feedback
- Earn Smile Coins for meaningful progress
- Adopt and care for a pet that responds to your daily habits
- Unlock items, decorate your experience, and stay engaged through playful loops

The motto is clear: spreading positivity through smiles and gamification.

## ✨ What the Project Does

SmilePet blends three experiences into one cohesive app:

1. Smile analysis through the webcam
2. Pet care and emotional companionship
3. A reward-driven shop and progression system

When a user smiles, the app analyzes facial cues using computer vision and translates that moment into a score. That score can earn virtual rewards, which then feed into pet care, shop purchases, and personal progression.

## 🧠 Core Features

- Webcam-based smile detection and scoring
- Real-time facial landmark visualization
- Daily smile reward system with a capped earning limit
- Pet adoption with adorable cat, dog, panda, and dragon companions
- Pet interaction mechanics such as play, cleaning, and sleep
- Shop system with food, treats, toys, clothes, and accessories
- Inventory and item management
- Wallet and transaction history
- Activity logging and daily progression tracking
- Authentication and profile management

## 🛠️ Tech Stack

The app is built with a modern full-stack setup:

- Next.js for the application shell, API routes, and server-side rendering
- React for the interactive frontend experience
- TypeScript for safer app development and maintainable logic
- Tailwind CSS for a polished, modern UI
- Prisma ORM with SQLite for database modeling and persistence
- MediaPipe FaceLandmarker for real-time facial analysis
- JWT and bcrypt for secure authentication
- Lucide React for clean icons and visual clarity

### How the stack is used

- Next.js and React power the dashboard, camera experience, pet UI, shop, and inventory views.
- TypeScript keeps the API and UI logic consistent and easier to extend.
- Prisma and SQLite store users, pets, transactions, smile sessions, shop items, and activities.
- MediaPipe enables webcam-based smile detection and visual overlays in the camera view.
- JWT and bcrypt secure login, registration, and protected user actions.

## 🧩 Project Structure

A quick overview of the main areas:

- src/pages — app pages and API routes
- src/components — webcam capture and pet visualization components
- src/utils — authentication, database access, and smile analysis logic
- prisma — schema and seed data for the app’s persistence layer

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
npx prisma generate
npx prisma db push
node prisma/seed.js
npm run dev
```

Then open http://localhost:3000 in your browser.

## ▶️ Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## 💡 Why It Stands Out

SmilePet is more than a cute app. It combines wellbeing, engagement, and game design in a single experience:

- It makes positivity visible
- It encourages repeated interaction through light rewards
- It creates a relationship between the user and their digital companion
- It turns a simple smile into a meaningful, memorable moment

## ❤️ Summary

SmilePet is a heartfelt digital experience built around one simple belief: a smile can brighten the day, and when shared, it can become the start of something joyful. By blending emotion, interaction, and gamification, the app aims to make kindness, happiness, and progress feel wonderfully alive.
