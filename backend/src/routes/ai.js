const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const aiService = require('../services/aiService');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Chat with AI
router.post('/chat', authenticateToken, [
  body('message').notEmpty().withMessage('Message is required'),
  body('sessionId').optional().isString()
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

    const { message, sessionId } = req.body;

    // Get user context
    const user = await db('users').where({ id: req.user.id }).first();
    const recentMeals = await db('food_entries')
      .where({ user_id: req.user.id })
      .orderBy('logged_at', 'desc')
      .limit(3);
    
    const recentActivities = await db('fitness_activities')
      .where({ user_id: req.user.id })
      .orderBy('started_at', 'desc')
      .limit(3);

    const recentSleep = await db('sleep_entries')
      .where({ user_id: req.user.id })
      .orderBy('sleep_date', 'desc')
      .limit(3);

    const recentWellness = await db('wellness_checkins')
      .where({ user_id: req.user.id })
      .orderBy('checkin_date', 'desc')
      .limit(3);

    const userGoals = await db('user_goals')
      .where({ user_id: req.user.id, is_active: true });

    // Build context for AI
    const context = {
      user: {
        name: user.first_name,
        subscription_tier: user.subscription_tier,
        preferences: user.preferences
      },
      recentMeals: recentMeals.map(meal => ({
        meal_type: meal.meal_type,
        logged_at: meal.logged_at,
        description: meal.text_description
      })),
      recentActivities: recentActivities.map(activity => ({
        type: activity.activity_type,
        name: activity.activity_name,
        duration: activity.duration_minutes,
        started_at: activity.started_at
      })),
      recentSleep: recentSleep.map(sleep => ({
        date: sleep.sleep_date,
        total_hours: sleep.total_sleep_hours,
        quality_score: sleep.sleep_quality_score
      })),
      recentWellness: recentWellness.map(wellness => ({
        date: wellness.checkin_date,
        energy_level: wellness.energy_level,
        mood_score: wellness.mood_score,
        stress_level: wellness.stress_level
      })),
      userGoals: userGoals.map(goal => ({
        type: goal.goal_type,
        target_value: goal.target_value,
        current_value: goal.current_value
      })),
      currentTime: new Date().toISOString()
    };

    // Process message with AI
    const aiResult = await aiService.processNaturalLanguageInput(message, context);

    if (!aiResult.success) {
      return res.status(500).json({
        success: false,
        message: 'AI processing failed',
        error: aiResult.error
      });
    }

    // Save conversation to database
    const conversationId = sessionId || `session_${Date.now()}_${req.user.id}`;
    
    await db('ai_conversations').insert([
      {
        user_id: req.user.id,
        session_id: conversationId,
        message_type: 'user',
        message_content: message,
        intent: aiResult.structured_data.intent,
        entities: aiResult.structured_data.entities,
        created_at: new Date()
      },
      {
        user_id: req.user.id,
        session_id: conversationId,
        message_type: 'ai',
        message_content: aiResult.response,
        intent: aiResult.structured_data.intent,
        entities: aiResult.structured_data.entities,
        response_data: aiResult.structured_data,
        created_at: new Date()
      }
    ]);

    // Handle specific actions based on AI analysis
    let actionResult = null;
    if (aiResult.structured_data.action_required === 'log_food') {
      // Auto-log food if AI detected food logging intent
      actionResult = await handleFoodLogging(req.user.id, aiResult.structured_data);
    }

    res.json({
      success: true,
      data: {
        response: aiResult.response,
        session_id: conversationId,
        intent: aiResult.structured_data.intent,
        confidence: aiResult.structured_data.confidence,
        follow_up_needed: aiResult.structured_data.follow_up_needed,
        action_result: actionResult
      }
    });

  } catch (error) {
    logger.error('AI chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get conversation history
router.get('/conversations', authenticateToken, async (req, res) => {
  try {
    const { sessionId, limit = 50, offset = 0 } = req.query;

    let query = db('ai_conversations')
      .where({ user_id: req.user.id })
      .orderBy('created_at', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset));

    if (sessionId) {
      query = query.where('session_id', sessionId);
    }

    const conversations = await query;

    // Group by session
    const groupedConversations = conversations.reduce((acc, conv) => {
      if (!acc[conv.session_id]) {
        acc[conv.session_id] = [];
      }
      acc[conv.session_id].push(conv);
      return acc;
    }, {});

    // Sort each session by timestamp
    Object.keys(groupedConversations).forEach(sessionId => {
      groupedConversations[sessionId].sort((a, b) => 
        new Date(a.created_at) - new Date(b.created_at)
      );
    });

    res.json({
      success: true,
      data: groupedConversations
    });

  } catch (error) {
    logger.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Generate health insights
router.post('/insights/generate', authenticateToken, async (req, res) => {
  try {
    const { timeRange = '7d' } = req.query;

    // Get user data for the specified time range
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

    // Gather comprehensive user data
    const userData = await gatherUserData(req.user.id, startDate, endDate);

    // Generate insights with AI
    const insightsResult = await aiService.generateHealthInsights(userData);

    // Save insights to database
    const savedInsights = await Promise.all(
      insightsResult.insights.map(insight => 
        db('health_insights').insert({
          user_id: req.user.id,
          insight_type: insight.type,
          title: insight.title,
          description: insight.description,
          confidence_score: insight.confidence,
          data_points: insight.data_points,
          actionable_items: insight.actionable_items
        }).returning('*')
      )
    );

    res.json({
      success: true,
      message: 'Health insights generated successfully',
      data: {
        insights: savedInsights,
        recommendations: insightsResult.recommendations
      }
    });

  } catch (error) {
    logger.error('Generate insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get health insights
router.get('/insights', authenticateToken, async (req, res) => {
  try {
    const { limit = 20, offset = 0, type } = req.query;

    let query = db('health_insights')
      .where({ user_id: req.user.id })
      .orderBy('created_at', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset));

    if (type) {
      query = query.where('insight_type', type);
    }

    const insights = await query;

    res.json({
      success: true,
      data: insights
    });

  } catch (error) {
    logger.error('Get insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Mark insight as read
router.patch('/insights/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const updatedInsight = await db('health_insights')
      .where({ id, user_id: req.user.id })
      .update({ is_read: true })
      .returning('*');

    if (updatedInsight.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Insight not found'
      });
    }

    res.json({
      success: true,
      message: 'Insight marked as read',
      data: updatedInsight[0]
    });

  } catch (error) {
    logger.error('Mark insight as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Helper function to handle food logging from AI
async function handleFoodLogging(userId, structuredData) {
  try {
    if (!structuredData.entities.food_items || structuredData.entities.food_items.length === 0) {
      return null;
    }

    // Create food entry
    const [foodEntry] = await db('food_entries')
      .insert({
        user_id: userId,
        meal_type: structuredData.entities.times?.[0] || 'snack',
        text_description: 'AI auto-logged from conversation',
        ai_analysis: structuredData
      })
      .returning('*');

    // Create food items
    const foodItems = structuredData.entities.food_items.map(item => ({
      food_entry_id: foodEntry.id,
      food_name: item.name,
      quantity: item.quantity || 1,
      unit: item.unit || 'serving',
      calories: 0, // Would be calculated from food database
      protein: 0,
      carbs: 0,
      fat: 0
    }));

    await db('food_items').insert(foodItems);

    return {
      action: 'food_logged',
      entry_id: foodEntry.id,
      items_count: foodItems.length
    };

  } catch (error) {
    logger.error('Auto food logging error:', error);
    return null;
  }
}

// Helper function to gather comprehensive user data
async function gatherUserData(userId, startDate, endDate) {
  try {
    const [
      foodEntries,
      fitnessActivities,
      sleepEntries,
      wellnessCheckins,
      userGoals
    ] = await Promise.all([
      db('food_entries')
        .where({ user_id: userId })
        .whereBetween('logged_at', [startDate, endDate]),
      
      db('fitness_activities')
        .where({ user_id: userId })
        .whereBetween('started_at', [startDate, endDate]),
      
      db('sleep_entries')
        .where({ user_id: userId })
        .whereBetween('sleep_date', [startDate, endDate]),
      
      db('wellness_checkins')
        .where({ user_id: userId })
        .whereBetween('checkin_date', [startDate, endDate]),
      
      db('user_goals')
        .where({ user_id: userId, is_active: true })
    ]);

    return {
      food_entries: foodEntries,
      fitness_activities: fitnessActivities,
      sleep_entries: sleepEntries,
      wellness_checkins: wellnessCheckins,
      user_goals: userGoals,
      time_range: {
        start: startDate,
        end: endDate
      }
    };

  } catch (error) {
    logger.error('Gather user data error:', error);
    return {};
  }
}

module.exports = router;
