import React, { useState } from 'react';
import { useQuery, useMutation } from 'react-query';
import { 
  Camera, 
  Mic, 
  Utensils, 
  Plus, 
  Search,
  Clock,
  TrendingUp,
  Target
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Food = () => {
  const [activeTab, setActiveTab] = useState('log');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: foodEntries, refetch: refetchEntries } = useQuery(
    'foodEntries',
    () => axios.get('/api/food/entries').then(res => res.data.data),
    {
      refetchInterval: 30000,
    }
  );

  const { data: nutritionSummary } = useQuery(
    'nutritionSummary',
    () => axios.get('/api/food/nutrition/summary').then(res => res.data.data)
  );

  const logFoodMutation = useMutation(
    (foodData) => axios.post('/api/food/log/text', foodData),
    {
      onSuccess: () => {
        toast.success('Food logged successfully!');
        refetchEntries();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to log food');
      }
    }
  );

  const handleLogFood = (description, mealType = 'snack') => {
    logFoodMutation.mutate({
      description,
      mealType
    });
  };

  const getMealTypeColor = (mealType) => {
    const colors = {
      breakfast: 'bg-yellow-100 text-yellow-800',
      lunch: 'bg-blue-100 text-blue-800',
      dinner: 'bg-purple-100 text-purple-800',
      snack: 'bg-green-100 text-green-800'
    };
    return colors[mealType] || 'bg-gray-100 text-gray-800';
  };

  const getMealTypeIcon = (mealType) => {
    const icons = {
      breakfast: '🌅',
      lunch: '☀️',
      dinner: '🌙',
      snack: '🍎'
    };
    return icons[mealType] || '🍽️';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-aura-green to-aura-blue rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Food & Nutrition</h1>
        <p className="text-white/90">
          Track your meals and get personalized nutrition insights
        </p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { id: 'log', label: 'Log Food', icon: Plus },
          { id: 'history', label: 'History', icon: Clock },
          { id: 'insights', label: 'Insights', icon: TrendingUp },
          { id: 'plans', label: 'Meal Plans', icon: Target }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white text-aura-blue shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="h-4 w-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'log' && (
        <div className="space-y-6">
          {/* Quick Log Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card">
              <div className="text-center">
                <div className="p-4 bg-aura-green/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <Camera className="h-8 w-8 text-aura-green" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Take Photo</h3>
                <p className="text-gray-600 mb-4">Snap a photo of your meal for AI recognition</p>
                <button className="btn-primary w-full">
                  <Camera className="h-4 w-4 mr-2" />
                  Take Photo
                </button>
              </div>
            </div>

            <div className="card">
              <div className="text-center">
                <div className="p-4 bg-aura-blue/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <Mic className="h-8 w-8 text-aura-blue" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Voice Input</h3>
                <p className="text-gray-600 mb-4">Tell Aura what you ate using voice</p>
                <button className="btn-secondary w-full">
                  <Mic className="h-4 w-4 mr-2" />
                  Start Recording
                </button>
              </div>
            </div>
          </div>

          {/* Text Input */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Describe Your Meal</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  What did you eat?
                </label>
                <textarea
                  placeholder="e.g., I had a bowl of oatmeal with blueberries and almonds for breakfast"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aura-blue focus:border-transparent resize-none"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['breakfast', 'lunch', 'dinner', 'snack'].map((mealType) => (
                  <button
                    key={mealType}
                    onClick={() => handleLogFood('Sample meal description', mealType)}
                    className={`p-3 rounded-lg border-2 border-dashed border-gray-300 hover:border-aura-blue transition-colors text-center ${
                      getMealTypeColor(mealType)
                    }`}
                  >
                    <div className="text-2xl mb-1">{getMealTypeIcon(mealType)}</div>
                    <div className="text-sm font-medium capitalize">{mealType}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="space-y-4">
          {foodEntries?.length > 0 ? (
            foodEntries.map((entry, index) => (
              <div key={index} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">{getMealTypeIcon(entry.meal_type)}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMealTypeColor(entry.meal_type)}`}>
                        {entry.meal_type}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(entry.logged_at).toLocaleTimeString()}
                      </span>
                    </div>
                    
                    {entry.text_description && (
                      <p className="text-gray-900 mb-2">{entry.text_description}</p>
                    )}
                    
                    {entry.items && entry.items.length > 0 && (
                      <div className="space-y-1">
                        {entry.items.map((item, itemIndex) => (
                          <div key={itemIndex} className="text-sm text-gray-600">
                            • {item.food_name} ({item.quantity} {item.unit})
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Utensils className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No meals logged yet</h3>
              <p className="text-gray-600">Start logging your meals to track your nutrition</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="space-y-6">
          {/* Nutrition Summary */}
          {nutritionSummary && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card text-center">
                <div className="text-2xl font-bold text-aura-green mb-1">
                  {Math.round(nutritionSummary.total?.total_calories || 0)}
                </div>
                <div className="text-sm text-gray-600">Calories</div>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-aura-blue mb-1">
                  {Math.round(nutritionSummary.total?.total_protein || 0)}g
                </div>
                <div className="text-sm text-gray-600">Protein</div>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-aura-orange mb-1">
                  {Math.round(nutritionSummary.total?.total_carbs || 0)}g
                </div>
                <div className="text-sm text-gray-600">Carbs</div>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-aura-purple mb-1">
                  {Math.round(nutritionSummary.total?.total_fat || 0)}g
                </div>
                <div className="text-sm text-gray-600">Fat</div>
              </div>
            </div>
          )}

          {/* Daily Breakdown */}
          {nutritionSummary?.daily_breakdown && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Breakdown</h3>
              <div className="space-y-3">
                {nutritionSummary.daily_breakdown.map((day, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900 capitalize">
                        {day.meal_type}
                      </div>
                      <div className="text-sm text-gray-600">
                        {new Date(day.date).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-gray-900">
                        {Math.round(day.calories || 0)} cal
                      </div>
                      <div className="text-sm text-gray-600">
                        P: {Math.round(day.protein || 0)}g | C: {Math.round(day.carbs || 0)}g | F: {Math.round(day.fat || 0)}g
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="space-y-6">
          <div className="text-center py-12">
            <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Meal Planning</h3>
            <p className="text-gray-600 mb-6">AI-powered meal plans coming soon!</p>
            <button className="btn-ai">
              Generate Meal Plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Food;
