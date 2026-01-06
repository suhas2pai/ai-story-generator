import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const AuthForm = ({ onSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const { login, register } = useAuth();

    const handleInputChange = (field, value) => {
        setFormData({ ...formData, [field]: value });
        setError(''); // Clear error when user starts typing
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            let result;
            if (isLogin) {
                result = await login(formData.email, formData.password);
            } else {
                result = await register(formData.email, formData.password, formData.name);
            }

            if (result.success) {
                onSuccess?.(result.message);
            } else {
                setError(result.error);
            }
        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setError('');
        setFormData({ email: '', password: '', name: '' });
    };

    return (
        <div className="max-w-md mx-auto">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-xl border-t-4 border-indigo-500">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-indigo-900">
                        {isLogin ? '👋 Welcome Back!' : '🎉 Join StoryNook.AI'}
                    </h2>
                    <p className="text-gray-600 mt-2">
                        {isLogin 
                            ? 'Sign in to access your saved stories and characters'
                            : 'Create your account to save stories and characters'
                        }
                    </p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <div className="space-y-4">
                    {!isLogin && (
                        <div>
                            <label className="block font-bold mb-2 text-indigo-900">
                                Name (Optional)
                            </label>
                            <input 
                                type="text"
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                                placeholder="Your name"
                                value={formData.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                            />
                        </div>
                    )}

                    <div>
                        <label className="block font-bold mb-2 text-indigo-900">
                            Email Address *
                        </label>
                        <input 
                            type="email"
                            required
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                            placeholder="your-email@example.com"
                            value={formData.email}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block font-bold mb-2 text-indigo-900">
                            Password *
                        </label>
                        <input 
                            type="password"
                            required
                            minLength={6}
                            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
                            placeholder={isLogin ? "Enter your password" : "Choose a password (min 6 characters)"}
                            value={formData.password}
                            onChange={(e) => handleInputChange('password', e.target.value)}
                        />
                    </div>
                </div>

                <button 
                    type="submit" 
                    disabled={loading || !formData.email || !formData.password}
                    className="w-full mt-6 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <span className="flex items-center justify-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            {isLogin ? 'Signing In...' : 'Creating Account...'}
                        </span>
                    ) : (
                        isLogin ? 'Sign In' : 'Create Account'
                    )}
                </button>

                <div className="mt-6 text-center">
                    <p className="text-gray-600 text-sm">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button 
                            type="button"
                            onClick={toggleMode}
                            className="text-indigo-600 font-semibold hover:underline"
                        >
                            {isLogin ? 'Sign Up' : 'Sign In'}
                        </button>
                    </p>
                </div>

                {!isLogin && (
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-xs text-blue-700">
                            🔒 Your data is securely stored and never shared. 
                            You can delete your account at any time.
                        </p>
                    </div>
                )}
            </form>
        </div>
    );
};

export default AuthForm;