# Travel Booking Platform

Complete travel booking system with user management, payments, and notifications.

## Quick Start

1. Install dependencies:
   cd backend && npm install
   cd ../frontend && npm install

2. Setup .env files (see backend/.env.example)

3. Start MongoDB locally or use MongoDB Atlas

4. Run the project:
   # Terminal 1
   cd backend && npm run dev
   
   # Terminal 2
   cd frontend && npm run dev

5. Visit http://localhost:5173

## Features
- User & Organization registration
- Trip booking with Stripe
- Smart waiting list (top 5 notifications)
- Community wishlist voting
- Custom trip requests (1/month limit)
- 7-day cancellation policy
- Hebrew/English RTL support
- Admin dashboard

## Admin Setup
Register a user, then update in MongoDB:
db.users.updateOne({ email: "your@email.com" }, { $set: { role: "admin" } })