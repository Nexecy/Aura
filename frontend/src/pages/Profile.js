import React, { useState } from 'react';
import { useQuery, useMutation } from 'react-query';
import { 
  User, 
  Settings, 
  Target, 
  Bell,
  Shield,
  CreditCard,
  HelpCircle,
  LogOut,
  Edit,
  Save,
  X
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const { data: userGoals } = useQuery(
    'userGoals',
    () => axios.get('/api/users/goals').then(res => res.data.data)
  );

  const { data: userProfile } = useQuery(
    'userProfile',
    () => axios.get('/api/users/profile').then(res => res.data.data)
  );

  const updateProfileMutation = useMutation(
    (profileData) => axios.patch('/api/users/profile', profileData),
    {
      onSuccess: (response) => {
        updateUser(response.data.data);
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update profile');
      }
    }
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm({
    defaultValues: {
      firstName: user?.first_name || '',
      lastName: user?.last_name || '',
      dateOfBirth: user?.date_of_birth || '',
      gender: user?.gender || '',
      height: user?.height_cm || '',
      weight: user?.weight_kg || '',
      activityLevel: user?.activity_level || ''
    }
  });

  const onSubmit = (data) => {
    updateProfileMutation.mutate(data);
  };

  const handleEdit = () => {
    setIsEditing(true);
    reset({
      firstName: user?.first_name || '',
      lastName: user?.last_name || '',
      dateOfBirth: user?.date_of_birth || '',
      gender: user?.gender || '',
      height: user?.height_cm || '',
      weight: user?.weight_kg || '',
      activityLevel: user?.activity_level || ''
    });
  };

  const handleCancel = () => {
    setIsEditing(false);
    reset();
  };

  const handleLogout = () => {
    logout();
  };

  const getSubscriptionColor = (tier) => {
    const colors = {
      free: 'bg-gray-100 text-gray-800',
      plus: 'bg-blue-100 text-blue-800',
      pro: 'bg-purple-100 text-purple-800',
      elite: 'bg-yellow-100 text-yellow-800'
    };
    return colors[tier] || colors.free;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-aura-purple to-aura-blue rounded-2xl p-6 text-white">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold">
              {user?.first_name?.charAt(0) || 'U'}
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-bold">
              {user?.first_name} {user?.last_name}
            </h1>
            <p className="text-white/90">
              {user?.email}
            </p>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mt-2 ${getSubscriptionColor(user?.subscription_tier)}`}>
              {user?.subscription_tier?.toUpperCase()} Plan
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {[
          { id: 'profile', label: 'Profile', icon: User },
          { id: 'goals', label: 'Goals', icon: Target },
          { id: 'settings', label: 'Settings', icon: Settings },
          { id: 'billing', label: 'Billing', icon: CreditCard }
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
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
              {!isEditing ? (
                <button onClick={handleEdit} className="btn-secondary">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={handleSubmit(onSubmit)}
                    disabled={isSubmitting}
                    className="btn-primary"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </button>
                  <button onClick={handleCancel} className="btn-secondary">
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {isEditing ? (
              <form className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name
                    </label>
                    <input
                      {...register('firstName', { required: 'First name is required' })}
                      type="text"
                      className="input-primary"
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{errors.firstName.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name
                    </label>
                    <input
                      {...register('lastName', { required: 'Last name is required' })}
                      type="text"
                      className="input-primary"
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{errors.lastName.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth
                    </label>
                    <input
                      {...register('dateOfBirth', { required: 'Date of birth is required' })}
                      type="date"
                      className="input-primary"
                    />
                    {errors.dateOfBirth && (
                      <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gender
                    </label>
                    <select
                      {...register('gender', { required: 'Gender is required' })}
                      className="input-primary"
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_to_say">Prefer not to say</option>
                    </select>
                    {errors.gender && (
                      <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Height (cm)
                    </label>
                    <input
                      {...register('height', { 
                        required: 'Height is required',
                        min: { value: 100, message: 'Height must be at least 100cm' },
                        max: { value: 250, message: 'Height must be at most 250cm' }
                      })}
                      type="number"
                      className="input-primary"
                    />
                    {errors.height && (
                      <p className="mt-1 text-sm text-red-600">{errors.height.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Weight (kg)
                    </label>
                    <input
                      {...register('weight', { 
                        required: 'Weight is required',
                        min: { value: 30, message: 'Weight must be at least 30kg' },
                        max: { value: 300, message: 'Weight must be at most 300kg' }
                      })}
                      type="number"
                      step="0.1"
                      className="input-primary"
                    />
                    {errors.weight && (
                      <p className="mt-1 text-sm text-red-600">{errors.weight.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Activity Level
                  </label>
                  <select
                    {...register('activityLevel', { required: 'Activity level is required' })}
                    className="input-primary"
                  >
                    <option value="">Select activity level</option>
                    <option value="sedentary">Sedentary (little to no exercise)</option>
                    <option value="lightly_active">Lightly Active (light exercise 1-3 days/week)</option>
                    <option value="moderately_active">Moderately Active (moderate exercise 3-5 days/week)</option>
                    <option value="very_active">Very Active (hard exercise 6-7 days/week)</option>
                    <option value="extremely_active">Extremely Active (very hard exercise, physical job)</option>
                  </select>
                  {errors.activityLevel && (
                    <p className="mt-1 text-sm text-red-600">{errors.activityLevel.message}</p>
                  )}
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <p className="text-gray-900">{user?.first_name} {user?.last_name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <p className="text-gray-900">{user?.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                  <p className="text-gray-900">
                    {user?.date_of_birth ? new Date(user.date_of_birth).toLocaleDateString() : 'Not set'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <p className="text-gray-900 capitalize">{user?.gender || 'Not set'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Height</label>
                  <p className="text-gray-900">{user?.height_cm ? `${user.height_cm} cm` : 'Not set'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
                  <p className="text-gray-900">{user?.weight_kg ? `${user.weight_kg} kg` : 'Not set'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Activity Level</label>
                  <p className="text-gray-900 capitalize">
                    {user?.activity_level ? user.activity_level.replace('_', ' ') : 'Not set'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Member Since</label>
                  <p className="text-gray-900">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'goals' && (
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Your Health Goals</h3>
              <button className="btn-primary">
                <Target className="h-4 w-4 mr-2" />
                Add Goal
              </button>
            </div>

            {userGoals?.length > 0 ? (
              <div className="space-y-4">
                {userGoals.map((goal, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900 capitalize">
                        {goal.goal_type.replace('_', ' ')}
                      </h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        goal.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {goal.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Progress</span>
                      <span>{goal.current_value || 0} / {goal.target_value} {goal.unit}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-aura-green h-2 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${Math.min(100, ((goal.current_value || 0) / goal.target_value) * 100)}%` 
                        }}
                      ></div>
                    </div>
                    {goal.target_date && (
                      <p className="text-sm text-gray-500 mt-2">
                        Target date: {new Date(goal.target_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No goals set yet</h3>
                <p className="text-gray-600 mb-4">Set your first health goal to get started</p>
                <button className="btn-primary">
                  <Target className="h-4 w-4 mr-2" />
                  Create Goal
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifications</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Push Notifications</h4>
                  <p className="text-sm text-gray-600">Receive notifications on your device</p>
                </div>
                <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-aura-blue">
                  <span className="inline-block h-4 w-4 transform rounded-full bg-white transition translate-x-6" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Email Notifications</h4>
                  <p className="text-sm text-gray-600">Receive updates via email</p>
                </div>
                <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-aura-blue">
                  <span className="inline-block h-4 w-4 transform rounded-full bg-white transition translate-x-6" />
                </button>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy & Security</h3>
            <div className="space-y-4">
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Shield className="h-5 w-5 text-gray-400" />
                  <span className="font-medium text-gray-900">Change Password</span>
                </div>
                <span className="text-gray-400">→</span>
              </button>
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Shield className="h-5 w-5 text-gray-400" />
                  <span className="font-medium text-gray-900">Two-Factor Authentication</span>
                </div>
                <span className="text-gray-400">→</span>
              </button>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Support</h3>
            <div className="space-y-4">
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <HelpCircle className="h-5 w-5 text-gray-400" />
                  <span className="font-medium text-gray-900">Help Center</span>
                </div>
                <span className="text-gray-400">→</span>
              </button>
              <button className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <HelpCircle className="h-5 w-5 text-gray-400" />
                  <span className="font-medium text-gray-900">Contact Support</span>
                </div>
                <span className="text-gray-400">→</span>
              </button>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Sign Out</h3>
                <p className="text-sm text-gray-600">Sign out of your account</p>
              </div>
              <button
                onClick={handleLogout}
                className="btn-secondary text-red-600 border-red-600 hover:bg-red-600 hover:text-white"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'billing' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Plan</h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900 capitalize">
                  {user?.subscription_tier} Plan
                </h4>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getSubscriptionColor(user?.subscription_tier)}`}>
                  Active
                </span>
              </div>
              <p className="text-sm text-gray-600">
                {user?.subscription_tier === 'free' 
                  ? 'Basic features included'
                  : 'Full access to all features'
                }
              </p>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upgrade Plan</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Plus Plan</h4>
                <p className="text-2xl font-bold text-gray-900 mb-2">$19.99<span className="text-sm font-normal text-gray-600">/month</span></p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Advanced AI features</li>
                  <li>• Meal planning</li>
                  <li>• Workout generation</li>
                </ul>
                <button className="w-full mt-4 btn-secondary">Upgrade</button>
              </div>
              
              <div className="p-4 border-2 border-aura-purple rounded-lg bg-aura-purple/5">
                <h4 className="font-semibold text-gray-900 mb-2">Pro Plan</h4>
                <p className="text-2xl font-bold text-gray-900 mb-2">$39.99<span className="text-sm font-normal text-gray-600">/month</span></p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Everything in Plus</li>
                  <li>• Genetic integration</li>
                  <li>• Advanced analytics</li>
                </ul>
                <button className="w-full mt-4 btn-primary">Upgrade</button>
              </div>
              
              <div className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Elite Plan</h4>
                <p className="text-2xl font-bold text-gray-900 mb-2">$79.99<span className="text-sm font-normal text-gray-600">/month</span></p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Everything in Pro</li>
                  <li>• 1-on-1 AI coaching</li>
                  <li>• Professional integration</li>
                </ul>
                <button className="w-full mt-4 btn-secondary">Upgrade</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
