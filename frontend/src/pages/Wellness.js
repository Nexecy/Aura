import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { 
  Heart, 
  Moon, 
  Brain, 
  Droplets,
  TrendingUp,
  Calendar,
  Plus,
  Activity
} from 'lucide-react';
import axios from 'axios';

const Wellness = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const { data: wellnessSummary } = useQuery(
    'wellnessSummary',
    () => axios.get('/api/wellness/summary').then(res => res.data.data)
  );

  const { data: checkins } = useQuery(
    'wellnessCheckins',
    () => axios.get('/api/wellness/checkins').then(res => res.data.data)
  );

  const { data: sleepEntries } = useQuery(
    'sleepEntries',
    () => axios.get('/api/wellness/sleep').then(res => res.data.data)
  );

  const getScoreColor = (score) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 8) return 'bg-green-100';
    if (score >= 6) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-aura-purple to-aura-orange rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Wellness & Sleep</h1>
        <p className="text-white/90">
          Monitor your mental health, sleep quality, and overall wellness
        </p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { id: 'overview', label: 'Overview', icon: TrendingUp },
          { id: 'checkins', label: 'Check-ins', icon: Heart },
          { id: 'sleep', label: 'Sleep', icon: Moon },
          { id: 'insights', label: 'Insights', icon: Brain }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white text-aura-purple shadow-sm'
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
          {/* Wellness Averages */}
          {wellnessSummary?.wellness_averages && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="card text-center">
                <div className={`text-2xl font-bold mb-1 ${getScoreColor(wellnessSummary.wellness_averages.energy)}`}>
                  {wellnessSummary.wellness_averages.energy.toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">Energy Level</div>
                <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-2 ${getScoreBgColor(wellnessSummary.wellness_averages.energy)} ${getScoreColor(wellnessSummary.wellness_averages.energy)}`}>
                  /10
                </div>
              </div>
              
              <div className="card text-center">
                <div className={`text-2xl font-bold mb-1 ${getScoreColor(wellnessSummary.wellness_averages.mood)}`}>
                  {wellnessSummary.wellness_averages.mood.toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">Mood Score</div>
                <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-2 ${getScoreBgColor(wellnessSummary.wellness_averages.mood)} ${getScoreColor(wellnessSummary.wellness_averages.mood)}`}>
                  /10
                </div>
              </div>
              
              <div className="card text-center">
                <div className={`text-2xl font-bold mb-1 ${getScoreColor(10 - wellnessSummary.wellness_averages.stress)}`}>
                  {(10 - wellnessSummary.wellness_averages.stress).toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">Stress Relief</div>
                <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-2 ${getScoreBgColor(10 - wellnessSummary.wellness_averages.stress)} ${getScoreColor(10 - wellnessSummary.wellness_averages.stress)}`}>
                  /10
                </div>
              </div>
              
              <div className="card text-center">
                <div className={`text-2xl font-bold mb-1 ${getScoreColor(wellnessSummary.wellness_averages.focus)}`}>
                  {wellnessSummary.wellness_averages.focus.toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">Focus Score</div>
                <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium mt-2 ${getScoreBgColor(wellnessSummary.wellness_averages.focus)} ${getScoreColor(wellnessSummary.wellness_averages.focus)}`}>
                  /10
                </div>
              </div>
            </div>
          )}

          {/* Sleep Averages */}
          {wellnessSummary?.sleep_averages && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Sleep Quality</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-aura-purple mb-1">
                    {wellnessSummary.sleep_averages.total_hours.toFixed(1)}h
                  </div>
                  <div className="text-sm text-gray-600">Total Sleep</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-aura-blue mb-1">
                    {wellnessSummary.sleep_averages.deep_sleep_hours.toFixed(1)}h
                  </div>
                  <div className="text-sm text-gray-600">Deep Sleep</div>
                </div>
                <div className="text-center">
                  <div className={`text-2xl font-bold mb-1 ${getScoreColor(wellnessSummary.sleep_averages.quality_score)}`}>
                    {wellnessSummary.sleep_averages.quality_score.toFixed(1)}
                  </div>
                  <div className="text-sm text-gray-600">Quality Score</div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="card hover:shadow-md transition-shadow text-left">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-aura-green/10 rounded-lg">
                  <Heart className="h-6 w-6 text-aura-green" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Daily Check-in</h3>
                  <p className="text-sm text-gray-600">Log your mood and energy</p>
                </div>
              </div>
            </button>

            <button className="card hover:shadow-md transition-shadow text-left">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-aura-purple/10 rounded-lg">
                  <Moon className="h-6 w-6 text-aura-purple" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Log Sleep</h3>
                  <p className="text-sm text-gray-600">Track your sleep quality</p>
                </div>
              </div>
            </button>

            <button className="card hover:shadow-md transition-shadow text-left">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-aura-orange/10 rounded-lg">
                  <Brain className="h-6 w-6 text-aura-orange" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Get Insights</h3>
                  <p className="text-sm text-gray-600">View wellness trends</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'checkins' && (
        <div className="space-y-4">
          {checkins?.length > 0 ? (
            checkins.map((checkin, index) => (
              <div key={index} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-3">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(checkin.checkin_date).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {checkin.energy_level && (
                        <div className="text-center">
                          <div className={`text-lg font-bold ${getScoreColor(checkin.energy_level)}`}>
                            {checkin.energy_level}
                          </div>
                          <div className="text-xs text-gray-600">Energy</div>
                        </div>
                      )}
                      
                      {checkin.mood_score && (
                        <div className="text-center">
                          <div className={`text-lg font-bold ${getScoreColor(checkin.mood_score)}`}>
                            {checkin.mood_score}
                          </div>
                          <div className="text-xs text-gray-600">Mood</div>
                        </div>
                      )}
                      
                      {checkin.stress_level && (
                        <div className="text-center">
                          <div className={`text-lg font-bold ${getScoreColor(10 - checkin.stress_level)}`}>
                            {checkin.stress_level}
                          </div>
                          <div className="text-xs text-gray-600">Stress</div>
                        </div>
                      )}
                      
                      {checkin.focus_score && (
                        <div className="text-center">
                          <div className={`text-lg font-bold ${getScoreColor(checkin.focus_score)}`}>
                            {checkin.focus_score}
                          </div>
                          <div className="text-xs text-gray-600">Focus</div>
                        </div>
                      )}
                    </div>
                    
                    {checkin.notes && (
                      <p className="text-sm text-gray-600 mt-3 p-3 bg-gray-50 rounded-lg">
                        {checkin.notes}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No check-ins yet</h3>
              <p className="text-gray-600 mb-6">Start tracking your daily wellness</p>
              <button className="btn-primary">
                <Plus className="h-4 w-4 mr-2" />
                Log Check-in
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'sleep' && (
        <div className="space-y-4">
          {sleepEntries?.length > 0 ? (
            sleepEntries.map((sleep, index) => (
              <div key={index} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-3">
                      <Moon className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {new Date(sleep.sleep_date).toLocaleDateString()}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-aura-purple">
                          {sleep.total_sleep_hours?.toFixed(1)}h
                        </div>
                        <div className="text-sm text-gray-600">Total Sleep</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-2xl font-bold text-aura-blue">
                          {sleep.deep_sleep_hours?.toFixed(1)}h
                        </div>
                        <div className="text-sm text-gray-600">Deep Sleep</div>
                      </div>
                      
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${getScoreColor(sleep.sleep_quality_score || 0)}`}>
                          {sleep.sleep_quality_score || 0}
                        </div>
                        <div className="text-sm text-gray-600">Quality Score</div>
                      </div>
                    </div>
                    
                    {sleep.bedtime && sleep.wake_time && (
                      <div className="mt-3 text-sm text-gray-600">
                        <div className="flex items-center justify-between">
                          <span>Bedtime: {new Date(sleep.bedtime).toLocaleTimeString()}</span>
                          <span>Wake: {new Date(sleep.wake_time).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Moon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No sleep data yet</h3>
              <p className="text-gray-600 mb-6">Start tracking your sleep to improve your rest</p>
              <button className="btn-primary">
                <Plus className="h-4 w-4 mr-2" />
                Log Sleep
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="space-y-6">
          <div className="text-center py-12">
            <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Wellness Insights</h3>
            <p className="text-gray-600 mb-6">AI-powered insights about your wellness patterns</p>
            <button className="btn-ai">
              <Brain className="h-4 w-4 mr-2" />
              Generate Insights
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wellness;
