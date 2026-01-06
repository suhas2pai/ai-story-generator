# Deploying to Vercel - Complete Guide

## Quick Decision: Which Approach?

### Option 1: Frontend Only on Vercel (5 minutes) ✅ READY NOW
- Frontend: Vercel
- Backend: Render.com/Railway  
- **Status**: Already configured, deploy immediately
- **Best for**: Getting online fast with zero code changes

### Option 2: Full Stack on Vercel (10-15 hours) 
- Requires converting Express → Serverless Functions
- Requires SQLite → Vercel Postgres
- **Best for**: Long-term scalability, learning serverless

## ⚡ Option 1: Hybrid Deploy (RECOMMENDED)

Your app is ALREADY configured for this!

### Frontend to Vercel
```bash
cd ai-story-generator
vercel --prod
```

### Backend to Render.com
1. Go to https://render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repo
4. Configure:
   - Name: ai-story-backend
   - Root Directory: `backend`
   - Environment: Node
   - Build: Auto-detected (uses Dockerfile)
   - Add environment variables from backend/.env.example

5. Click "Create Web Service"

### Connect Them
Update frontend environment:
```bash
# In Vercel dashboard → Settings → Environment Variables
VITE_API_URL=https://your-backend.onrender.com
```

Redeploy frontend after adding the variable.

## 🚀 Option 2: Full Vercel (Advanced)

### What Needs to Change

1. **Database**: SQLite → Vercel Postgres
2. **Backend**: Express routes → Serverless functions  
3. **File structure**: Add `api/` directory

### Required Dependencies
```bash
npm install @vercel/postgres
```

### Database Setup
1. Vercel Dashboard → Storage → Create Database → Postgres
2. Automatic environment variables added

### Convert Routes to Functions

**Current**: `backend/routes/authRoutes.js` (Express)
```javascript
router.post('/auth/login', async (req, res) => {
  // login logic
});
```

**New**: `api/auth/login.js` (Serverless)
```javascript
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }
  // login logic
};
```

### File Structure
```
ai-story-generator/
├── api/
│   ├── auth/
│   │   ├── register.js
│   │   ├── login.js
│   │   └── me.js
│   ├── stories/
│   │   ├── generate.js
│   │   └── save.js
│   └── lib/
│       └── db.js
├── frontend/
└── vercel.json (already configured)
```

### Database Conversion (SQLite → PostgreSQL)

**SQLite**:
```javascript
const result = await db.run(
  'INSERT INTO users (email) VALUES (?)',
  [email]
);
const id = result.lastID;
```

**PostgreSQL**:
```javascript
const { sql } = require('@vercel/postgres');
const result = await sql`
  INSERT INTO users (email) VALUES (${email})
  RETURNING id
`;
const id = result.rows[0].id;
```

### Key Changes Needed

| Component | Change Required |
|-----------|----------------|
| Database | SQLite → Postgres (ALL queries) |
| Routes | Express router → Export function |
| Middleware | Wrap in function wrapper |
| Environment | File (.env) → Vercel dashboard |
| Testing | Local server → vercel dev |

### Estimated Time: 10-15 hours

## Environment Variables

### Vercel Dashboard
```
OPENAI_API_KEY=sk-...
JWT_SECRET=<64-byte-hex-string>
VITE_API_URL=/api  (for full-stack)
```

Postgres vars auto-added when you create the database.

## Testing Locally

### Option 1 (Hybrid)
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

### Option 2 (Full Vercel)
```bash
# Single terminal
vercel dev
```

## Deployment

### Option 1 (Hybrid)
```bash
# Frontend
vercel --prod

# Backend
# Push to GitHub, auto-deploys on Render
```

### Option 2 (Full Vercel)
```bash
vercel --prod
```

## Pros & Cons

### Option 1: Hybrid ✅

**Pros:**
- ✅ Zero code changes
- ✅ Deploy in 10 minutes
- ✅ Existing Docker setup works
- ✅ SQLite stays SQLite
- ✅ Express stays Express

**Cons:**
- ❌ Two platforms to manage
- ❌ CORS configuration needed
- ❌ Not as globally distributed

### Option 2: Full Vercel

**Pros:**
- ✅ Everything on one platform
- ✅ Auto-scaling
- ✅ Global edge network
- ✅ Managed database

**Cons:**
- ❌ 10-15 hours of refactoring
- ❌ Learning curve
- ❌ Cold starts (1-2 seconds)
- ❌ Complete rewrite needed

## My Recommendation

**Start with Option 1 (Hybrid)** because:

1. Your `vercel.json` is already configured
2. Your Dockerfile is already set up
3. Zero code changes needed
4. Can migrate to full Vercel later if needed

You can always convert to full serverless later once the app is live and you have time.

## Next Steps

1. Deploy frontend to Vercel: `vercel --prod`
2. Deploy backend to Render.com (10 minutes via dashboard)
3. Connect them with environment variables
4. Done! Your app is live.

## Getting Help

- Vercel Docs: https://vercel.com/docs
- Render Docs: https://render.com/docs
- This project's DEPLOYMENT.md for detailed instructions

---

**Current Status**: Your `vercel.json` is configured for Option 1 (frontend only).
