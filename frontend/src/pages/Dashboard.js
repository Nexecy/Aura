import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { 
  TrendingUp, 
  Activity, 
  Heart, 
  Utensils, 
  Moon, 
  Droplets,
  Target,
  Calendar,
  Zap
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('7d');

  const { data: dashboardData, isLoading, error } = useQuery(
    ['dashboard', timeRange],
    () => axios.get(`/api/users/dashboard?timeRange=${timeRange}`).then(res => res.data.data),
    {
      refetchInterval: 30000, // Refetch every 30 seconds
    }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load dashboard data</p>
      </div>
    );
  }

  const { 
    recent_meals = [], 
    recent_activities = [], 
    recent_sleep = [], 
    recent_wellness = [],
    nutrition_summary = {},
    goals = []
  } = dashboardData || {};

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getReadinessScore = () => {
    // Calculate readiness score based on recent data
    let score = 5; // Base score
    
    if (recent_wellness.length > 0) {
      const latest = recent_wellness[0];
      score += (latest.energy_level - 5) * 0.5;
      score += (latest.mood_score - 5) * 0.3;
      score += (10 - latest.stress_level) * 0.2;
    }
    
    if (recent_sleep.length > 0) {
      const latest = recent_sleep[0];
      if (latest.total_sleep_hours >= 7 && latest.total_sleep_hours <= 9) {
        score += 1;
      }
      if (latest.sleep_quality_score >= 8) {
        score += 1;
      }
    }
    
    return Math.min(10, Math.max(1, Math.round(score)));
  };

  const readinessScore = getReadinessScore();

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-aura-blue to-aura-purple rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          {getGreeting()}, {user?.first_name}! 👋
        </h1>
        <p className="text-white/90 mb-4">
          Your AI health companion is here to help you achieve your goals.
        </p>
        
        {/* Readiness Score */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Zap className="h-5 w-5" />
            <span className="font-medium">Readiness Score:</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-32 bg-white/20 rounded-full h-2">
              <div 
                className="bg-white h-2 rounded-full transition-all duration-500"
                style={{ width: `${readinessScore * 10}%` }}
              ></div>
            </div>
            <span className="font-bold text-lg">{readinessScore}/10</span>
          </div>
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="flex space-x-2">
        {[
          { value: '1d', label: 'Today' },
          { value: '7d', label: '7 Days' },
          { value: '30d', label: '30 Days' }
        ].map((option) => (
          <button
            key={option.value}
            onClick={() => setTimeRange(option.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              timeRange === option.value
                ? 'bg-aura-blue text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Calories Today</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(nutrition_summary.total_calories || 0)}
              </p>
            </div>
            <div className="p-3 bg-aura-green/10 rounded-lg">
              <Utensils className="h-6 w-6 text-aura-green" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Minutes</p>
              <p className="text-2xl font-bold text-gray-900">
                {recent_activities.reduce((total, activity) => total + (activity.duration_minutes || 0), 0)}
              </p>
            </div>
            <div className="p-3 bg-aura-blue/10 rounded-lg">
              <Activity className="h-6 w-6 text-aura-blue" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sleep Quality</p>
              <p className="text-2xl font-bold text-gray-900">
                {recent_sleep.length > 0 ? `${recent_sleep[0].sleep_quality_score || 0}/10` : 'N/A'}
              </p>
            </div>
            <div className="p-3 bg-aura-purple/10 rounded-lg">
              <Moon className="h-6 w-6 text-aura-purple" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Energy Level</p>
              <p className="text-2xl font-bold text-gray-900">
                {recent_wellness.length > 0 ? `${recent_wellness[0].energy_level || 0}/10` : 'N/A'}
              </p>
            </div>
            <div className="p-3 bg-aura-orange/10 rounded-lg">
              <Heart className="h-6 w-6 text-aura-orange" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Meals */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Meals</h3>
            <Utensils className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {recent_meals.slice(0, 3).map((meal, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-aura-green rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 capitalize">
                    {meal.meal_type}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(meal.logged_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {recent_meals.length === 0 && (
              <p className="text-sm text-gray-500">No recent meals logged</p>
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
            <Activity className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {recent_activities.slice(0, 3).map((activity, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-aura-blue rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.activity_name || activity.activity_type}
                  </p>
                  <p className="text-xs text-gray-500">
                    {activity.duration_minutes} minutes • {new Date(activity.started_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {recent_activities.length === 0 && (
              <p className="text-sm text-gray-500">No recent activities logged</p>
            )}
          </div>
        </div>
      </div>

      {/* Goals */}
      {goals.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Your Goals</h3>
            <Target className="h-5 w-5 text-gray-400" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.slice(0, 3).map((goal, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 capitalize">
                  {goal.goal_type.replace('_', ' ')}
                </h4>
                <div className="mt-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{goal.current_value || 0} / {goal.target_value}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-aura-green h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${Math.min(100, ((goal.current_value || 0) / goal.target_value) * 100)}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 bg-aura-green/10 rounded-lg hover:bg-aura-green/20 transition-colors">
            <Utensils className="h-6 w-6 text-aura-green mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Log Food</p>
          </button>
          <button className="p-4 bg-aura-blue/10 rounded-lg hover:bg-aura-blue/20 transition-colors">
            <Activity className="h-6 w-6 text-aura-blue mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Start Workout</p>
          </button>
          <button className="p-4 bg-aura-purple/10 rounded-lg hover:bg-aura-purple/20 transition-colors">
            <Heart className="h-6 w-6 text-aura-purple mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Check In</p>
          </button>
          <button className="p-4 bg-aura-orange/10 rounded-lg hover:bg-aura-orange/20 transition-colors">
            <Calendar className="h-6 w-6 text-aura-orange mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">View Progress</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
