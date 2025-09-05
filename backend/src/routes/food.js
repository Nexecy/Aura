const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const aiService = require('../services/aiService');
const db = require('../config/database');
const logger = require('../utils/logger');

const router = express.Router();

// Configure multer for image uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Log food via image
router.post('/log/image', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Image file is required'
      });
    }

    // Use AI to recognize food
    const recognitionResult = await aiService.recognizeFood(req.file.buffer);
    
    if (!recognitionResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Food recognition failed',
        error: recognitionResult.error
      });
    }

    // Create food entry
    const [foodEntry] = await db('food_entries')
      .insert({
        user_id: req.user.id,
        meal_type: req.body.mealType || 'snack',
        image_url: null, // Would be stored in cloud storage
        ai_analysis: recognitionResult
      })
      .returning('*');

    // Create food items based on AI recognition
    const foodItems = recognitionResult.predictions.map(prediction => ({
      food_entry_id: foodEntry.id,
      food_name: prediction.food,
      quantity: 1, // Default quantity, would be improved with better AI
      unit: 'serving',
      calories: 0, // Would be calculated based on food database
      protein: 0,
      carbs: 0,
      fat: 0
    }));

    await db('food_items').insert(foodItems);

    // Get complete entry with items
    const completeEntry = await db('food_entries')
      .where({ id: foodEntry.id })
      .first();

    const items = await db('food_items')
      .where({ food_entry_id: foodEntry.id });

    res.json({
      success: true,
      message: 'Food logged successfully',
      data: {
        entry: completeEntry,
        items: items,
        ai_analysis: recognitionResult
      }
    });

  } catch (error) {
    logger.error('Food image logging error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Log food via natural language
router.post('/log/text', authenticateToken, [
  body('description').notEmpty().withMessage('Food description is required'),
  body('mealType').optional().isIn(['breakfast', 'lunch', 'dinner', 'snack'])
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

    const { description, mealType = 'snack' } = req.body;

    // Get user context for better AI understanding
    const recentMeals = await db('food_entries')
      .where({ user_id: req.user.id })
      .orderBy('logged_at', 'desc')
      .limit(5);

    const userGoals = await db('user_goals')
      .where({ user_id: req.user.id, is_active: true });

    // Process with AI
    const nlpResult = await aiService.processNaturalLanguageInput(description, {
      recentMeals,
      userGoals,
      currentTime: new Date().toISOString()
    });

    if (!nlpResult.success) {
      return res.status(500).json({
        success: false,
        message: 'Food processing failed',
        error: nlpResult.error
      });
    }

    // Create food entry
    const [foodEntry] = await db('food_entries')
      .insert({
        user_id: req.user.id,
        meal_type: mealType,
        text_description: description,
        ai_analysis: nlpResult.structured_data
      })
      .returning('*');

    // Create food items based on AI analysis
    if (nlpResult.structured_data.entities.food_items) {
      const foodItems = nlpResult.structured_data.entities.food_items.map(item => ({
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
    }

    // Get complete entry
    const items = await db('food_items')
      .where({ food_entry_id: foodEntry.id });

    res.json({
      success: true,
      message: 'Food logged successfully',
      data: {
        entry: foodEntry,
        items: items,
        ai_response: nlpResult.response,
        structured_data: nlpResult.structured_data
      }
    });

  } catch (error) {
    logger.error('Food text logging error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get food entries
router.get('/entries', authenticateToken, async (req, res) => {
  try {
    const { 
      startDate, 
      endDate, 
      mealType, 
      limit = 50, 
      offset = 0 
    } = req.query;

    let query = db('food_entries')
      .where({ user_id: req.user.id })
      .orderBy('logged_at', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset));

    if (startDate) {
      query = query.where('logged_at', '>=', startDate);
    }

    if (endDate) {
      query = query.where('logged_at', '<=', endDate);
    }

    if (mealType) {
      query = query.where('meal_type', mealType);
    }

    const entries = await query;

    // Get food items for each entry
    const entriesWithItems = await Promise.all(
      entries.map(async (entry) => {
        const items = await db('food_items')
          .where({ food_entry_id: entry.id });
        return { ...entry, items };
      })
    );

    res.json({
      success: true,
      data: entriesWithItems
    });

  } catch (error) {
    logger.error('Get food entries error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get nutrition summary
router.get('/nutrition/summary', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let query = db('food_items')
      .join('food_entries', 'food_items.food_entry_id', 'food_entries.id')
      .where('food_entries.user_id', req.user.id);

    if (startDate) {
      query = query.where('food_entries.logged_at', '>=', startDate);
    }

    if (endDate) {
      query = query.where('food_entries.logged_at', '<=', endDate);
    }

    const nutritionData = await query
      .select(
        db.raw('SUM(calories) as total_calories'),
        db.raw('SUM(protein) as total_protein'),
        db.raw('SUM(carbs) as total_carbs'),
        db.raw('SUM(fat) as total_fat'),
        db.raw('SUM(fiber) as total_fiber'),
        db.raw('SUM(sugar) as total_sugar'),
        db.raw('SUM(sodium) as total_sodium')
      )
      .first();

    // Get daily breakdown
    const dailyBreakdown = await db('food_entries')
      .join('food_items', 'food_entries.id', 'food_items.food_entry_id')
      .where('food_entries.user_id', req.user.id)
      .select(
        db.raw('DATE(food_entries.logged_at) as date'),
        db.raw('food_entries.meal_type'),
        db.raw('SUM(food_items.calories) as calories'),
        db.raw('SUM(food_items.protein) as protein'),
        db.raw('SUM(food_items.carbs) as carbs'),
        db.raw('SUM(food_items.fat) as fat')
      )
      .groupBy('date', 'meal_type')
      .orderBy('date', 'desc');

    res.json({
      success: true,
      data: {
        total: nutritionData,
        daily_breakdown: dailyBreakdown
      }
    });

  } catch (error) {
    logger.error('Get nutrition summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Generate meal plan
router.post('/meal-plan/generate', authenticateToken, [
  body('goals').isArray().withMessage('Goals must be an array'),
  body('preferences').isObject().withMessage('Preferences must be an object'),
  body('constraints').isObject().withMessage('Constraints must be an object')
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

    const { goals, preferences, constraints } = req.body;

    // Get user data for context
    const user = await db('users').where({ id: req.user.id }).first();
    const userGoals = await db('user_goals')
      .where({ user_id: req.user.id, is_active: true });

    // Generate meal plan with AI
    const mealPlanResult = await aiService.generateMealPlan(
      preferences,
      [...goals, ...userGoals],
      constraints
    );

    if (!mealPlanResult.meal_plan) {
      return res.status(500).json({
        success: false,
        message: 'Failed to generate meal plan'
      });
    }

    // Save meal plan to database
    const [savedMealPlan] = await db('meal_plans')
      .insert({
        user_id: req.user.id,
        plan_name: mealPlanResult.meal_plan.plan_name || 'AI Generated Plan',
        start_date: new Date(),
        end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        total_calories: mealPlanResult.meal_plan.total_calories,
        total_protein: mealPlanResult.meal_plan.total_protein,
        total_carbs: mealPlanResult.meal_plan.total_carbs,
        total_fat: mealPlanResult.meal_plan.total_fat,
        plan_data: mealPlanResult.meal_plan
      })
      .returning('*');

    // Save meal plan items
    const mealPlanItems = [];
    mealPlanResult.meal_plan.days.forEach((day, dayIndex) => {
      day.meals.forEach(meal => {
        meal.foods.forEach(food => {
          mealPlanItems.push({
            meal_plan_id: savedMealPlan.id,
            day_of_week: dayIndex,
            meal_type: meal.meal_type,
            food_name: food.name,
            quantity: food.quantity,
            unit: food.unit,
            calories: food.calories,
            protein: food.protein,
            carbs: food.carbs,
            fat: food.fat,
            instructions: food.instructions || null
          });
        });
      });
    });

    if (mealPlanItems.length > 0) {
      await db('meal_plan_items').insert(mealPlanItems);
    }

    res.json({
      success: true,
      message: 'Meal plan generated successfully',
      data: {
        meal_plan: savedMealPlan,
        shopping_list: mealPlanResult.shopping_list
      }
    });

  } catch (error) {
    logger.error('Generate meal plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get meal plans
router.get('/meal-plans', authenticateToken, async (req, res) => {
  try {
    const mealPlans = await db('meal_plans')
      .where({ user_id: req.user.id })
      .orderBy('created_at', 'desc');

    res.json({
      success: true,
      data: mealPlans
    });

  } catch (error) {
    logger.error('Get meal plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;
