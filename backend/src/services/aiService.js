const OpenAI = require('openai');
const tf = require('@tensorflow/tfjs-node');
const logger = require('../utils/logger');

class AIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    this.foodModel = null;
    this.nlpModel = null;
    this.initializeModels();
  }

  async initializeModels() {
    try {
      // Load food recognition model
      this.foodModel = await tf.loadLayersModel('file://./models/food-recognition/model.json');
      logger.info('Food recognition model loaded successfully');
      
      // Initialize NLP model (using OpenAI for now, can be replaced with custom model)
      logger.info('NLP model initialized');
    } catch (error) {
      logger.error('Error initializing AI models:', error);
    }
  }

  // Food Recognition
  async recognizeFood(imageBuffer) {
    try {
      if (!this.foodModel) {
        throw new Error('Food recognition model not loaded');
      }

      // Preprocess image
      const imageTensor = tf.node.decodeImage(imageBuffer, 3);
      const resized = tf.image.resizeBilinear(imageTensor, [224, 224]);
      const normalized = resized.div(255.0);
      const batched = normalized.expandDims(0);

      // Make prediction
      const predictions = this.foodModel.predict(batched);
      const foodClasses = await this.getFoodClasses();
      
      // Get top 5 predictions
      const topPredictions = await this.getTopPredictions(predictions, foodClasses, 5);
      
      // Clean up tensors
      imageTensor.dispose();
      resized.dispose();
      normalized.dispose();
      batched.dispose();
      predictions.dispose();

      return {
        success: true,
        predictions: topPredictions,
        confidence: topPredictions[0]?.confidence || 0
      };

    } catch (error) {
      logger.error('Food recognition error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async getTopPredictions(predictions, classes, topK = 5) {
    const values = await predictions.data();
    const indices = Array.from({ length: values.length }, (_, i) => i);
    
    // Sort by confidence
    indices.sort((a, b) => values[b] - values[a]);
    
    return indices.slice(0, topK).map(index => ({
      food: classes[index],
      confidence: values[index]
    }));
  }

  async getFoodClasses() {
    // This would typically be loaded from a file or database
    return [
      'apple', 'banana', 'orange', 'grapes', 'strawberry',
      'chicken_breast', 'salmon', 'beef', 'pork', 'turkey',
      'rice', 'pasta', 'bread', 'potato', 'sweet_potato',
      'broccoli', 'carrot', 'spinach', 'tomato', 'onion',
      'milk', 'cheese', 'yogurt', 'egg', 'butter',
      'olive_oil', 'avocado', 'nuts', 'seeds', 'quinoa'
    ];
  }

  // Natural Language Processing
  async processNaturalLanguageInput(userInput, context = {}) {
    try {
      const prompt = this.buildNLPrompt(userInput, context);
      
      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are Aura, an AI health companion. You help users log food, track health metrics, and provide personalized recommendations. 
            Be warm, encouraging, and non-judgmental. Always ask clarifying questions when needed.`
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 500,
        temperature: 0.7
      });

      const aiResponse = response.choices[0].message.content;
      
      // Parse the response to extract structured data
      const parsedResponse = await this.parseAIResponse(aiResponse, userInput);
      
      return {
        success: true,
        response: aiResponse,
        structured_data: parsedResponse
      };

    } catch (error) {
      logger.error('NLP processing error:', error);
      return {
        success: false,
        error: error.message,
        response: "I'm sorry, I'm having trouble understanding that. Could you try rephrasing it?"
      };
    }
  }

  buildNLPrompt(userInput, context) {
    let prompt = `User input: "${userInput}"\n\n`;
    
    if (context.recentMeals) {
      prompt += `Recent meals: ${JSON.stringify(context.recentMeals)}\n`;
    }
    
    if (context.userGoals) {
      prompt += `User goals: ${JSON.stringify(context.userGoals)}\n`;
    }
    
    if (context.currentTime) {
      prompt += `Current time: ${context.currentTime}\n`;
    }

    prompt += `\nPlease analyze this input and provide:
    1. Intent classification (food_logging, question, recommendation_request, etc.)
    2. Extracted entities (food items, quantities, times, etc.)
    3. Appropriate response
    4. Follow-up questions if needed
    5. Structured data for database storage`;

    return prompt;
  }

  async parseAIResponse(aiResponse, userInput) {
    try {
      // Use OpenAI to extract structured data
      const extractionPrompt = `Extract structured data from this conversation:

User Input: "${userInput}"
AI Response: "${aiResponse}"

Extract and return as JSON:
{
  "intent": "food_logging|question|recommendation_request|general_chat",
  "entities": {
    "food_items": [{"name": "apple", "quantity": 1, "unit": "piece"}],
    "times": ["breakfast", "lunch", "dinner"],
    "quantities": [1, 2, "large"],
    "other": []
  },
  "confidence": 0.95,
  "follow_up_needed": false,
  "action_required": "log_food|provide_recommendation|answer_question"
}`;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a data extraction specialist. Extract structured data from conversations and return valid JSON only."
          },
          {
            role: "user",
            content: extractionPrompt
          }
        ],
        max_tokens: 300,
        temperature: 0.1
      });

      return JSON.parse(response.choices[0].message.content);

    } catch (error) {
      logger.error('Error parsing AI response:', error);
      return {
        intent: 'general_chat',
        entities: {},
        confidence: 0.5,
        follow_up_needed: false,
        action_required: 'answer_question'
      };
    }
  }

  // Generate Health Insights
  async generateHealthInsights(userData) {
    try {
      const prompt = `Analyze this user's health data and generate personalized insights:

User Data: ${JSON.stringify(userData)}

Generate insights in this format:
{
  "insights": [
    {
      "type": "nutrition|sleep|fitness|wellness",
      "title": "Insight Title",
      "description": "Detailed description",
      "confidence": 0.85,
      "actionable_items": ["Action 1", "Action 2"],
      "data_points": ["Supporting data point 1", "Supporting data point 2"]
    }
  ],
  "recommendations": [
    {
      "category": "nutrition|fitness|sleep|wellness",
      "title": "Recommendation Title",
      "description": "What to do",
      "priority": "high|medium|low",
      "timeline": "immediate|this_week|this_month"
    }
  ]
}`;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a health AI that analyzes user data and provides personalized insights and recommendations. Be specific, actionable, and encouraging."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 1000,
        temperature: 0.7
      });

      return JSON.parse(response.choices[0].message.content);

    } catch (error) {
      logger.error('Error generating health insights:', error);
      return {
        insights: [],
        recommendations: []
      };
    }
  }

  // Generate Meal Plan
  async generateMealPlan(userPreferences, goals, constraints) {
    try {
      const prompt = `Generate a personalized meal plan:

User Preferences: ${JSON.stringify(userPreferences)}
Goals: ${JSON.stringify(goals)}
Constraints: ${JSON.stringify(constraints)}

Generate a 7-day meal plan in this format:
{
  "meal_plan": {
    "total_calories": 2000,
    "total_protein": 150,
    "total_carbs": 200,
    "total_fat": 80,
    "days": [
      {
        "day": "Monday",
        "meals": [
          {
            "meal_type": "breakfast",
            "foods": [
              {
                "name": "Oatmeal with berries",
                "quantity": 1,
                "unit": "cup",
                "calories": 300,
                "protein": 10,
                "carbs": 50,
                "fat": 5
              }
            ]
          }
        ]
      }
    ]
  },
  "shopping_list": [
    {
      "category": "Produce",
      "items": ["Apples", "Bananas", "Spinach"]
    }
  ]
}`;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a nutritionist AI that creates personalized meal plans. Consider dietary restrictions, preferences, and health goals."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 2000,
        temperature: 0.7
      });

      return JSON.parse(response.choices[0].message.content);

    } catch (error) {
      logger.error('Error generating meal plan:', error);
      return {
        meal_plan: null,
        shopping_list: []
      };
    }
  }

  // Generate Workout Plan
  async generateWorkoutPlan(userFitness, goals, equipment) {
    try {
      const prompt = `Generate a personalized workout plan:

User Fitness Level: ${JSON.stringify(userFitness)}
Goals: ${JSON.stringify(goals)}
Available Equipment: ${JSON.stringify(equipment)}

Generate a workout plan in this format:
{
  "workout_plan": {
    "plan_name": "Strength Building Plan",
    "duration_weeks": 8,
    "difficulty": "intermediate",
    "workouts_per_week": 4,
    "workouts": [
      {
        "day": "Monday",
        "workout_name": "Upper Body Strength",
        "duration_minutes": 60,
        "exercises": [
          {
            "name": "Bench Press",
            "sets": 4,
            "reps": "8-10",
            "rest_seconds": 90,
            "instructions": "Keep your core tight and lower the bar to your chest"
          }
        ]
      }
    ]
  }
}`;

      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are a personal trainer AI that creates safe, effective workout plans. Consider fitness level, goals, and available equipment."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.7
      });

      return JSON.parse(response.choices[0].message.content);

    } catch (error) {
      logger.error('Error generating workout plan:', error);
      return {
        workout_plan: null
      };
    }
  }
}

module.exports = new AIService();
