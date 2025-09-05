<<<<<<< HEAD
# Aura - AI-Powered Holistic Health Companion

Aura is a next-generation health and wellness application that makes MyFitnessPal look like a simple calculator. It's an intelligent, proactive health companion that adapts to your unique biology, lifestyle, and goals.

## 🚀 Features

### Core Pillars

1. **Cognitive Nutrition Engine**
   - Multi-modal food logging (photo, voice, text)
   - AI-powered food recognition with 95%+ accuracy
   - Dynamic nutritional guidance based on real-time data
   - Generative meal planning with shopping lists

2. **Adaptive Fitness & Movement Coach**
   - Intelligent activity integration with wearables
   - AI-generated workout plans that adapt daily
   - Real-time form correction (coming soon)
   - Recovery-based workout adjustments

3. **Holistic Wellness Synthesizer**
   - Mental & emotional state tracking
   - AI-powered insight generation
   - Correlation analysis across health domains
   - Predictive health recommendations

4. **Conversational AI Companion**
   - Natural language interface
   - Proactive health coaching
   - Voice-enabled interactions
   - Contextual data visualization

## 🏗️ Architecture

### Backend (Node.js + Express)
- **Microservices Architecture**: Scalable, maintainable services
- **AI/ML Pipeline**: Custom models for food recognition and NLP
- **Real-time Communication**: WebSocket support for live updates
- **Database**: PostgreSQL with comprehensive health data schema
- **Authentication**: JWT-based with refresh token support

### Frontend (React)
- **Modern UI**: Built with React 18 and Tailwind CSS
- **Real-time Updates**: Socket.io integration
- **State Management**: React Query for server state
- **Responsive Design**: Mobile-first approach

### Mobile (React Native + Expo)
- **Cross-platform**: iOS and Android support
- **Native Features**: Camera, voice recognition, sensors
- **Offline Support**: Local data caching
- **Push Notifications**: Health reminders and insights

## 🛠️ Tech Stack

### Backend
- Node.js 18+
- Express.js
- PostgreSQL
- Redis
- Socket.io
- OpenAI GPT-4
- TensorFlow.js
- JWT Authentication

### Frontend
- React 18
- Tailwind CSS
- React Query
- React Hook Form
- Framer Motion
- Socket.io Client

### Mobile
- React Native
- Expo
- React Navigation
- Expo Camera
- Expo Speech
- React Native Chart Kit

### AI/ML
- OpenAI GPT-4
- TensorFlow.js
- Custom CNN models
- Natural Language Processing
- Computer Vision

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Redis 7+
- Docker (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/aura-health-companion.git
   cd aura-health-companion
   ```

2. **Install dependencies**
   ```bash
   npm run setup
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start the development environment**
   ```bash
   # Using Docker (recommended)
   docker-compose up -d
   
   # Or manually
   npm run dev
   ```

5. **Access the application**
   - Web App: http://localhost:3000
   - API: http://localhost:3001
   - Mobile: Use Expo Go app

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=aura_health
DB_USER=aura_user
DB_PASSWORD=aura_password

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_jwt_secret_key

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Frontend
REACT_APP_API_URL=http://localhost:3001
REACT_APP_WS_URL=ws://localhost:3001
```

## 📱 Mobile Development

### Prerequisites
- Node.js 18+
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio (for Android development)

### Setup
```bash
cd mobile
npm install
npx expo start
```

### Building
```bash
# Android
npx expo build:android

# iOS
npx expo build:ios
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run backend tests
npm run test:backend

# Run frontend tests
npm run test:frontend
```

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Docker Deployment
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Environment Setup
- Set up PostgreSQL database
- Configure Redis instance
- Set up OpenAI API key
- Configure environment variables
- Deploy to your preferred cloud provider

## 📊 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout user

### Food & Nutrition
- `POST /api/food/log/image` - Log food via image
- `POST /api/food/log/text` - Log food via text
- `GET /api/food/entries` - Get food entries
- `GET /api/food/nutrition/summary` - Get nutrition summary
- `POST /api/food/meal-plan/generate` - Generate meal plan

### Fitness & Activity
- `POST /api/fitness/activities` - Log fitness activity
- `GET /api/fitness/activities` - Get activities
- `POST /api/fitness/workout-plans/generate` - Generate workout plan
- `GET /api/fitness/summary` - Get fitness summary

### Wellness & Health
- `POST /api/wellness/checkins` - Log wellness check-in
- `POST /api/wellness/sleep` - Log sleep entry
- `GET /api/wellness/summary` - Get wellness summary
- `GET /api/wellness/trends` - Get wellness trends

### AI & Chat
- `POST /api/ai/chat` - Chat with AI
- `GET /api/ai/conversations` - Get conversation history
- `POST /api/ai/insights/generate` - Generate health insights
- `GET /api/ai/insights` - Get health insights

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenAI for GPT-4 integration
- TensorFlow.js for machine learning capabilities
- React and React Native communities
- All the open-source libraries that make this project possible

## 📞 Support

For support, email support@aura.health or join our Discord community.

---

**Aura** - Making optimal health effortless through AI companionship. 🧠💚
=======
# Aura
Aura represents a paradigm shift from reactive health tracking to proactive health companionship. 
>>>>>>> 5b8a61da8e2abdcd9ed7403a2eff6bed5d47183b
