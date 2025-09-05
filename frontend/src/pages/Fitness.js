import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { 
  Activity, 
  Play, 
  Clock, 
  Target, 
  TrendingUp,
  Plus,
  Calendar,
  Zap
} from 'lucide-react';
import axios from 'axios';

const Fitness = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const { data: fitnessSummary } = useQuery(
    'fitnessSummary',
    () => axios.get('/api/fitness/summary').then(res => res.data.data)
  );

  const { data: activities } = useQuery(
    'fitnessActivities',
    () => axios.get('/api/fitness/activities').then(res => res.data.data)
  );

  const { data: workoutPlans } = useQuery(
    'workoutPlans',
    () => axios.get('/api/fitness/workout-plans').then(res => res.data.data)
  );

  const getActivityIcon = (activityType) => {
    const icons = {
      running: '🏃',
      cycling: '🚴',
      swimming: '🏊',
      strength: '💪',
      yoga: '🧘',
      walking: '🚶',
      other: '🏃'
    };
    return icons[activityType] || icons.other;
  };

  const getActivityColor = (activityType) => {
    const colors = {
      running: 'bg-red-100 text-red-800',
      cycling: 'bg-blue-100 text-blue-800',
      swimming: 'bg-cyan-100 text-cyan-800',
      strength: 'bg-purple-100 text-purple-800',
      yoga: 'bg-green-100 text-green-800',
      walking: 'bg-orange-100 text-orange-800',
      other: 'bg-gray-100 text-gray-800'
    };
    return colors[activityType] || colors.other;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-aura-blue to-aura-purple rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Fitness & Activity</h1>
        <p className="text-white/90">
          Track your workouts and stay active with personalized plans
        </p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { id: 'overview', label: 'Overview', icon: TrendingUp },
          { id: 'activities', label: 'Activities', icon: Activity },
          { id: 'workouts', label: 'Workouts', icon: Play },
          { id: 'plans', label: 'Plans', icon: Target }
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
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Stats */}
          {fitnessSummary && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="card text-center">
                <div className="text-2xl font-bold text-aura-blue mb-1">
                  {fitnessSummary.total_activities || 0}
                </div>
                <div className="text-sm text-gray-600">Activities</div>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-aura-green mb-1">
                  {Math.round(fitnessSummary.total_calories || 0)}
                </div>
                <div className="text-sm text-gray-600">Calories Burned</div>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-aura-orange mb-1">
                  {Math.round(fitnessSummary.total_duration_minutes || 0)}
                </div>
                <div className="text-sm text-gray-600">Minutes Active</div>
              </div>
              <div className="card text-center">
                <div className="text-2xl font-bold text-aura-purple mb-1">
                  {Math.round(fitnessSummary.total_distance_km || 0)}km
                </div>
                <div className="text-sm text-gray-600">Distance</div>
              </div>
            </div>
          )}

          {/* Activity Breakdown */}
          {fitnessSummary?.activity_breakdown && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Breakdown</h3>
              <div className="space-y-3">
                {fitnessSummary.activity_breakdown.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getActivityIcon(activity.activity_type)}</span>
                      <div>
                        <div className="font-medium text-gray-900 capitalize">
                          {activity.activity_type.replace('_', ' ')}
                        </div>
                        <div className="text-sm text-gray-600">
                          {activity.count} {activity.count === 1 ? 'session' : 'sessions'}
                        </div>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getActivityColor(activity.activity_type)}`}>
                      {activity.count}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="card hover:shadow-md transition-shadow text-left">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-aura-green/10 rounded-lg">
                  <Play className="h-6 w-6 text-aura-green" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Start Workout</h3>
                  <p className="text-sm text-gray-600">Begin a new exercise session</p>
                </div>
              </div>
            </button>

            <button className="card hover:shadow-md transition-shadow text-left">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-aura-blue/10 rounded-lg">
                  <Plus className="h-6 w-6 text-aura-blue" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Log Activity</h3>
                  <p className="text-sm text-gray-600">Record a completed workout</p>
                </div>
              </div>
            </button>

            <button className="card hover:shadow-md transition-shadow text-left">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-aura-purple/10 rounded-lg">
                  <Target className="h-6 w-6 text-aura-purple" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Create Plan</h3>
                  <p className="text-sm text-gray-600">Generate a workout plan</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'activities' && (
        <div className="space-y-4">
          {activities?.length > 0 ? (
            activities.map((activity, index) => (
              <div key={index} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <span className="text-3xl">{getActivityIcon(activity.activity_type)}</span>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-gray-900">
                          {activity.activity_name || activity.activity_type.replace('_', ' ')}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActivityColor(activity.activity_type)}`}>
                          {activity.activity_type}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        {activity.duration_minutes && (
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>{activity.duration_minutes} min</span>
                          </div>
                        )}
                        {activity.calories_burned && (
                          <div className="flex items-center space-x-1">
                            <Zap className="h-4 w-4" />
                            <span>{Math.round(activity.calories_burned)} cal</span>
                          </div>
                        )}
                        {activity.distance_km && (
                          <div className="flex items-center space-x-1">
                            <Activity className="h-4 w-4" />
                            <span>{activity.distance_km} km</span>
                          </div>
                        )}
                      </div>
                      
                      {activity.notes && (
                        <p className="text-sm text-gray-600 mt-2">{activity.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right text-sm text-gray-500">
                    <div>{new Date(activity.started_at).toLocaleDateString()}</div>
                    <div>{new Date(activity.started_at).toLocaleTimeString()}</div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No activities logged yet</h3>
              <p className="text-gray-600">Start tracking your workouts to see your progress</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'workouts' && (
        <div className="space-y-6">
          <div className="text-center py-12">
            <Play className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Workout Sessions</h3>
            <p className="text-gray-600 mb-6">Track your workout sessions and progress</p>
            <button className="btn-primary">
              <Play className="h-4 w-4 mr-2" />
              Start New Workout
            </button>
          </div>
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="space-y-6">
          {workoutPlans?.length > 0 ? (
            workoutPlans.map((plan, index) => (
              <div key={index} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {plan.plan_name}
                    </h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                      <span className="capitalize">{plan.plan_type}</span>
                      <span className="capitalize">{plan.difficulty_level}</span>
                      <span>{plan.duration_weeks} weeks</span>
                      <span>{plan.total_workouts} workouts</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        plan.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {plan.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <button className="btn-secondary">
                    View Details
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No workout plans yet</h3>
              <p className="text-gray-600 mb-6">Create a personalized workout plan with AI</p>
              <button className="btn-ai">
                <Target className="h-4 w-4 mr-2" />
                Generate Workout Plan
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Fitness;
