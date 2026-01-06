import React, { useState, useEffect, createContext, useContext } from 'react';

const AuthContext = createContext(null);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('auth_token'));
    const [loading, setLoading] = useState(true);

    // API request helper with authentication
    const apiRequest = async (endpoint, options = {}) => {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
            },
            ...options,
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error(`API request failed: ${endpoint}`, error);
            throw error;
        }
    };

    // Login function
    const login = async (email, password) => {
        try {
            const response = await apiRequest('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });

            if (response.success) {
                setToken(response.token);
                setUser(response.user);
                localStorage.setItem('auth_token', response.token);
                return { success: true, message: response.message };
            } else {
                throw new Error(response.error);
            }
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    // Register function
    const register = async (email, password, name) => {
        try {
            const response = await apiRequest('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ email, password, name }),
            });

            if (response.success) {
                setToken(response.token);
                setUser(response.user);
                localStorage.setItem('auth_token', response.token);
                return { success: true, message: response.message };
            } else {
                throw new Error(response.error);
            }
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    // Logout function
    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('auth_token');
    };

    // Check if user is authenticated on app load
    useEffect(() => {
        const checkAuth = async () => {
            if (token) {
                try {
                    const response = await apiRequest('/auth/me');
                    if (response.success) {
                        setUser(response.user);
                    } else {
                        // Invalid token, clear it
                        logout();
                    }
                } catch (error) {
                    console.error('Auth check failed:', error);
                    logout();
                }
            }
            setLoading(false);
        };

        checkAuth();
    }, [token]);

    const value = {
        user,
        token,
        loading,
        login,
        register,
        logout,
        apiRequest,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};