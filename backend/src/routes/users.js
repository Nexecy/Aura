const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await db('users')
      .where({ id: req.user.id })
      .select('id', 'email', 'first_name', 'last_name', 'date_of_birth', 
              'gender', 'height_cm', 'weight_kg', 'activity_level', 
              'subscription_tier', 'preferences', 'created_at')
      .first();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    logger.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update user profile
router.patch('/profile', authenticateToken, [
  body('firstName').optional().trim().isLength({ min: 1 }),
  body('lastName').optional().trim().isLength({ min: 1 }),
  body('dateOfBirth').optional().isISO8601(),
  body('gender').optional().isIn(['male', 'female', 'other', 'prefer_not_to_say']),
  body('height').optional().isInt({ min: 100, max: 250 }),
  body('weight').optional().isFloat({ min: 30, max: 300 }),
  body('activityLevel').optional().isIn(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      firstName,
      lastName,
      dateOfBirth,
      gender,
      height,
      weight,
      activityLevel
    } = req.body;

    const updateData = {};
    
    if (firstName) updateData.first_name = firstName;
    if (lastName) updateData.last_name = lastName;
    if (dateOfBirth) updateData.date_of_birth = dateOfBirth;
    if (gender) updateData.gender = gender;
    if (height) updateData.height_cm = height;
    if (weight) updateData.weight_kg = weight;
    if (activityLevel) updateData.activity_level = activityLevel;

    const [updatedUser] = await db('users')
      .where({ id: req.user.id })
      .update(updateData)
      .returning(['id', 'email', 'first_name', 'last_name', 'date_of_birth', 
                  'gender', 'height_cm', 'weight_kg', 'activity_level', 
                  'subscription_tier', 'preferences']);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });

  } catch (error) {
    logger.error('Update user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get user goals
router.get('/goals', authenticateToken, async (req, res) => {
  try {
    const goals = await db('user_goals')
      .where({ user_id: req.user.id })
      .orderBy('created_at', 'desc');

    res.json({
      success: true,
      data: goals
    });

  } catch (error) {
    logger.error('Get user goals error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Create user goal
router.post('/goals', authenticateToken, [
  body('goalType').notEmpty().withMessage('Goal type is required'),
  body('targetValue').optional().isNumeric(),
  body('unit').optional().isString(),
  body('targetDate').optional().isISO8601()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { goalType, targetValue, unit, targetDate } = req.body;

    const [newGoal] = await db('user_goals')
      .insert({
        user_id: req.user.id,
        goal_type: goalType,
        target_value: targetValue,
        unit: unit,
        target_date: targetDate
      })
      .returning('*');

    res.status(201).json({
      success: true,
      message: 'Goal created successfully',
      data: newGoal
    });

  } catch (error) {
    logger.error('Create user goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update user goal
router.patch('/goals/:id', authenticateToken, [
  body('targetValue').optional().isNumeric(),
  body('currentValue').optional().isNumeric(),
  body('targetDate').optional().isISO8601(),
  body('isActive').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { targetValue, currentValue, targetDate, isActive } = req.body;

    const updateData = {};
    if (targetValue !== undefined) updateData.target_value = targetValue;
    if (currentValue !== undefined) updateData.current_value = currentValue;
    if (targetDate !== undefined) updateData.target_date = targetDate;
    if (isActive !== undefined) updateData.is_active = isActive;

    const [updatedGoal] = await db('user_goals')
      .where({ id, user_id: req.user.id })
      .update(updateData)
      .returning('*');

    if (!updatedGoal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    res.json({
      success: true,
      message: 'Goal updated successfully',
      data: updatedGoal
    });

  } catch (error) {
    logger.error('Update user goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Delete user goal
router.delete('/goals/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const deletedGoal = await db('user_goals')
      .where({ id, user_id: req.user.id })
      .del();

    if (deletedGoal === 0) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    res.json({
      success: true,
      message: 'Goal deleted successfully'
    });

  } catch (error) {
    logger.error('Delete user goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Update user preferences
router.patch('/preferences', authenticateToken, [
  body('preferences').isObject().withMessage('Preferences must be an object')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { preferences } = req.body;

    const [updatedUser] = await db('users')
      .where({ id: req.user.id })
      .update({ preferences })
      .returning(['id', 'preferences']);

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: updatedUser
    });

  } catch (error) {
    logger.error('Update user preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get user dashboard data
router.get('/dashboard', authenticateToken, async (req, res) => {
  try {
    const { timeRange = '7d' } = req.query;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeRange) {
      case '1d':
        startDate.setDate(endDate.getDate() - 1);
        break;
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      default:
        startDate.setDate(endDate.getDate() - 7);
    }

    // Get various data points
    const [
      recentMeals,
      recentActivities,
      recentSleep,
      recentWellness,
      nutritionSummary,
      goals
    ] = await Promise.all([
      // Recent meals
      db('food_entries')
        .where({ user_id: req.user.id })
        .whereBetween('logged_at', [startDate, endDate])
        .orderBy('logged_at', 'desc')
        .limit(10),

      // Recent activities
      db('fitness_activities')
        .where({ user_id: req.user.id })
        .whereBetween('started_at', [startDate, endDate])
        .orderBy('started_at', 'desc')
        .limit(10),

      // Recent sleep
      db('sleep_entries')
        .where({ user_id: req.user.id })
        .whereBetween('sleep_date', [startDate, endDate])
        .orderBy('sleep_date', 'desc')
        .limit(7),

      // Recent wellness check-ins
      db('wellness_checkins')
        .where({ user_id: req.user.id })
        .whereBetween('checkin_date', [startDate, endDate])
        .orderBy('checkin_date', 'desc')
        .limit(7),

      // Nutrition summary
      db('food_items')
        .join('food_entries', 'food_items.food_entry_id', 'food_entries.id')
        .where('food_entries.user_id', req.user.id)
        .whereBetween('food_entries.logged_at', [startDate, endDate])
        .select(
          db.raw('SUM(calories) as total_calories'),
          db.raw('SUM(protein) as total_protein'),
          db.raw('SUM(carbs) as total_carbs'),
          db.raw('SUM(fat) as total_fat')
        )
        .first(),

      // Active goals
      db('user_goals')
        .where({ user_id: req.user.id, is_active: true })
    ]);

    res.json({
      success: true,
      data: {
        time_range: { start: startDate, end: endDate },
        recent_meals: recentMeals,
        recent_activities: recentActivities,
        recent_sleep: recentSleep,
        recent_wellness: recentWellness,
        nutrition_summary: nutritionSummary,
        goals: goals
      }
    });

  } catch (error) {
    logger.error('Get dashboard data error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
