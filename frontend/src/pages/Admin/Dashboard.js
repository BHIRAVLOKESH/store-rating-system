import React, { useState, useEffect } from 'react';
import { userAPI } from '../../services/api';
import Card from '../../components/Card/Card';
import '../Dashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalStores: 0,
        totalRatings: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await userAPI.getDashboardStats();
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="spinner"></div>;
    }

    return (
        <div className="dashboard">
            <div className="container">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Admin Dashboard</h1>
                    <p className="dashboard-subtitle">Welcome back! Here's an overview of your system.</p>
                </div>

                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon">👥</div>
                        <div className="stat-value">{stats.totalUsers}</div>
                        <div className="stat-label">Total Users</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">🏪</div>
                        <div className="stat-value">{stats.totalStores}</div>
                        <div className="stat-label">Total Stores</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">⭐</div>
                        <div className="stat-value">{stats.totalRatings}</div>
                        <div className="stat-label">Total Ratings</div>
                    </div>
                </div>

                <div className="dashboard-section">
                    <Card title="Quick Actions">
                        <p className="text-secondary mb-4">
                            Manage your platform from the navigation menu above.
                        </p>
                        <ul className="text-secondary pl-6 flex flex-col gap-2">
                            <li>View and manage all users</li>
                            <li>Add new stores and administrators</li>
                            <li>Monitor store ratings and reviews</li>
                            <li>Apply filters and sorting to find specific data</li>
                        </ul>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
