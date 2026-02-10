import React, { useState, useEffect } from 'react';
import { storeAPI, ratingAPI } from '../../services/api';
import Card from '../../components/Card/Card';
import Input from '../../components/Input/Input';
import Rating from '../../components/Rating/Rating';
import Modal from '../../components/Modal/Modal';
import Button from '../../components/Button/Button';
import '../Dashboard.css';

const UserStores = () => {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        name: '',
        address: '',
    });
    const [ratingModal, setRatingModal] = useState({
        isOpen: false,
        storeId: null,
        storeName: '',
        currentRating: 0,
    });

    useEffect(() => {
        fetchStores();
    }, [filters]);

    const fetchStores = async () => {
        try {
            setLoading(true);
            const cleanedFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, v]) => v !== '')
            );
            const response = await storeAPI.getAll(cleanedFilters);
            setStores(response.data.stores);
        } catch (error) {
            console.error('Error fetching stores:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const openRatingModal = (store) => {
        setRatingModal({
            isOpen: true,
            storeId: store.id,
            storeName: store.name,
            currentRating: store.user_rating || 0,
        });
    };

    const handleSubmitRating = async (rating) => {
        try {
            await ratingAPI.submit({
                store_id: ratingModal.storeId,
                rating: rating,
            });
            setRatingModal({ ...ratingModal, isOpen: false });
            fetchStores(); // Refresh to update ratings
        } catch (error) {
            console.error('Error submitting rating:', error);
            alert('Failed to submit rating');
        }
    };

    return (
        <div className="dashboard">
            <div className="container">
                <div className="dashboard-header">
                    <h1 className="dashboard-title">Explore Stores</h1>
                    <p className="dashboard-subtitle">Find and rate your favorite stores</p>
                </div>

                <div className="filters">
                    <Input
                        name="name"
                        placeholder="Search by Store Name"
                        value={filters.name}
                        onChange={handleFilterChange}
                    />
                    <Input
                        name="address"
                        placeholder="Search by Address"
                        value={filters.address}
                        onChange={handleFilterChange}
                    />
                </div>

                {loading ? (
                    <div className="text-center"><div className="spinner"></div></div>
                ) : (
                    <div className="grid grid-cols-3">
                        {stores.length > 0 ? (
                            stores.map(store => (
                                <Card key={store.id} title={store.name} className="h-full">
                                    <div className="flex flex-col h-full gap-4">
                                        <div className="flex-grow">
                                            <p className="text-secondary mb-2">
                                                📍 {store.address}
                                            </p>
                                            <div className="mb-2">
                                                <span className="text-muted text-sm block mb-1">Overall Rating:</span>
                                                <Rating value={parseFloat(store.average_rating)} count={store.total_ratings} readonly showValue size="small" />
                                            </div>
                                        </div>

                                        <div className="card-footer">
                                            <span className="text-muted text-sm">
                                                {store.user_rating ? 'Your Rating:' : 'Rate this store:'}
                                            </span>
                                            <Button
                                                size="small"
                                                variant={store.user_rating ? "primary" : "secondary"}
                                                onClick={() => openRatingModal(store)}
                                            >
                                                {store.user_rating ? `${store.user_rating} ★` : 'Rate Now'}
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            ))
                        ) : (
                            <div className="empty-state">
                                <h3>No stores found matching your criteria</h3>
                                <p>Try adjusting your search filters.</p>
                            </div>
                        )}
                    </div>
                )}

                <Modal
                    isOpen={ratingModal.isOpen}
                    onClose={() => setRatingModal({ ...ratingModal, isOpen: false })}
                    title={`Rate ${ratingModal.storeName}`}
                >
                    <div className="text-center py-6">
                        <p className="text-secondary mb-4">
                            How was your experience with this store?
                        </p>
                        <div className="flex justify-center">
                            <Rating
                                value={ratingModal.currentRating}
                                onChange={handleSubmitRating}
                                size="large"
                            />
                        </div>
                        <p className="text-muted text-xs mt-6">
                            Click on a star to submit your rating
                        </p>
                    </div>
                </Modal>
            </div>
        </div>
    );
};

export default UserStores;
