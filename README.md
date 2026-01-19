# Shopify Post-Purchase App

A simple Shopify app that shows a custom message to customers after they complete a purchase.

## What This App Does

1. **Installs on a Shopify store** via OAuth
2. **Saves shop info** (domain, install date) to MongoDB
3. **Provides an admin UI** to edit the post-purchase message
4. **Shows a post-purchase extension** with a thank you message after checkout
5. **Cleans up data** when the app is uninstalled (webhook)

## Tech Stack

- **Backend**: Node.js + Express
- **Database**: MongoDB with Mongoose
- **Frontend**: React
- **Shopify**: OAuth, Webhooks, Post-Purchase UI Extension
- <img width="1744" height="952" alt="image" src="https://github.com/user-attachments/assets/c924c35e-a030-459f-a110-9036eb1a7368" />
<img width="1401" height="813" alt="image" src="https://github.com/user-attachments/assets/831fb60b-d93d-4234-bcc7-45c3994d7109" />






## How to Run Locally

### Prerequisites

1. Node.js (v18+)
2. MongoDB (local or MongoDB Atlas)
3. Shopify Partners account (free)
4. ngrok (for tunneling)

### Step 1: Clone & Install

```bash
cd shopify-post-purchase-app

# Install backend dependencies
npm install

# Install frontend dependencies  
cd client
npm install
cd ..
```

### Step 2: Set Up MongoDB

**Option A - Local MongoDB:**
```bash
mongod --dbpath /your/data/path
```

**Option B - MongoDB Atlas:**
1. Create free account at mongodb.com/atlas
2. Create cluster
3. Get connection string

### Step 3: Create Shopify App

1. Go to partners.shopify.com
2. Create new app → Choose "Custom app"
3. Note your **API Key** and **API Secret**
4. Create a development store for testing

### Step 4: Set Up ngrok

```bash
ngrok http 3000
```
Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

### Step 5: Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```
SHOPIFY_API_KEY=your_api_key
SHOPIFY_API_SECRET=your_api_secret
SHOPIFY_APP_URL=https://your-ngrok-url.ngrok.io
SHOPIFY_SCOPES=read_orders,write_orders
MONGODB_URI=mongodb://localhost:27017/shopify-post-purchase
PORT=3000
```

### Step 6: Configure Shopify App URLs

In Shopify Partners Dashboard:
- **App URL**: `https://your-ngrok-url.ngrok.io`
- **Redirect URL**: `https://your-ngrok-url.ngrok.io/api/auth/callback`

### Step 7: Run the App

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

### Step 8: Install on Development Store

Visit:
```
https://your-ngrok-url.ngrok.io/api/auth?shop=your-store.myshopify.com
```

## What's Hardcoded

The post-purchase extension currently has a **hardcoded message**:
- `"You'll receive a discount on your next purchase!"`

This is intentional as per the assignment requirement ("The message can be hardcoded initially").

## Blockers & Limitations

### Post-Purchase Extension Dynamic Message

**Issue**: The extension displays a hardcoded message instead of fetching from the database.

**Why**: Shopify post-purchase extensions run in a restricted sandbox environment where:
- External API calls are blocked for security
- No direct database access
- Limited to Shopify's provided APIs

**What I Tried**:
1. Direct fetch to backend API → Blocked by extension sandbox
2. Researched Shopify metafields → Would require additional Admin API setup
