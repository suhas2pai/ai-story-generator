# Quick Start Guide - Deploy AI Story Generator

## Option 1: Docker (Fastest - 5 minutes)

### Prerequisites
- Docker and Docker Compose installed
- OpenAI API key

### Steps
```bash
# 1. Configure environment
cp .env.docker.example .env.docker
nano .env.docker  # Add your OpenAI API key and JWT secret

# 2. Start everything
docker-compose --env-file .env.docker up -d

# 3. Access application
# Frontend: http://localhost
# Backend: http://localhost:5000

# 4. Create admin user
docker-compose exec backend sh
sqlite3 /app/data/database.db
UPDATE users SET is_admin = 1 WHERE email = 'your-email@example.com';
```

## Option 2: Render.com (Free Tier - 10 minutes)

### Backend Setup
1. Go to https://render.com
2. Create New Web Service
3. Connect your GitHub repository
4. Select `backend` directory
5. Build: `npm install`
6. Start: `npm start`
7. Add Environment Variables:
   - `OPENAI_API_KEY`: your key
   - `JWT_SECRET`: generate with node crypto
   - `NODE_ENV`: production
   - `FRONTEND_URL`: (add after frontend is deployed)
   - `DATABASE_PATH`: /opt/render/project/data/database.db
8. Add Disk: name=data, mount=/opt/render/project/data, size=1GB
9. Copy the deployed URL

### Frontend Setup
1. Create New Static Site
2. Select `frontend` directory
3. Build: `npm install && npm run build`
4. Publish: `dist`
5. Add Environment Variable:
   - `VITE_API_URL`: your backend URL from step 9
6. Copy the deployed URL

### Update Backend
7. Go back to backend service settings
8. Update `FRONTEND_URL` with frontend URL from step 6
9. Redeploy backend

## Option 3: Vercel (Frontend) + Render (Backend)

### Backend on Render
Follow "Backend Setup" from Option 2

### Frontend on Vercel
```bash
cd frontend
npm install -g vercel
vercel login
vercel --prod
# Add VITE_API_URL in Vercel dashboard
```

## Environment Variables Quick Reference

### Backend (.env)
```
OPENAI_API_KEY=sk-...
JWT_SECRET=<run: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
PORT=5000
NODE_ENV=production
FRONTEND_URL=<your-frontend-url>
DATABASE_PATH=./database.db
```

### Frontend (.env)
```
VITE_API_URL=<your-backend-url>
```

## After Deployment

1. Register a new account
2. Login to admin panel and promote your account to admin
3. Test story generation
4. Set up backups

## Common Issues

### "CORS Error"
- Check FRONTEND_URL in backend matches frontend domain
- Include protocol (https://)

### "OpenAI API Error"
- Verify API key is correct
- Check you have credits in OpenAI account

### "Database Error"
- Ensure database directory has write permissions
- Check persistent storage is configured (for cloud deployments)

## Need Help?

See DEPLOYMENT.md for detailed instructions.
