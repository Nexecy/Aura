const jwt = require('jsonwebtoken');
const db = require('../config/database');
const logger = require('../utils/logger');

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verify user still exists and is active
    const user = await db('users')
      .where({ id: decoded.userId, is_active: true })
      .first();

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token or user not found'
      });
    }

    req.user = {
      id: user.id,
      email: user.email,
      subscription_tier: user.subscription_tier,
      preferences: user.preferences
    };

    next();
  } catch (error) {
    logger.error('Token verification failed:', error);
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

const requireSubscription = (tier) => {
  return (req, res, next) => {
    const subscriptionTiers = {
      'free': 0,
      'plus': 1,
      'pro': 2,
      'elite': 3
    };

    const userTier = subscriptionTiers[req.user.subscription_tier] || 0;
    const requiredTier = subscriptionTiers[tier] || 0;

    if (userTier < requiredTier) {
      return res.status(403).json({
        success: false,
        message: `${tier} subscription required`,
        required_tier: tier,
        current_tier: req.user.subscription_tier
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  requireSubscription
};
