import React, { createContext, useContext, useState, useEffect } from 'react';
import { ChevronDown, Plus, TrendingUp, Calendar, User, Dumbbell, Clock, Target, Activity, Search, LogOut, Settings, Eye, EyeOff, Trash2, Edit2, Play, Check, X } from 'lucide-react';
import './mockStorage';

// Mock Firebase-style storage using window.storage
const storage = {
  async get(key) {
    try {
      const result = await window.storage.get(key, false);
      return result ? JSON.parse(result.value) : null;
    } catch {
      return null;
    }
  },
  async set(key, value) {
    try {
      await window.storage.set(key, JSON.stringify(value), false);
      return true;
    } catch {
      return false;
    }
  },
  async delete(key) {
    try {
      await window.storage.delete(key, false);
      return true;
    } catch {
      return false;
    }
  },
  async list(prefix) {
    try {
      const result = await window.storage.list(prefix, false);
      return result ? result.keys : [];
    } catch {
      return [];
    }
  }
};

// Auth Context
const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const savedUser = await storage.get('current_user');
      if (savedUser) setUser(savedUser);
      setLoading(false);
    };
    loadUser();
  }, []);

  const signup = async (email, password, displayName) => {
    // Check if user already exists
    const keys = await storage.list('user_');
    for (const key of keys) {
      const existingUser = await storage.get(key);
      if (existingUser && existingUser.email === email) {
        throw new Error('User already exists with this email');
      }
    }

    const userId = `user_${Date.now()}`;
    const newUser = {
      uid: userId,
      email,
      password, // Store password (in production, this would be hashed!)
      displayName,
      bio: '',
      profilePicture: '',
      preferences: {
        isProfilePublic: true,
        units: 'kg',
        theme: 'light'
      },
      stats: {
        totalWorkouts: 0,
        joinedDate: new Date().toISOString()
      }
    };
    await storage.set(`user_${userId}`, newUser);
    await storage.set('current_user', newUser);
    setUser(newUser);
    return newUser;
  };

  const login = async (email, password) => {
    const keys = await storage.list('user_');
    let foundUser = null;
    
    for (const key of keys) {
      const userData = await storage.get(key);
      if (userData && userData.email === email) {
        foundUser = userData;
        break;
      }
    }
    
    if (!foundUser) {
      throw new Error('No account found with this email');
    }
    
    // Validate password
    if (foundUser.password !== password) {
      throw new Error('Invalid password');
    }
    
    await storage.set('current_user', foundUser);
    setUser(foundUser);
    return foundUser;
  };

  const logout = async () => {
    await storage.delete('current_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => useContext(AuthContext);

// Exercise Library
const EXERCISE_LIBRARY = [
  { id: 'ex_bp', name: 'Barbell Bench Press', muscleGroups: ['Chest', 'Triceps', 'Shoulders'], equipment: 'Barbell', category: 'Compound' },
  { id: 'ex_squat', name: 'Barbell Squat', muscleGroups: ['Quads', 'Glutes', 'Hamstrings'], equipment: 'Barbell', category: 'Compound' },
  { id: 'ex_deadlift', name: 'Deadlift', muscleGroups: ['Back', 'Hamstrings', 'Glutes'], equipment: 'Barbell', category: 'Compound' },
  { id: 'ex_row', name: 'Barbell Row', muscleGroups: ['Back', 'Biceps'], equipment: 'Barbell', category: 'Compound' },
  { id: 'ex_ohp', name: 'Overhead Press', muscleGroups: ['Shoulders', 'Triceps'], equipment: 'Barbell', category: 'Compound' },
  { id: 'ex_incline', name: 'Incline Dumbbell Press', muscleGroups: ['Chest', 'Shoulders'], equipment: 'Dumbbell', category: 'Compound' },
  { id: 'ex_curl', name: 'Barbell Curl', muscleGroups: ['Biceps'], equipment: 'Barbell', category: 'Isolation' },
  { id: 'ex_tricep', name: 'Tricep Extension', muscleGroups: ['Triceps'], equipment: 'Cable', category: 'Isolation' },
  { id: 'ex_lat', name: 'Lat Pulldown', muscleGroups: ['Back', 'Biceps'], equipment: 'Cable', category: 'Compound' },
  { id: 'ex_leg_press', name: 'Leg Press', muscleGroups: ['Quads', 'Glutes'], equipment: 'Machine', category: 'Compound' }
];

// Login Component
const LoginPage = () => {
  const { signup, login } = useAuth();
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignup) {
        await signup(email, password, displayName);
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    try {
      // Try to login with demo account, or create it if it doesn't exist
      try {
        await login('demo@gymtracker.com', 'demo123');
      } catch {
        await signup('demo@gymtracker.com', 'demo123', 'Demo User');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setError('');
  //   try {
  //     if (isSignup) {
  //       await signup(email, password, displayName);
  //     } else {
  //       await login(email, password);
  //     }
  //   } catch (err) {
  //     setError(err.message);
  //   }
  // };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="flex items-center justify-center mb-6">
          <Dumbbell className="w-12 h-12 text-indigo-600" />
        </div>
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">GymTracker Pro</h1>
        <p className="text-center text-gray-600 mb-6">Track, Progress, Achieve</p>
        
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            {isSignup ? 'Create Account' : 'Sign In'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-indigo-600 hover:text-indigo-800 font-medium"
          >
            {isSignup ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>

        <div className="mt-4">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or</span>
            </div>
          </div>
          
          <button
            onClick={handleDemoLogin}
            className="mt-4 w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition"
          >
            🚀 Try Demo Account
          </button>
          <p className="text-xs text-gray-500 text-center mt-2">
            Email: demo@gymtracker.com | Password: demo123
          </p>
        </div>
      </div>
    </div>
  );
};

// Dashboard
const Dashboard = () => {
  const { user, logout } = useAuth();
  const [view, setView] = useState('dashboard');
  const [programs, setPrograms] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [activeProgram, setActiveProgram] = useState(null);
  const [activeWorkout, setActiveWorkout] = useState(null);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    const programKeys = await storage.list(`program_${user.uid}_`);
    const loadedPrograms = [];
    for (const key of programKeys) {
      const program = await storage.get(key);
      if (program) loadedPrograms.push(program);
    }
    setPrograms(loadedPrograms);

    const workoutKeys = await storage.list(`workout_${user.uid}_`);
    const loadedWorkouts = [];
    for (const key of workoutKeys) {
      const workout = await storage.get(key);
      if (workout) loadedWorkouts.push(workout);
    }
    setWorkouts(loadedWorkouts.sort((a, b) => new Date(b.workoutDate) - new Date(a.workoutDate)));
  };

  const stats = {
    totalWorkouts: workouts.length,
    totalVolume: workouts.reduce((sum, w) => {
      return sum + Object.values(w.sets || {}).reduce((s, set) => s + (set.actualWeight * set.actualReps), 0);
    }, 0),
    activePrograms: programs.length,
    streak: Math.min(workouts.length, 7)
  };

  const renderContent = () => {
    switch(view) {
      case 'programs':
        return <ProgramsView programs={programs} onRefresh={loadData} onStartWorkout={(p) => { setActiveProgram(p); setView('workout'); }} />;
      case 'history':
        return <HistoryView workouts={workouts} />;
      case 'profile':
        return <ProfileView />;
      case 'workout':
        return <WorkoutView program={activeProgram} onComplete={() => { loadData(); setView('dashboard'); }} />;
      default:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={<Activity className="w-6 h-6" />} label="Total Workouts" value={stats.totalWorkouts} color="bg-blue-500" />
              <StatCard icon={<TrendingUp className="w-6 h-6" />} label="Total Volume (kg)" value={Math.round(stats.totalVolume)} color="bg-green-500" />
              <StatCard icon={<Dumbbell className="w-6 h-6" />} label="Active Programs" value={stats.activePrograms} color="bg-purple-500" />
              <StatCard icon={<Target className="w-6 h-6" />} label="Day Streak" value={stats.streak} color="bg-orange-500" />
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => setView('programs')}
                  className="flex items-center justify-center gap-3 bg-indigo-600 text-white py-4 rounded-lg font-semibold hover:bg-indigo-700 transition"
                >
                  <Plus className="w-5 h-5" />
                  Create Program
                </button>
                <button
                  onClick={() => setView('history')}
                  className="flex items-center justify-center gap-3 bg-gray-600 text-white py-4 rounded-lg font-semibold hover:bg-gray-700 transition"
                >
                  <Calendar className="w-5 h-5" />
                  View History
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Recent Workouts</h2>
              {workouts.slice(0, 5).map(workout => (
                <div key={workout.id} className="border-b last:border-b-0 py-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-gray-800">{workout.dayName}</h3>
                      <p className="text-sm text-gray-600">{new Date(workout.workoutDate).toLocaleDateString()}</p>
                    </div>
                    <span className="text-sm font-medium text-indigo-600">{Object.keys(workout.sets || {}).length} sets</span>
                  </div>
                </div>
              ))}
              {workouts.length === 0 && (
                <p className="text-gray-500 text-center py-4">No workouts yet. Start your first program!</p>
              )}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-8 h-8 text-indigo-600" />
              <span className="text-xl font-bold text-gray-800">GymTracker Pro</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Welcome, {user.displayName}!</span>
              <button onClick={logout} className="text-gray-600 hover:text-gray-800">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        <aside className="w-64 bg-white shadow-md min-h-screen p-4">
          <nav className="space-y-2">
            <NavButton icon={<Activity />} label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
            <NavButton icon={<Dumbbell />} label="Programs" active={view === 'programs'} onClick={() => setView('programs')} />
            <NavButton icon={<Calendar />} label="History" active={view === 'history'} onClick={() => setView('history')} />
            <NavButton icon={<User />} label="Profile" active={view === 'profile'} onClick={() => setView('profile')} />
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-xl shadow-md p-6">
    <div className={`${color} text-white w-12 h-12 rounded-lg flex items-center justify-center mb-3`}>
      {icon}
    </div>
    <p className="text-gray-600 text-sm mb-1">{label}</p>
    <p className="text-2xl font-bold text-gray-800">{value}</p>
  </div>
);

const NavButton = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
      active ? 'bg-indigo-100 text-indigo-700' : 'text-gray-700 hover:bg-gray-100'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

// Programs View
const ProgramsView = ({ programs, onRefresh, onStartWorkout }) => {
  const { user } = useAuth();
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isPublic: true,
    exercises: []
  });

  const createProgram = async () => {
    if (!formData.name || !formData.exercises || formData.exercises.length === 0) {
      alert('Please add a program name and at least one exercise');
      return;
    }
    
    const programId = `program_${user.uid}_${Date.now()}`;
    const program = {
      id: programId,
      userId: user.uid,
      ...formData,
      createdAt: new Date().toISOString()
    };
    
    await storage.set(programId, program);
    setShowCreate(false);
    setFormData({ name: '', description: '', isPublic: true, exercises: [] });
    onRefresh();
  };

  const deleteProgram = async (programId) => {
    await storage.delete(programId);
    onRefresh();
  };

  if (showCreate) {
    return <ProgramCreator formData={formData} setFormData={setFormData} onSave={createProgram} onCancel={() => setShowCreate(false)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">My Programs</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
        >
          <Plus className="w-5 h-5" />
          New Program
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {programs.map(program => (
          <div key={program.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-800">{program.name}</h3>
              {program.isPublic ? <Eye className="w-5 h-5 text-green-500" /> : <EyeOff className="w-5 h-5 text-gray-400" />}
            </div>
            <p className="text-gray-600 text-sm mb-4">{program.description}</p>
            <div className="flex items-center gap-2 mb-4">
              <Dumbbell className="w-4 h-4 text-indigo-600" />
              <span className="text-sm text-gray-600">
                {Array.isArray(program.exercises) ? program.exercises.length : 0} exercises
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onStartWorkout(program)}
                className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Start
              </button>
              <button
                onClick={() => deleteProgram(program.id)}
                className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {programs.length === 0 && (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Dumbbell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">No Programs Yet</h3>
          <p className="text-gray-600 mb-6">Create your first workout program to get started!</p>
        </div>
      )}
    </div>
  );
};

// Program Creator
const ProgramCreator = ({ formData, setFormData, onSave, onCancel }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExercises, setSelectedExercises] = useState(formData.exercises || []);

  const filteredExercises = EXERCISE_LIBRARY.filter(ex =>
    ex.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addExercise = (exercise) => {
    const newEx = {
      ...exercise,
      targetSets: 3,
      targetReps: '8-12',
      targetRPE: '7-8',
      notes: '',
      order: selectedExercises.length + 1
    };
    const updated = [...selectedExercises, newEx];
    setSelectedExercises(updated);
    setFormData({ ...formData, exercises: updated });
  };

  const removeExercise = (index) => {
    const updated = selectedExercises.filter((_, i) => i !== index);
    setSelectedExercises(updated);
    setFormData({ ...formData, exercises: updated });
  };

  const handleSave = () => {
    onSave();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Create Program</h1>
        <button onClick={onCancel} className="text-gray-600 hover:text-gray-800">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Program Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="e.g., Upper/Lower Split"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            rows="3"
            placeholder="Describe your program..."
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.isPublic}
            onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
            className="w-4 h-4"
          />
          <label className="text-sm text-gray-700">Make this program public</label>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Add Exercises</h2>
        <div className="mb-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="Search exercises..."
          />
        </div>
        <div className="max-h-64 overflow-y-auto space-y-2 mb-6">
          {filteredExercises.map(exercise => (
            <div key={exercise.id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50">
              <div>
                <h4 className="font-semibold text-gray-800">{exercise.name}</h4>
                <p className="text-sm text-gray-600">{exercise.muscleGroups.join(', ')}</p>
              </div>
              <button
                onClick={() => addExercise(exercise)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {selectedExercises.length > 0 && (
          <div>
            <h3 className="font-bold mb-3 text-gray-800">Selected Exercises ({selectedExercises.length})</h3>
            <div className="space-y-2">
              {selectedExercises.map((ex, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 bg-indigo-50 rounded-lg">
                  <span className="font-medium text-gray-800">{ex.name}</span>
                  <button
                    onClick={() => removeExercise(idx)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleSave}
          className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
          disabled={!formData.name || selectedExercises.length === 0}
        >
          Save Program
        </button>
        <button
          onClick={onCancel}
          className="px-6 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

// Workout View
const WorkoutView = ({ program, onComplete }) => {
  const { user } = useAuth();
  const [sets, setSets] = useState({});
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);

  // Ensure exercises is an array
  const exercises = Array.isArray(program.exercises) ? program.exercises : [];
  const currentExercise = exercises[currentExerciseIdx];

  // Handle case where no exercises exist
  if (!currentExercise) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">No Exercises Found</h2>
        <p className="text-gray-600 mb-4">This program doesn't have any exercises yet.</p>
        <button
          onClick={onComplete}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
        >
          Back to Programs
        </button>
      </div>
    );
  }

  const logSet = (exerciseId, setNum, data) => {
    const setId = `${exerciseId}_set_${setNum}`;
    setSets({
      ...sets,
      [setId]: {
        exerciseName: currentExercise.name,
        exerciseId,
        setNumber: setNum,
        ...data,
        completed: true,
        timestamp: new Date().toISOString()
      }
    });
  };

  const completeWorkout = async () => {
    const workoutId = `workout_${user.uid}_${Date.now()}`;
    const workout = {
      id: workoutId,
      userId: user.uid,
      programId: program.id,
      workoutDate: new Date().toISOString(),
      dayName: program.name,
      status: 'completed',
      sets,
      createdAt: new Date().toISOString()
    };
    await storage.set(workoutId, workout);
    onComplete();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{program.name}</h1>
        <p className="text-gray-600">Exercise {currentExerciseIdx + 1} of {exercises.length}</p>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">{currentExercise.name}</h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Target Sets</p>
            <p className="text-2xl font-bold text-blue-600">{currentExercise.targetSets}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Target Reps</p>
            <p className="text-2xl font-bold text-green-600">{currentExercise.targetReps}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Target RPE</p>
            <p className="text-2xl font-bold text-purple-600">{currentExercise.targetRPE}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Muscle Groups</p>
            <p className="text-sm font-bold text-orange-600">{currentExercise.muscleGroups.join(', ')}</p>
          </div>
        </div>

        <SetLogger
          exercise={currentExercise}
          onLogSet={logSet}
          completedSets={Object.keys(sets).filter(k => k.startsWith(currentExercise.id)).length}
        />

        <div className="flex gap-4 mt-6">
          {currentExerciseIdx > 0 && (
            <button
              onClick={() => setCurrentExerciseIdx(currentExerciseIdx - 1)}
              className="px-6 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition"
            >
              Previous
            </button>
          )}
          {currentExerciseIdx < exercises.length - 1 ? (
            <button
              onClick={() => setCurrentExerciseIdx(currentExerciseIdx + 1)}
              className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Next Exercise
            </button>
          ) : (
            <button
              onClick={completeWorkout}
              className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              Complete Workout
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Set Logger Component
const SetLogger = ({ exercise, onLogSet, completedSets }) => {
  const [currentSet, setCurrentSet] = useState(1);
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [rpe, setRpe] = useState('7');
  const [rir, setRir] = useState('3');

  const handleLogSet = () => {
    onLogSet(exercise.id, currentSet, {
      targetWeight: parseFloat(weight),
      actualWeight: parseFloat(weight),
      targetReps: parseInt(reps),
      actualReps: parseInt(reps),
      rpe: parseInt(rpe),
      rir: parseInt(rir)
    });
    setCurrentSet(currentSet + 1);
    setWeight('');
    setReps('');
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-800">Logging Set {currentSet}</h3>
      <div className="text-sm text-gray-600 mb-2">Completed: {completedSets} sets</div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Reps</label>
          <input
            type="number"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            placeholder="8"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">RPE (1-10)</label>
          <input
            type="number"
            min="1"
            max="10"
            value={rpe}
            onChange={(e) => setRpe(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">RIR (0-5)</label>
          <input
            type="number"
            min="0"
            max="5"
            value={rir}
            onChange={(e) => setRir(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <button
        onClick={handleLogSet}
        disabled={!weight || !reps}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <Check className="w-5 h-5" />
        Log Set {currentSet}
      </button>
    </div>
  );
};

// History View
const HistoryView = ({ workouts }) => {
  const [selectedWorkout, setSelectedWorkout] = useState(null);

  if (selectedWorkout) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSelectedWorkout(null)}
            className="text-indigo-600 hover:text-indigo-800 font-medium"
          >
            ← Back to History
          </button>
        </div>
        
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedWorkout.dayName}</h2>
          <p className="text-gray-600 mb-6">{new Date(selectedWorkout.workoutDate).toLocaleDateString()}</p>
          
          <div className="space-y-4">
            {Object.values(selectedWorkout.sets || {}).map((set, idx) => (
              <div key={idx} className="border rounded-lg p-4">
                <h4 className="font-bold text-gray-800 mb-2">{set.exerciseName} - Set {set.setNumber}</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <p className="text-sm text-gray-600">Weight</p>
                    <p className="font-semibold">{set.actualWeight} kg</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Reps</p>
                    <p className="font-semibold">{set.actualReps}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">RPE</p>
                    <p className="font-semibold">{set.rpe}/10</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">RIR</p>
                    <p className="font-semibold">{set.rir}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Workout History</h1>
      
      {workouts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">No Workouts Yet</h3>
          <p className="text-gray-600">Complete your first workout to see it here!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workouts.map(workout => (
            <div
              key={workout.id}
              onClick={() => setSelectedWorkout(workout)}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition cursor-pointer"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-2">{workout.dayName}</h3>
              <p className="text-gray-600 text-sm mb-4">{new Date(workout.workoutDate).toLocaleDateString()}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm text-gray-600">{Object.keys(workout.sets || {}).length} sets</span>
                </div>
                <span className="text-indigo-600 font-semibold text-sm">View Details →</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Profile View
const ProfileView = () => {
  const { user } = useAuth();
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Profile</h1>
      
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {user.displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{user.displayName}</h2>
            <p className="text-gray-600">{user.email}</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
            <textarea
              value={user.bio}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              rows="3"
              placeholder="Tell us about yourself..."
            />
          </div>
          
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={user.preferences.isProfilePublic}
              className="w-4 h-4"
            />
            <label className="text-sm text-gray-700">Make my profile public</label>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Units</label>
            <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500">
              <option value="kg">Kilograms (kg)</option>
              <option value="lbs">Pounds (lbs)</option>
            </select>
          </div>
          
          <button className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
            Save Changes
          </button>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Statistics</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Member Since</p>
            <p className="font-bold text-blue-600">{new Date(user.stats.joinedDate).toLocaleDateString()}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Total Workouts</p>
            <p className="font-bold text-green-600">{user.stats.totalWorkouts}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App
const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Dumbbell className="w-16 h-16 text-indigo-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading GymTracker...</p>
        </div>
      </div>
    );
  }

  return user ? <Dashboard /> : <LoginPage />;
};

// Root Component
const Root = () => (
  <AuthProvider>
    <App />
  </AuthProvider>
);

export default Root;