# OOTD Genie 🧞‍♀️

**OOTD Genie** is an AI-powered Digital Closet and Styling Assistant. It digitizes your wardrobe using Google's Gemini Vision, tracks local weather, and algorithmically recommends the perfect outfit for any occasion using a hybrid heuristic-AI styling engine.

---

## 🌟 Key Features

### 1. AI Wardrobe Ingestion
Upload photos of your clothing and let **Gemini 2.5 Flash** automatically analyze and categorize them (Category, Color, Fit, Formality, Pattern, etc.).

### 2. Weather-Aware Styling Engine
Before generating an outfit, the backend silently pulls your local coordinates (or your manual override) to fetch live climate data via **Open-Meteo**. 
A custom deterministic algorithm filters and scores combinations of your clothes so you aren't recommended a winter coat on a hot beach day.

### 3. The Gemini Stylist
The heuristic engine prunes your wardrobe down to the Top 10 mathematically best outfits. Then, **Gemini AI** acts as the final subjective stylist, selecting the absolute best look and providing a personalized styling rationale (e.g., *"The navy jeans perfectly ground the vibrant red hoodie for a casual evening out."*).

### 4. Lightning Fast "Optimistic" UI
The frontend features a gorgeous, responsive Next.js App Router UI. The "Saved Gallery" implements strict **Optimistic UI Mutations**—favoriting or deleting an outfit instantly updates the screen without waiting for the database, providing a premium, native-app feel.

---

## 🏗️ Architecture & Tech Stack

This project is a decoupled monorepo containing a frontend client and a backend API server.

### Frontend (`/client`)
- **Framework**: Next.js 15 (React App Router)
- **Styling**: Tailwind CSS & Lucide React Icons
- **Data Fetching**: Axios (with automated JWT interceptors)
- **Auth**: Supabase Auth

### Backend (`/server`)
- **Framework**: Node.js & Express.js
- **Database**: Supabase PostgreSQL (Secured via Row Level Security)
- **Storage**: Supabase Storage (Private Buckets with Signed URLs)
- **Validation**: Zod (Strict schema enforcement)
- **AI Integration**: `@google/genai` (Gemini 2.5 Flash)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- A Supabase Project (URL, Anon Key, Service Role Key, and Database Password)
- A Google Gemini API Key

### 1. Database Setup
1. Create a Supabase project.
2. Execute the schema from `server/db/schema.sql` in your Supabase SQL Editor.
3. Execute the Phase 4 migration from `server/db/migrations/phase4_update.sql`.
4. Create a private storage bucket named `private-wardrobe`.

### 2. Backend Setup
```bash
cd server
npm install
# Copy .env.example to .env and fill in the keys
npm run dev
```
*The API will run on `http://localhost:5000`*

### 3. Frontend Setup
```bash
cd client
npm install
# Copy .env.local.example to .env.local and fill in the keys
npm run dev
```
*The app will run on `http://localhost:3000`*

---

## 🔒 Security Notes
- All database tables enforce strict **Row Level Security (RLS)**. Even if the backend fails, PostgreSQL guarantees users can only access their own clothes and outfits.
- Images are stored privately. The backend generates **temporary 1-hour Signed URLs** when returning outfits to the client.
