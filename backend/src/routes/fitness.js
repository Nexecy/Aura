const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const aiService = require('../services/aiService');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Log fitness activity
router.post('/activities', authenticateToken, [
  body('activityType').notEmpty().withMessage('Activity type is required'),
  body('activityName').optional().isString(),
  body('durationMinutes').optional().isInt({ min: 1 }),
  body('caloriesBurned').optional().isFloat({ min: 0 }),
  body('distanceKm').optional().isFloat({ min: 0 }),
  body('intensityLevel').optional().isIn(['low', 'moderate', 'high', 'very_high']),
  body('heartRateAvg').optional().isInt({ min: 30, max: 220 }),
  body('heartRateMax').optional().isInt({ min: 30, max: 220 }),
  body('notes').optional().isString(),
  body('startedAt').optional().isISO8601(),
  body('completedAt').optional().isISO8601()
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
      activityType,
      activityName,
      durationMinutes,
      caloriesBurned,
      distanceKm,
      intensityLevel,
      heartRateAvg,
      heartRateMax,
      notes,
      startedAt,
      completedAt
    } = req.body;

    const [newActivity] = await db('fitness_activities')
      .insert({
        user_id: req.user.id,
        activity_type: activityType,
        activity_name: activityName,
        duration_minutes: durationMinutes,
        calories_burned: caloriesBurned,
        distance_km: distanceKm,
        intensity_level: intensityLevel,
        heart_rate_avg: heartRateAvg,
        heart_rate_max: heartRateMax,
        notes: notes,
        started_at: startedAt ? new Date(startedAt) : new Date(),
        completed_at: completedAt ? new Date(completedAt) : new Date()
      })
      .returning('*');

    res.status(201).json({
      success: true,
      message: 'Activity logged successfully',
      data: newActivity
    });

  } catch (error) {
    logger.error('Log fitness activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get fitness activities
router.get('/activities', authenticateToken, async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      activityType, 
      limit = 50, 
      offset = 0 
    } = req.query;

    let query = db('fitness_activities')
      .where({ user_id: req.user.id })
      .orderBy('started_at', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset));

    if (startDate) {
      query = query.where('started_at', '>=', startDate);
    }

    if (endDate) {
      query = query.where('started_at', '<=', endDate);
    }

    if (activityType) {
      query = query.where('activity_type', activityType);
    }

    const activities = await query;

    res.json({
      success: true,
      data: activities
    });

  } catch (error) {
    logger.error('Get fitness activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Generate workout plan
router.post('/workout-plans/generate', authenticateToken, [
  body('goals').isArray().withMessage('Goals must be an array'),
  body('fitnessLevel').isIn(['beginner', 'intermediate', 'advanced']).withMessage('Valid fitness level required'),
  body('availableEquipment').isArray().withMessage('Available equipment must be an array'),
  body('timePerSession').isInt({ min: 15, max: 180 }).withMessage('Time per session must be 15-180 minutes'),
  body('sessionsPerWeek').isInt({ min: 1, max: 7 }).withMessage('Sessions per week must be 1-7')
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

    const { goals, fitnessLevel, availableEquipment, timePerSession, sessionsPerWeek } = req.body;

    // Get user data for context
    const user = await db('users').where({ id: req.user.id }).first();
    const recentActivities = await db('fitness_activities')
      .where({ user_id: req.user.id })
      .orderBy('started_at', 'desc')
      .limit(10);

    // Generate workout plan with AI
    const workoutResult = await aiService.generateWorkoutPlan(
      {
        fitness_level: fitnessLevel,
        recent_activities: recentActivities,
        user_data: user
      },
      goals,
      availableEquipment
    );

    if (!workoutResult.workout_plan) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate workout plan'
      });
    }

    // Save workout plan to database
    const [savedWorkoutPlan] = await db('workout_plans')
      .insert({
        user_id: req.user.id,
        plan_name: workoutResult.workout_plan.plan_name,
        plan_type: workoutResult.workout_plan.plan_type || 'general',
        difficulty_level: workoutResult.workout_plan.difficulty,
        duration_weeks: workoutResult.workout_plan.duration_weeks,
        total_workouts: workoutResult.workout_plan.workouts_per_week * workoutResult.workout_plan.duration_weeks,
        plan_data: workoutResult.workout_plan
      })
      .returning('*');

    res.json({
      success: true,
      message: 'Workout plan generated successfully',
      data: savedWorkoutPlan
    });

  } catch (error) {
    logger.error('Generate workout plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get workout plans
router.get('/workout-plans', authenticateToken, async (req, res) => {
  try {
    const workoutPlans = await db('workout_plans')
      .where({ user_id: req.user.id })
      .orderBy('created_at', 'desc');

    res.json({
      success: true,
      data: workoutPlans
    });

  } catch (error) {
    logger.error('Get workout plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Start workout session
router.post('/workout-sessions', authenticateToken, [
  body('workoutPlanId').optional().isUUID(),
  body('sessionName').notEmpty().withMessage('Session name is required'),
  body('sessionType').notEmpty().withMessage('Session type is required'),
  body('plannedDurationMinutes').optional().isInt({ min: 1 })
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

    const { workoutPlanId, sessionName, sessionType, plannedDurationMinutes } = req.body;

    const [newSession] = await db('workout_sessions')
      .insert({
        workout_plan_id: workoutPlanId,
        user_id: req.user.id,
        session_name: sessionName,
        session_type: sessionType,
        planned_duration_minutes: plannedDurationMinutes
      })
      .returning('*');

    res.status(201).json({
      success: true,
      message: 'Workout session started',
      data: newSession
    });

  } catch (error) {
    logger.error('Start workout session error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Complete workout session
router.patch('/workout-sessions/:id/complete', authenticateToken, [
  body('actualDurationMinutes').optional().isInt({ min: 1 }),
  body('difficultyRating').optional().isInt({ min: 1, max: 10 }),
  body('perceivedExertion').optional().isInt({ min: 1, max: 10 }),
  body('sessionData').optional().isObject()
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
    const { actualDurationMinutes, difficultyRating, perceivedExertion, sessionData } = req.body;

    const updateData = {
      completed_at: new Date(),
      actual_duration_minutes: actualDurationMinutes,
      difficulty_rating: difficultyRating,
      perceived_exertion: perceivedExertion,
      session_data: sessionData
    };

    const [updatedSession] = await db('workout_sessions')
      .where({ id, user_id: req.user.id })
      .update(updateData)
      .returning('*');

    if (!updatedSession) {
      return res.status(404).json({
        success: false,
        message: 'Workout session not found'
      });
    }

    res.json({
      success: true,
      message: 'Workout session completed',
      data: updatedSession
    });

  } catch (error) {
    logger.error('Complete workout session error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get workout sessions
router.get('/workout-sessions', authenticateToken, async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      limit = 50, 
      offset = 0 
    } = req.query;

    let query = db('workout_sessions')
      .where({ user_id: req.user.id })
      .orderBy('created_at', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset));

    if (startDate) {
      query = query.where('created_at', '>=', startDate);
    }

    if (endDate) {
      query = query.where('created_at', '<=', endDate);
    }

    const sessions = await query;

    res.json({
      success: true,
      data: sessions
    });

  } catch (error) {
    logger.error('Get workout sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get fitness summary
router.get('/summary', authenticateToken, async (req, res) => {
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

    // Get fitness summary data
    const [
      totalActivities,
      totalCalories,
      totalDuration,
      totalDistance,
      activityBreakdown,
      recentSessions
    ] = await Promise.all([
      // Total activities
      db('fitness_activities')
        .where({ user_id: req.user.id })
        .whereBetween('started_at', [startDate, endDate])
        .count('* as count')
        .first(),

      // Total calories burned
      db('fitness_activities')
        .where({ user_id: req.user.id })
        .whereBetween('started_at', [startDate, endDate])
        .sum('calories_burned as total')
        .first(),

      // Total duration
      db('fitness_activities')
        .where({ user_id: req.user.id })
        .whereBetween('started_at', [startDate, endDate])
        .sum('duration_minutes as total')
        .first(),

      // Total distance
      db('fitness_activities')
        .where({ user_id: req.user.id })
        .whereBetween('started_at', [startDate, endDate])
        .sum('distance_km as total')
        .first(),

      // Activity breakdown by type
      db('fitness_activities')
        .where({ user_id: req.user.id })
        .whereBetween('started_at', [startDate, endDate])
        .select('activity_type')
        .count('* as count')
        .groupBy('activity_type'),

      // Recent workout sessions
      db('workout_sessions')
        .where({ user_id: req.user.id })
        .whereBetween('created_at', [startDate, endDate])
        .orderBy('created_at', 'desc')
        .limit(10)
    ]);

    res.json({
      success: true,
      data: {
        time_range: { start: startDate, end: endDate },
        total_activities: parseInt(totalActivities.count) || 0,
        total_calories: parseFloat(totalCalories.total) || 0,
        total_duration_minutes: parseInt(totalDuration.total) || 0,
        total_distance_km: parseFloat(totalDistance.total) || 0,
        activity_breakdown: activityBreakdown,
        recent_sessions: recentSessions
      }
    });

  } catch (error) {
    logger.error('Get fitness summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
