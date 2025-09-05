@echo off
REM Aura Health Companion Startup Script for Windows

echo 🚀 Starting Aura Health Companion...

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist .env (
    echo 📝 Creating .env file from template...
    copy env.example .env
    echo ⚠️  Please edit .env file with your configuration before continuing.
    echo    Required: OPENAI_API_KEY, JWT_SECRET
    pause
    exit /b 1
)

REM Install dependencies
echo 📦 Installing dependencies...
call npm run setup

REM Start services with Docker
echo 🐳 Starting services with Docker...
docker-compose up -d

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Check if services are running
echo 🔍 Checking service status...
curl -s http://localhost:3001/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend API is running on http://localhost:3001
) else (
    echo ❌ Backend API is not responding
)

curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend is running on http://localhost:3000
) else (
    echo ❌ Frontend is not responding
)

echo.
echo 🎉 Aura Health Companion is ready!
echo.
echo 📱 Access points:
echo    Web App: http://localhost:3000
echo    API: http://localhost:3001
echo    API Health: http://localhost:3001/health
echo.
echo 📊 Monitoring:
echo    Prometheus: http://localhost:9090
echo    Grafana: http://localhost:3001
echo.
echo 🛠️  Development commands:
echo    View logs: docker-compose logs -f
echo    Stop services: docker-compose down
echo    Restart: docker-compose restart
echo.
echo Happy coding! 🧠💚
pause
