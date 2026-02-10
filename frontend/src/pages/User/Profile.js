import React, { useState } from 'react';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import '../Dashboard.css';

const Profile = () => {
    const { user } = useAuth();
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPasswords(prev => ({ ...prev, [name]: value }));
        setError('');
        setMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (passwords.newPassword !== passwords.confirmPassword) {
            setError('New passwords do not match');
            return;
        }

        try {
            setLoading(true);
            await authAPI.changePassword({
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword,
            });
            setMessage('Password updated successfully!');
            setPasswords({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });
        } catch (error) {
            setError(error.response?.data?.error || 'Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard">
            <div className="container">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Profile Settings</h1>
                    <p className="dashboard-subtitle">Manage your account preferences</p>
                </div>

                <div className="max-w-2xl mx-auto">
                    <div className="card glass-panel p-8">
                        <div className="mb-8">
                            <h3 className="text-xl font-bold mb-4">Account Information</h3>
                            <div className="grid grid-cols-2 gap-4 text-secondary">
                                <div className="font-bold">Name:</div>
                                <div>{user.name}</div>
                                <div className="font-bold">Email:</div>
                                <div>{user.email}</div>
                                <div className="font-bold">Role:</div>
                                <div className="badge badge-primary w-fit">{user.role}</div>
                                {user.address && (
                                    <>
                                        <div className="font-bold">Address:</div>
                                        <div>{user.address}</div>
                                    </>
                                )}
                            </div>
                        </div>

                        <hr className="border-tertiary my-8" />

                        <h3 className="text-xl font-bold mb-6">Change Password</h3>

                        {message && <div className="auth-success">{message}</div>}
                        {error && <div className="auth-error">{error}</div>}

                        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
                            <Input
                                label="Current Password"
                                type="password"
                                name="currentPassword"
                                value={passwords.currentPassword}
                                onChange={handleChange}
                                required
                            />
                            <Input
                                label="New Password"
                                type="password"
                                name="newPassword"
                                value={passwords.newPassword}
                                onChange={handleChange}
                                required
                                placeholder="8-16 chars, 1 uppercase, 1 special char"
                            />
                            <Input
                                label="Confirm New Password"
                                type="password"
                                name="confirmPassword"
                                value={passwords.confirmPassword}
                                onChange={handleChange}
                                required
                            />

                            <div className="mt-4">
                                <Button type="submit" fullWidth disabled={loading}>
                                    {loading ? 'Updating...' : 'Update Password'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
