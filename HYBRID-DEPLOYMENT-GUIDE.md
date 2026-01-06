# Hybrid Deployment Guide: Vercel (Frontend) + Render (Backend)

This guide walks you through deploying your AI Story Generator with the frontend on Vercel and backend on Render.com - the recommended approach for fast, reliable deployment.

## Why This Approach?

- **Frontend on Vercel**: Global CDN, instant deploys, automatic HTTPS, zero configuration
- **Backend on Render**: Free tier with persistent disk for SQLite, auto-deploys from GitHub
- **Zero Code Changes**: Your existing Express + React app works as-is
- **Total Time**: ~10-15 minutes

---

## Prerequisites

Before starting, ensure you have:

- [ ] GitHub account with your repository pushed
- [ ] Vercel account (free) - sign up at [vercel.com](https://vercel.com)
- [ ] Render account (free) - sign up at [render.com](https://render.com)
- [ ] OpenAI API key - get from [platform.openai.com](https://platform.openai.com)

---

## Part 1: Deploy Backend to Render (5-10 minutes)

### Step 1: Create Web Service on Render

1. Go to [dashboard.render.com](https://dashboard.render.com)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Select your `ai-story-generator` repository

### Step 2: Configure Build Settings

Fill in the following settings:

| Setting | Value |
|---------|-------|
| **Name** | `ai-story-backend` (or your preferred name) |
| **Region** | Choose closest to your users |
| **Branch** | `main` |
| **Root Directory** | Leave empty |
| **Runtime** | `Node` |
| **Build Command** | `cd backend && npm install` |
| **Start Command** | `cd backend && npm start` |
| **Plan** | `Free` |

### Step 3: Add Environment Variables

Click **"Advanced"** and add these environment variables:

| Key | Value | Notes |
|-----|-------|-------|
| `NODE_ENV` | `production` | Required |
| `PORT` | `5000` | Required |
| `OPENAI_API_KEY` | `sk-...` | Your OpenAI API key |
| `JWT_SECRET` | (generate) | See below for generation |
| `FRONTEND_URL` | (add later) | Will be your Vercel URL |
| `DATABASE_PATH` | `/opt/render/project/data/database.db` | Required for disk |

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
Copy the output and paste as `JWT_SECRET` value.

### Step 4: Add Persistent Disk

1. Scroll to **"Disks"** section
2. Click **"Add Disk"**
3. Configure:
   - **Name**: `database-disk`
   - **Mount Path**: `/opt/render/project/data`
   - **Size**: `1 GB` (free tier)

### Step 5: Deploy Backend

1. Click **"Create Web Service"**
2. Wait for build to complete (~2-3 minutes)
3. Once deployed, copy your backend URL (e.g., `https://ai-story-backend.onrender.com`)

**Important:** Keep this URL - you'll need it for the frontend!

---

## Part 2: Deploy Frontend to Vercel (5 minutes)

### Step 1: Prepare Frontend Environment

Before deploying to Vercel, you need to set the backend URL.

1. Go to your Vercel dashboard
2. We'll add this as an environment variable during deployment

### Step 2: Deploy to Vercel

**Option A: Using Vercel CLI (Recommended)**

```bash
# Install Vercel CLI globally
npm install -g vercel

# Navigate to your project root
cd ai-story-generator

# Deploy to production
vercel --prod
```

During the setup, answer:
- **Set up and deploy?** `Y`
- **Which scope?** (select your account)
- **Link to existing project?** `N`
- **Project name?** `ai-story-generator` (or your preference)
- **Directory?** `./` (leave as default)
- **Override settings?** `N`

**Option B: Using Vercel Dashboard**

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. Configure project:
   - **Framework Preset**: `Other`
   - **Root Directory**: `./` (default)
   - **Build Command**: Auto-detected from `vercel.json`
   - **Output Directory**: Auto-detected from `vercel.json`

### Step 3: Add Environment Variables on Vercel

1. In your Vercel project dashboard, go to **"Settings"** → **"Environment Variables"**
2. Add the following:

| Key | Value | Environments |
|-----|-------|--------------|
| `VITE_API_URL` | `https://your-render-backend-url.onrender.com` | Production |

3. Replace with your actual Render backend URL from Part 1
4. Click **"Save"**

### Step 4: Redeploy Frontend

After adding environment variables:

**Via CLI:**
```bash
vercel --prod
```

**Via Dashboard:**
1. Go to **"Deployments"** tab
2. Click **"..."** on latest deployment
3. Click **"Redeploy"**

### Step 5: Get Your Frontend URL

Once deployed, Vercel provides your frontend URL:
- Format: `https://your-project-name.vercel.app`
- Also visible in the deployment confirmation

**Copy this URL** - you need to update the backend!

---

## Part 3: Connect Frontend and Backend

### Update Backend FRONTEND_URL

1. Go back to [Render dashboard](https://dashboard.render.com)
2. Select your `ai-story-backend` service
3. Go to **"Environment"** tab
4. Find `FRONTEND_URL` variable
5. Set value to your Vercel URL: `https://your-project-name.vercel.app`
6. Click **"Save Changes"**
7. Render will automatically redeploy (takes ~1-2 minutes)

---

## Part 4: Verify Deployment

### Test Backend

```bash
# Test backend health endpoint
curl https://your-render-backend-url.onrender.com/api/health

# Expected response: {"status":"ok"}
```

### Test Frontend

1. Open your Vercel URL in browser: `https://your-project-name.vercel.app`
2. You should see the AI Story Generator interface
3. Try creating an account
4. Try generating a story

### Common Issues

**Issue: CORS errors in browser console**
- **Fix**: Verify `FRONTEND_URL` in Render matches your Vercel URL exactly (no trailing slash)

**Issue: "Cannot connect to server"**
- **Fix**: Check `VITE_API_URL` in Vercel matches your Render backend URL

**Issue: Stories not saving**
- **Fix**: Verify persistent disk is mounted at `/opt/render/project/data` in Render

---

## Part 5: Post-Deployment Setup

### Create Admin User

1. Register a normal account through the UI
2. SSH into Render or use SQLite viewer to access database:
   ```bash
   # If you have shell access to Render
   sqlite3 /opt/render/project/data/database.db
   UPDATE users SET is_admin = 1 WHERE email = 'your-email@example.com';
   .exit
   ```

### Setup Custom Domain (Optional)

**For Vercel (Frontend):**
1. Go to project **"Settings"** → **"Domains"**
2. Add your custom domain
3. Follow DNS configuration instructions

**For Render (Backend):**
1. Go to service **"Settings"** → **"Custom Domain"**
2. Add your backend domain (e.g., `api.yourdomain.com`)
3. Update `VITE_API_URL` on Vercel
4. Update `FRONTEND_URL` on Render

---

## Deployment URLs Summary

After completing this guide, you'll have:

| Component | URL | Platform |
|-----------|-----|----------|
| **Frontend** | `https://your-project.vercel.app` | Vercel |
| **Backend API** | `https://ai-story-backend.onrender.com` | Render |

---

## Maintenance

### Updating Your Application

**Backend Updates:**
1. Push changes to GitHub
2. Render auto-deploys from `main` branch
3. Monitor deployment in Render dashboard

**Frontend Updates:**
1. Push changes to GitHub
2. Vercel auto-deploys from `main` branch
3. Preview deployments available for PRs

### Monitoring

**Render:**
- View logs: Dashboard → Your Service → **"Logs"** tab
- Monitor usage: **"Metrics"** tab

**Vercel:**
- View deployments: Project → **"Deployments"** tab
- Analytics: **"Analytics"** tab (may require upgrade)

### Backups

**Database Backup:**

Render free tier doesn't include automatic backups. Setup manual backups:

1. Download database periodically:
   - Use Render Shell or connect via SSH
   - Copy `/opt/render/project/data/database.db` to local machine

2. Consider upgrading to paid tier for automatic backups

---

## Costs

| Service | Plan | Cost | What You Get |
|---------|------|------|--------------|
| **Vercel** | Free (Hobby) | $0/month | 100GB bandwidth, automatic deployments |
| **Render** | Free | $0/month | 750 hours/month, 1GB disk, sleeps after inactivity |

**Note:** Render free tier services sleep after 15 minutes of inactivity. First request after sleep takes ~30-60 seconds to wake up.

**To avoid sleep:** Upgrade to Render Starter ($7/month) for always-on service.

---

## Troubleshooting

### Render Service Won't Start

Check logs in Render dashboard:
```
Dashboard → Your Service → Logs tab
```

Common issues:
- Missing environment variables
- Build command path incorrect
- Port binding issues (must use PORT env var)

### Vercel Build Fails

Check deployment logs in Vercel dashboard.

Common issues:
- `npm install` fails: Check `package.json` dependencies
- Build command fails: Verify `vercel.json` configuration
- Environment variables missing

### Database Not Persisting

Verify disk configuration:
1. Render Dashboard → Your Service → **"Disks"** tab
2. Ensure disk is mounted at `/opt/render/project/data`
3. Verify `DATABASE_PATH` env var points to disk mount path

---

## Security Checklist

Before going live:

- [ ] `JWT_SECRET` is a strong random string (64 bytes)
- [ ] `OPENAI_API_KEY` is kept secret (not in git)
- [ ] HTTPS is enabled (automatic on Vercel and Render)
- [ ] CORS is configured correctly (FRONTEND_URL matches)
- [ ] Rate limiting is enabled (already in `backend/server.js`)
- [ ] Regular database backups scheduled

---

## Next Steps

Now that your app is deployed:

1. **Test thoroughly**: Create accounts, generate stories, test all features
2. **Set up monitoring**: Consider adding error tracking (Sentry, LogRocket)
3. **Optimize performance**: Monitor API response times and optimize as needed
4. **Plan scaling**: When you outgrow free tiers, upgrade Render to Starter plan

---

## Need Help?

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Render Docs**: [render.com/docs](https://render.com/docs)
- **Project Issues**: Check [DEPLOYMENT.md](DEPLOYMENT.md) for additional troubleshooting

Congratulations! Your AI Story Generator is now live! 🎉
