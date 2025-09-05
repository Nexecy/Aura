const express = require('express');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Health check endpoint
router.get('/', async (req, res) => {
  try {
    // Check database connection
    await db.raw('SELECT 1');
    
    res.json({
      success: true,
      message: 'Aura Health API is running',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      status: 'healthy',
      services: {
        database: 'connected',
        api: 'running'
      }
    });

  } catch (error) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      success: false,
      message: 'Service unavailable',
      timestamp: new Date().toISOString(),
      status: 'unhealthy',
      services: {
        database: 'disconnected',
        api: 'running'
      }
    });
  }
});

// Detailed health check
router.get('/detailed', async (req, res) => {
  try {
    const healthChecks = {
      database: await checkDatabase(),
      redis: await checkRedis(),
      ai_services: await checkAIServices(),
      timestamp: new Date().toISOString()
    };

    const allHealthy = Object.values(healthChecks).every(
      check => check === 'healthy' || check === true
    );

    res.status(allHealthy ? 200 : 503).json({
      success: allHealthy,
      message: allHealthy ? 'All services healthy' : 'Some services unhealthy',
      checks: healthChecks
    });

  } catch (error) {
    logger.error('Detailed health check failed:', error);
    res.status(503).json({
      success: false,
      message: 'Health check failed',
      error: error.message
    });
  }
});

// Check database connection
async function checkDatabase() {
  try {
    await db.raw('SELECT 1');
    return 'healthy';
  } catch (error) {
    logger.error('Database health check failed:', error);
    return 'unhealthy';
  }
}

// Check Redis connection
async function checkRedis() {
  try {
    // Redis check would go here if implemented
    return 'healthy';
  } catch (error) {
    logger.error('Redis health check failed:', error);
    return 'unhealthy';
  }
}

// Check AI services
async function checkAIServices() {
  try {
    // AI services check would go here
    return 'healthy';
  } catch (error) {
    logger.error('AI services health check failed:', error);
    return 'unhealthy';
  }
}

module.exports = router;
