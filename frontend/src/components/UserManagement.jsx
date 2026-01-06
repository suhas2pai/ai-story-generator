import React, { useState, useEffect } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showUserDetails, setShowUserDetails] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${API_BASE_URL}/admin/users`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch users');
            }

            const data = await response.json();
            setUsers(data.users);
        } catch (err) {
            console.error('Error fetching users:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserDetails = async (userId) => {
        try {
            setActionLoading(true);
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch user details');
            }

            const data = await response.json();
            setSelectedUser(data.userDetails);
            setShowUserDetails(true);
        } catch (err) {
            console.error('Error fetching user details:', err);
            alert('Failed to fetch user details: ' + err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const resetUserPassword = async (userId, userEmail) => {
        if (!confirm(`Reset password for ${userEmail}? This will generate a reset token.`)) {
            return;
        }

        try {
            setActionLoading(true);
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/reset-password`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to reset password');
            }

            const data = await response.json();
            alert(`Password reset token generated for ${userEmail}.\n\nIn production, this would be sent via email.\n\nToken: ${data.resetToken}`);
        } catch (err) {
            console.error('Error resetting password:', err);
            alert('Failed to reset password: ' + err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const toggleAdminStatus = async (userId, currentStatus, userEmail) => {
        const action = currentStatus ? 'remove admin access from' : 'grant admin access to';
        if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)} ${userEmail}?`)) {
            return;
        }

        try {
            setActionLoading(true);
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/admin-status`, {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ isAdmin: !currentStatus })
            });

            if (!response.ok) {
                throw new Error('Failed to update admin status');
            }

            // Refresh users list
            fetchUsers();
            alert(`Successfully ${currentStatus ? 'removed admin access from' : 'granted admin access to'} ${userEmail}`);
        } catch (err) {
            console.error('Error updating admin status:', err);
            alert('Failed to update admin status: ' + err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const deleteUser = async (userId, userEmail) => {
        if (!confirm(`DELETE USER ACCOUNT for ${userEmail}?\n\nThis will permanently delete:\n- User account\n- All their stories\n- All their characters\n\nThis action cannot be undone!`)) {
            return;
        }

        if (!confirm(`Are you absolutely sure you want to delete ${userEmail}? Type 'DELETE' in the next prompt to confirm.`)) {
            return;
        }

        const confirmation = prompt('Type "DELETE" to confirm permanent deletion:');
        if (confirmation !== 'DELETE') {
            alert('Deletion cancelled - confirmation text did not match.');
            return;
        }

        try {
            setActionLoading(true);
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to delete user');
            }

            // Refresh users list
            fetchUsers();
            alert(`User account ${userEmail} has been permanently deleted.`);
        } catch (err) {
            console.error('Error deleting user:', err);
            alert('Failed to delete user: ' + err.message);
        } finally {
            setActionLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading users...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <div className="text-red-500 text-4xl mb-4">⚠️</div>
                <p className="text-red-700 font-medium">Error loading users</p>
                <p className="text-red-600 text-sm mt-2">{error}</p>
                <button 
                    onClick={fetchUsers}
                    className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
                    <p className="text-gray-600">Manage user accounts and permissions</p>
                </div>
                <button 
                    onClick={fetchUsers}
                    disabled={actionLoading}
                    className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition-colors disabled:bg-gray-400"
                >
                    🔄 Refresh
                </button>
            </div>

            {/* Users Table */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                User
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Stories
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Characters
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Joined
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Admin
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div>
                                        <div className="text-sm font-medium text-gray-900">
                                            {user.name || 'Unnamed User'}
                                        </div>
                                        <div className="text-sm text-gray-500">{user.email}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {user.story_count}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {user.character_count}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {formatDate(user.created_at)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        user.is_admin 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-gray-100 text-gray-800'
                                    }`}>
                                        {user.is_admin ? 'Admin' : 'User'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                    <button
                                        onClick={() => fetchUserDetails(user.id)}
                                        disabled={actionLoading}
                                        className="text-indigo-600 hover:text-indigo-900 disabled:text-gray-400"
                                    >
                                        👁️ View
                                    </button>
                                    <button
                                        onClick={() => resetUserPassword(user.id, user.email)}
                                        disabled={actionLoading}
                                        className="text-yellow-600 hover:text-yellow-900 disabled:text-gray-400"
                                    >
                                        🔑 Reset PWD
                                    </button>
                                    <button
                                        onClick={() => toggleAdminStatus(user.id, user.is_admin, user.email)}
                                        disabled={actionLoading}
                                        className="text-blue-600 hover:text-blue-900 disabled:text-gray-400"
                                    >
                                        {user.is_admin ? '⬇️ Remove Admin' : '⬆️ Make Admin'}
                                    </button>
                                    <button
                                        onClick={() => deleteUser(user.id, user.email)}
                                        disabled={actionLoading}
                                        className="text-red-600 hover:text-red-900 disabled:text-gray-400"
                                    >
                                        🗑️ Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {users.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-gray-400 text-4xl mb-4">👥</div>
                        <p className="text-gray-500">No users found</p>
                    </div>
                )}
            </div>

            {/* User Details Modal */}
            {showUserDetails && selectedUser && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                    <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
                        <div className="mt-3">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-900">
                                    User Details: {selectedUser.user.name || selectedUser.user.email}
                                </h3>
                                <button
                                    onClick={() => setShowUserDetails(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* User Info */}
                                <div className="bg-gray-50 p-4 rounded">
                                    <h4 className="font-semibold mb-3">Account Information</h4>
                                    <div className="space-y-2 text-sm">
                                        <div><strong>Email:</strong> {selectedUser.user.email}</div>
                                        <div><strong>Name:</strong> {selectedUser.user.name || 'Not provided'}</div>
                                        <div><strong>Admin:</strong> {selectedUser.user.is_admin ? 'Yes' : 'No'}</div>
                                        <div><strong>Joined:</strong> {formatDate(selectedUser.user.created_at)}</div>
                                    </div>
                                </div>

                                {/* Statistics */}
                                <div className="bg-gray-50 p-4 rounded">
                                    <h4 className="font-semibold mb-3">Activity Statistics</h4>
                                    <div className="space-y-2 text-sm">
                                        <div><strong>Total Stories:</strong> {selectedUser.stats.totalStories}</div>
                                        <div><strong>Total Characters:</strong> {selectedUser.stats.totalCharacters}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Stories */}
                            <div className="mt-6">
                                <h4 className="font-semibold mb-3">Recent Stories ({selectedUser.stories.length})</h4>
                                <div className="max-h-40 overflow-y-auto">
                                    {selectedUser.stories.length > 0 ? (
                                        <div className="space-y-2">
                                            {selectedUser.stories.slice(0, 5).map((story) => (
                                                <div key={story.id} className="bg-gray-50 p-2 rounded text-sm">
                                                    <div className="font-medium">{story.title || 'Untitled Story'}</div>
                                                    <div className="text-gray-600">
                                                        Theme: {story.theme} • Age: {story.age} • {formatDate(story.created_at)}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 text-sm">No stories created yet</p>
                                    )}
                                </div>
                            </div>

                            {/* Characters */}
                            <div className="mt-6">
                                <h4 className="font-semibold mb-3">Characters ({selectedUser.characters.length})</h4>
                                <div className="max-h-40 overflow-y-auto">
                                    {selectedUser.characters.length > 0 ? (
                                        <div className="space-y-2">
                                            {selectedUser.characters.slice(0, 5).map((character) => (
                                                <div key={character.id} className="bg-gray-50 p-2 rounded text-sm">
                                                    <div className="font-medium">{character.name}</div>
                                                    <div className="text-gray-600">
                                                        {character.description} • {formatDate(character.created_at)}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500 text-sm">No characters created yet</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;