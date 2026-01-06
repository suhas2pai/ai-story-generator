import React, { useState, useEffect } from 'react';
import StoryForm from '../components/StoryForm';
import StoryLibrary from '../components/StoryLibrary';
import AuthForm from '../components/AuthForm';
import { storyAPI } from '../services/api';
import { useStories } from '../hooks/useStories';
import { useAuth } from '../hooks/useAuth';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const StoryOptionsPage = ({ onStoryGenerated, onGoToAdmin }) => {
  const [formData, setFormData] = useState({ 
    theme: '', 
    age: '4-7', 
    length: 'short',
    tone: 'Whimsical',
    selectedCharacter: null
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showLibrary, setShowLibrary] = useState(false);
  
  const { user, isAuthenticated, logout } = useAuth();
  const { library, loading: libraryLoading, error: libraryError, deleteStory } = useStories();
  const [isAdmin, setIsAdmin] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const response = await storyAPI.generateStory(formData);
      onStoryGenerated(response.story, formData);
    } catch (err) {
      console.error('Generate story error:', err);
      setError(err.message || "Failed to generate story. Check if backend is running!");
    } finally {
      setLoading(false);
    }
  };

  const handleReadStory = (content) => {
    onStoryGenerated(content, { theme: 'Saved Story', age: 5, length: 'medium', tone: 'Whimsical' });
  };

  const handleAuthSuccess = (message) => {
    setError(null);
    console.log('Auth success:', message);
  };

  // Check if user has admin access
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!isAuthenticated) {
        setIsAdmin(false);
        return;
      }

      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch(`${API_BASE_URL}/admin/stats`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        setIsAdmin(response.ok);
      } catch (error) {
        setIsAdmin(false);
      }
    };

    checkAdminStatus();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-amber-50 p-4 md:p-10 font-sans text-gray-900">
        <header className="max-w-2xl mx-auto text-center mb-10">
          <h1 className="text-4xl font-bold text-indigo-900">StoryNook.AI</h1>
          <p className="text-gray-600 mt-2">Where every bedtime story finds a home.</p>
        </header>
        
        <main className="max-w-md mx-auto">
          <AuthForm onSuccess={handleAuthSuccess} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-amber-50 p-4 md:p-10 font-sans text-gray-900">
      <header className="max-w-2xl mx-auto text-center mb-10">
        <h1 className="text-4xl font-bold text-indigo-900">StoryNook.AI</h1>
        <p className="text-gray-600 mt-2">Where every bedtime story finds a home.</p>
        
        {/* User welcome and logout */}
        <div className="mt-4 flex justify-center items-center gap-4">
          <span className="text-indigo-700">
            Welcome back, {user?.name || user?.email}! 👋
          </span>
          {isAdmin && (
            <button 
              onClick={onGoToAdmin}
              className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              🛡️ Admin Dashboard
            </button>
          )}
          <button 
            onClick={logout}
            className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Sign Out
          </button>
        </div>
        
        {/* Navigation Pills */}
        <div className="mt-6 flex justify-center gap-4">
          <button 
            onClick={() => setShowLibrary(false)}
            className={`px-6 py-3 rounded-full font-bold transition-all ${
              !showLibrary 
                ? 'bg-indigo-600 text-white shadow-lg' 
                : 'bg-white text-indigo-600 border-2 border-indigo-200 hover:border-indigo-400'
            }`}
          >
            ✨ Create New Story
          </button>
          <button 
            onClick={() => setShowLibrary(true)}
            className={`px-6 py-3 rounded-full font-bold transition-all ${
              showLibrary 
                ? 'bg-indigo-600 text-white shadow-lg' 
                : 'bg-white text-indigo-600 border-2 border-indigo-200 hover:border-indigo-400'
            }`}
          >
            📚 My Library
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {!showLibrary ? (
          <div>
            <StoryForm 
              formData={formData}
              onFormChange={setFormData}
              onSubmit={handleGenerate}
              loading={loading}
            />
            
            <div className="mt-8 text-center">
              <p className="text-gray-600 text-sm">
                Fill out the form above and click "Generate Story" to create a magical tale!
              </p>
            </div>
          </div>
        ) : (
          <StoryLibrary
            library={library}
            loading={libraryLoading}
            error={libraryError}
            onDeleteStory={deleteStory}
            onReadStory={handleReadStory}
          />
        )}
      </main>
    </div>
  );
};

export default StoryOptionsPage;