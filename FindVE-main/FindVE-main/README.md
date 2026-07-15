# FindVE

FindVE is a modern, full-stack two-sided marketplace connecting Video Editors with Clients. It features End-to-End Encryption (E2EE) for messaging, robust authentication, UPI payment verification, and a highly customizable UI with a powerful Theming Engine.

## Tech Stack
- **Frontend**: React + Vite + TailwindCSS + Zustand + Web Crypto API
- **Backend**: Node.js + Express + Helmet + Supabase (PostgreSQL) + JWT Auth
- **Security**: RSA-OAEP + AES-GCM envelope encryption (E2EE), bcrypt, Rate Limiting

## Features
- **Dual-role Architecture**: Users can switch between Editor and Client modes on the fly.
- **End-to-End Encryption (E2EE)**: Messages are encrypted client-side using Web Crypto API. Only the recipient can read them.
- **Theming Engine**: Fully customizable UI (Colors, Scaling, Border Radius, Dark/Light modes).
- **Payment Verification**: Manual UPI verification system with Admin backend.
- **Advanced Auth**: OTPs via Email and SMS (Twilio ready), JWT with automatic fallback and refresh.

## Setup Instructions

### 1. Prerequisites
- Node.js (v16+)
- A Supabase Project (PostgreSQL database)
- (Optional) Twilio API Keys for real SMS OTP delivery

### 2. Database Setup (Supabase)
Create the following tables in your Supabase project:
- `users`: id, email, password_hash, role, is_premium, mobile_number, jobs_posted_count
- `profiles`: id, user_id, name, bio, skills, hourly_rate, portfolio_links
- `jobs`: id, client_id, title, description, video_type, budget_min, budget_max, deadline, required_software, is_open_task, payment_status, transaction_id, status
- `otp_tokens`: id, user_id, code, expires_at, attempts
- `payments`: id, user_id, plan_name, amount, utr_number, status
- `keys`: user_id, public_key, encrypted_private_key, e2ee_salt, e2ee_iv
- `messages`: id, sender_id, receiver_id, job_id, encrypted_content, created_at

### 3. Backend Setup
1. `cd cutboard-backend`
2. `npm install`
3. Copy `.env.example` to `.env` and fill in your keys.
4. `npm run dev` (Runs on port 5000)

### 4. Frontend Setup
1. `cd cutboard-frontend`
2. `npm install`
3. `npm run dev` (Runs on port 5173)

## Environment Variables

Check the `.env.example` at the root for a list of required variables.
