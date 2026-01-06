import React, { useState, useEffect } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${API_BASE_URL}/admin/stats`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch statistics');
            }

            const data = await response.json();
            setStats(data.stats);
        } catch (err) {
            console.error('Error fetching stats:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading statistics...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <div className="text-red-500 text-4xl mb-4">⚠️</div>
                <p className="text-red-700 font-medium">Error loading dashboard</p>
                <p className="text-red-600 text-sm mt-2">{error}</p>
                <button 
                    onClick={fetchStats}
                    className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white">
                <h2 className="text-2xl font-bold mb-2">Welcome to Admin Dashboard</h2>
                <p className="text-indigo-100">Monitor platform activity and manage users</p>
            </div>

            {/* Statistics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Total Users */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">👥</div>
                        <div>
                            <h3 className="text-sm font-medium text-gray-500">Total Users</h3>
                            <p className="text-2xl font-bold text-gray-900">{stats?.totalUsers || 0}</p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-600">
                        <span className="text-green-600 font-medium">+{stats?.recentUsers || 0}</span> new this week
                    </div>
                </div>

                {/* Total Stories */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">📚</div>
                        <div>
                            <h3 className="text-sm font-medium text-gray-500">Total Stories</h3>
                            <p className="text-2xl font-bold text-gray-900">{stats?.totalStories || 0}</p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-600">
                        <span className="text-green-600 font-medium">+{stats?.recentStories || 0}</span> new this week
                    </div>
                </div>

                {/* Total Characters */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">🎭</div>
                        <div>
                            <h3 className="text-sm font-medium text-gray-500">Total Characters</h3>
                            <p className="text-2xl font-bold text-gray-900">{stats?.totalCharacters || 0}</p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-600">
                        Created by users
                    </div>
                </div>

                {/* Admin Users */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">🛡️</div>
                        <div>
                            <h3 className="text-sm font-medium text-gray-500">Admin Users</h3>
                            <p className="text-2xl font-bold text-gray-900">{stats?.adminUsers || 0}</p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-600">
                        Platform administrators
                    </div>
                </div>

                {/* Activity Score */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">⚡</div>
                        <div>
                            <h3 className="text-sm font-medium text-gray-500">Weekly Activity</h3>
                            <p className="text-2xl font-bold text-gray-900">
                                {((stats?.recentUsers || 0) + (stats?.recentStories || 0))}
                            </p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-600">
                        Combined new users + stories
                    </div>
                </div>

                {/* Platform Health */}
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                        <div className="text-3xl mr-4">💚</div>
                        <div>
                            <h3 className="text-sm font-medium text-gray-500">Platform Health</h3>
                            <p className="text-2xl font-bold text-green-600">Healthy</p>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-600">
                        All systems operational
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button className="bg-indigo-50 text-indigo-700 p-4 rounded-lg hover:bg-indigo-100 transition-colors text-left">
                        <div className="font-medium">📊 View Reports</div>
                        <div className="text-sm text-indigo-600">Detailed analytics</div>
                    </button>
                    <button className="bg-green-50 text-green-700 p-4 rounded-lg hover:bg-green-100 transition-colors text-left">
                        <div className="font-medium">👤 User Management</div>
                        <div className="text-sm text-green-600">Manage accounts</div>
                    </button>
                    <button 
                        onClick={fetchStats}
                        className="bg-gray-50 text-gray-700 p-4 rounded-lg hover:bg-gray-100 transition-colors text-left"
                    >
                        <div className="font-medium">🔄 Refresh Data</div>
                        <div className="text-sm text-gray-600">Update statistics</div>
                    </button>
                </div>
            </div>

            {/* Recent Activity Summary */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Summary</h3>
                <div className="prose text-gray-600">
                    <p>
                        The StoryNook.AI platform currently serves <strong>{stats?.totalUsers || 0}</strong> users who have 
                        created <strong>{stats?.totalStories || 0}</strong> stories and <strong>{stats?.totalCharacters || 0}</strong> characters.
                    </p>
                    <p className="mt-3">
                        This week saw <strong>{stats?.recentUsers || 0}</strong> new user registrations and 
                        <strong> {stats?.recentStories || 0}</strong> new stories generated, showing {
                            (stats?.recentUsers || 0) > 0 || (stats?.recentStories || 0) > 0 ? 'active growth' : 'steady usage'
                        }.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;