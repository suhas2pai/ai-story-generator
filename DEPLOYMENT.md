# AI Story Generator - Deployment Guide

This guide provides instructions for deploying the AI Story Generator to various platforms.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Deployment Options](#deployment-options)
- [Post-Deployment Steps](#post-deployment-steps)
- [Troubleshooting](#troubleshooting)

## Prerequisites

- Node.js 18+ and npm 9+
- OpenAI API key
- Git repository access

## Environment Variables

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
JWT_SECRET=your_secure_random_64_byte_hex_string
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
DATABASE_PATH=./database.db
```

Generate JWT Secret:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Frontend Environment Variables

Create a `.env` file in the `frontend/` directory:

```env
VITE_API_URL=https://your-backend-domain.com
```

## Deployment Options

### 1. Vercel (Frontend) + Render (Backend) - Recommended ✅

**Best for**: Fast deployment with zero code changes

**Frontend to Vercel:**
```bash
cd ai-story-generator
vercel --prod
```

**Backend to Render.com:** See section below

**Status**: Already configured! `vercel.json` is ready.

**Detailed Guide**: See [VERCEL-DEPLOYMENT.md](VERCEL-DEPLOYMENT.md)

### 2. Docker Deployment (Local/VPS)

#### Setup:
```bash
cp .env.docker.example .env.docker
# Edit .env.docker with your values
docker-compose --env-file .env.docker up -d
```

#### Access:
- Frontend: http://localhost
- Backend: http://localhost:5000

### 3. Render.com Deployment

#### Backend:
1. Create new Web Service
2. Build: `npm install`
3. Start: `npm start`
4. Add environment variables
5. Add persistent disk at `/opt/render/project/data`

#### Frontend:
1. Create Static Site
2. Build: `npm install && npm run build`
3. Publish: `dist`

### 3. VPS Deployment

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs nginx

# Install PM2
sudo npm install -g pm2

# Deploy backend
cd backend
npm install
pm2 start server.js --name ai-story-backend

# Build frontend
cd ../frontend
npm install
npm run build

# Configure nginx to serve frontend and proxy backend
```

## Post-Deployment

### Create Admin User
```bash
sqlite3 database.db
UPDATE users SET is_admin = 1 WHERE email = 'your-email@example.com';
```

### Setup Backups
```bash
# Daily backup script
0 2 * * * cp database.db backups/database_$(date +\%Y\%m\%d).db
```

## Security Checklist

- [ ] Change JWT_SECRET
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall
- [ ] Regular backups
- [ ] Monitor logs

## Troubleshooting

### CORS Errors
Check FRONTEND_URL matches your frontend domain

### Database Issues
```bash
ls -la database.db  # Check permissions
```

### API Errors
Verify OpenAI API key and rate limits

For more details, see full documentation in the repository.
