import React, { useState, useEffect } from 'react';
import { storeAPI } from '../../services/api';
import Table from '../../components/Table/Table';
import Rating from '../../components/Rating/Rating';
import '../Dashboard.css';

const OwnerDashboard = () => {
    const [stats, setStats] = useState({
        totalRatings: 0,
        averageRating: 0,
        ratings: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStoreData();
    }, []);

    const fetchStoreData = async () => {
        try {
            const response = await storeAPI.getOwnerRatings();
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        { key: 'user_name', label: 'User Name', sortable: true },
        {
            key: 'rating',
            label: 'Rating',
            sortable: true,
            render: (row) => <Rating value={row.rating} readonly size="small" />
        },
        {
            key: 'created_at',
            label: 'Date',
            sortable: true,
            render: (row) => new Date(row.created_at).toLocaleDateString()
        }
    ];

    if (loading) {
        return <div className="spinner"></div>;
    }

    return (
        <div className="dashboard">
            <div className="container">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Store Owner Dashboard</h1>
                    <p className="dashboard-subtitle">Monitor your store's performance</p>
                </div>

                <div className="grid grid-cols-2">
                    <div className="stat-card">
                        <div className="stat-icon">⭐</div>
                        <div className="stat-value">{stats.averageRating}</div>
                        <div className="stat-label">Average Store Rating</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">👥</div>
                        <div className="stat-value">{stats.totalRatings}</div>
                        <div className="stat-label">Total Ratings Received</div>
                    </div>
                </div>

                <div className="dashboard-section mt-12">
                    <h3 className="section-title mb-6">Recent Ratings</h3>
                    <div className="card glass-panel">
                        <Table
                            columns={columns}
                            data={stats.ratings}
                            emptyMessage="No ratings received yet"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OwnerDashboard;
