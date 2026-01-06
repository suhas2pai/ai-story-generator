#!/bin/bash

echo "🚀 AI Story Generator - Production Setup Script"
echo "================================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'.' -f1 | sed 's/v//')
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Generate JWT Secret
echo "🔐 Generating JWT Secret..."
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
echo "✅ JWT Secret generated"
echo ""

# Setup Backend
echo "📦 Setting up Backend..."
if [ ! -f "backend/.env" ]; then
    cp backend/.env.example backend/.env
    # Replace JWT_SECRET in .env
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/your_secure_jwt_secret_here/$JWT_SECRET/" backend/.env
    else
        sed -i "s/your_secure_jwt_secret_here/$JWT_SECRET/" backend/.env
    fi
    echo "✅ Backend .env created (please add your OPENAI_API_KEY)"
else
    echo "⚠️  Backend .env already exists, skipping..."
fi

cd backend
if [ ! -d "node_modules" ]; then
    echo "📥 Installing backend dependencies..."
    npm install
    echo "✅ Backend dependencies installed"
else
    echo "✅ Backend dependencies already installed"
fi
cd ..
echo ""

# Setup Frontend
echo "📦 Setting up Frontend..."
if [ ! -f "frontend/.env" ]; then
    cp frontend/.env.example frontend/.env
    echo "✅ Frontend .env created (please update VITE_API_URL)"
else
    echo "⚠️  Frontend .env already exists, skipping..."
fi

cd frontend
if [ ! -d "node_modules" ]; then
    echo "📥 Installing frontend dependencies..."
    npm install
    echo "✅ Frontend dependencies installed"
else
    echo "✅ Frontend dependencies already installed"
fi
cd ..
echo ""

# Setup Docker environment
echo "🐳 Setting up Docker environment..."
if [ ! -f ".env.docker" ]; then
    cp .env.docker.example .env.docker
    # Replace JWT_SECRET in .env.docker
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/your_secure_jwt_secret_here/$JWT_SECRET/" .env.docker
    else
        sed -i "s/your_secure_jwt_secret_here/$JWT_SECRET/" .env.docker
    fi
    echo "✅ Docker .env created (please add your OPENAI_API_KEY)"
else
    echo "⚠️  .env.docker already exists, skipping..."
fi
echo ""

# Summary
echo "================================================"
echo "✅ Setup Complete!"
echo "================================================"
echo ""
echo "📝 Next Steps:"
echo ""
echo "1. Add your OpenAI API key:"
echo "   - Edit backend/.env"
echo "   - Edit .env.docker (if using Docker)"
echo ""
echo "2. Update frontend API URL:"
echo "   - Edit frontend/.env with your backend URL"
echo ""
echo "3. Choose deployment method:"
echo "   - Docker: docker-compose --env-file .env.docker up -d"
echo "   - Local: cd backend && npm start (+ cd frontend && npm run dev)"
echo "   - Cloud: See DEPLOYMENT.md"
echo ""
echo "📚 Documentation:"
echo "   - QUICKSTART.md - Quick deployment guide"
echo "   - DEPLOYMENT.md - Detailed instructions"
echo "   - PRODUCTION-CHECKLIST.md - Pre-deployment checklist"
echo ""
echo "Your JWT Secret: $JWT_SECRET"
echo "(Save this securely!)"
echo ""
