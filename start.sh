#!/bin/bash

# Aura Health Companion Startup Script

echo "🚀 Starting Aura Health Companion..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "⚠️  Please edit .env file with your configuration before continuing."
    echo "   Required: OPENAI_API_KEY, JWT_SECRET"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm run setup

# Start services with Docker
echo "🐳 Starting services with Docker..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are running
echo "🔍 Checking service status..."
if curl -s http://localhost:3001/health > /dev/null; then
    echo "✅ Backend API is running on http://localhost:3001"
else
    echo "❌ Backend API is not responding"
fi

if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Frontend is running on http://localhost:3000"
else
    echo "❌ Frontend is not responding"
fi

echo ""
echo "🎉 Aura Health Companion is ready!"
echo ""
echo "📱 Access points:"
echo "   Web App: http://localhost:3000"
echo "   API: http://localhost:3001"
echo "   API Health: http://localhost:3001/health"
echo ""
echo "📊 Monitoring:"
echo "   Prometheus: http://localhost:9090"
echo "   Grafana: http://localhost:3001"
echo ""
echo "🛠️  Development commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart: docker-compose restart"
echo ""
echo "Happy coding! 🧠💚"
