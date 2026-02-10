import React, { useState, useEffect } from 'react';
import { storeAPI } from '../../services/api';
import Table from '../../components/Table/Table';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import Modal from '../../components/Modal/Modal';
import Rating from '../../components/Rating/Rating';
import '../Dashboard.css';

const AdminStores = () => {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        name: '',
        address: '',
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newStore, setNewStore] = useState({
        name: '',
        email: '',
        address: '',
        owner_email: '',
        owner_password: '',
    });
    const [error, setError] = useState('');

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

    const handleCreateStore = async (e) => {
        e.preventDefault();
        try {
            await storeAPI.create(newStore);
            setIsModalOpen(false);
            setNewStore({
                name: '',
                email: '',
                address: '',
                owner_email: '',
                owner_password: '',
            });
            fetchStores();
            setError('');
        } catch (error) {
            const errorMessage = error.response?.data?.error ||
                error.response?.data?.details?.map(d => d.message).join(', ') ||
                'Failed to create store';
            setError(errorMessage);
        }
    };

    const columns = [
        { key: 'name', label: 'Store Name', sortable: true },
        { key: 'email', label: 'Email', sortable: true },
        { key: 'address', label: 'Address', sortable: true },
        {
            key: 'average_rating',
            label: 'Rating',
            sortable: true,
            render: (row) => (
                <Rating value={parseFloat(row.average_rating)} readonly size="small" showValue />
            )
        },
        { key: 'total_ratings', label: 'Total Reviews', sortable: false }
    ];

    return (
        <div className="dashboard">
            <div className="container">
                <div className="dashboard-header flex justify-between items-center">
                    <div>
                        <h1 className="dashboard-title">Store Management</h1>
                        <p className="dashboard-subtitle">Manage stores and view ratings</p>
                    </div>
                    <Button onClick={() => setIsModalOpen(true)}>+ Add Store</Button>
                </div>

                <div className="dashboard-section">
                    <div className="filters">
                        <Input
                            name="name"
                            placeholder="Filter by Store Name"
                            value={filters.name}
                            onChange={handleFilterChange}
                        />
                        <Input
                            name="address"
                            placeholder="Filter by Address"
                            value={filters.address}
                            onChange={handleFilterChange}
                        />
                    </div>

                    <div className="card glass-panel">
                        <Table
                            columns={columns}
                            data={stores}
                            emptyMessage={loading ? 'Loading stores...' : 'No stores found'}
                        />
                    </div>
                </div>

                <Modal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    title="Add New Store"
                >
                    <form onSubmit={handleCreateStore} className="flex flex-col gap-2">
                        {error && <div className="auth-error">{error}</div>}

                        <p className="text-muted font-bold text-xs uppercase mb-1">Store Details</p>
                        <Input
                            label="Store Name"
                            name="name"
                            value={newStore.name}
                            onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                            required
                            placeholder="Store Name (20-60 chars)"
                        />
                        <Input
                            label="Store Email"
                            type="email"
                            name="email"
                            value={newStore.email}
                            onChange={(e) => setNewStore({ ...newStore, email: e.target.value })}
                            required
                            placeholder="Store Contact Email"
                        />
                        <Input
                            label="Store Address"
                            as="textarea"
                            name="address"
                            value={newStore.address}
                            onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
                            required
                            placeholder="Store Address (Max 400 chars)"
                        />

                        <hr className="border-tertiary my-4" />

                        <p className="text-muted font-bold text-xs uppercase mb-1">Store Owner Details</p>
                        <Input
                            label="Owner Email"
                            type="email"
                            name="owner_email"
                            value={newStore.owner_email}
                            onChange={(e) => setNewStore({ ...newStore, owner_email: e.target.value })}
                            required
                            placeholder="Owner's Login Email"
                        />
                        <Input
                            label="Owner Password"
                            type="password"
                            name="owner_password"
                            value={newStore.owner_password}
                            onChange={(e) => setNewStore({ ...newStore, owner_password: e.target.value })}
                            required
                            placeholder="Initial Password (8-16 chars, 1 Upper, 1 Special)"
                        />

                        <div className="flex gap-4 mt-6 justify-end">
                            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button type="submit">Create Store</Button>
                        </div>
                    </form>
                </Modal>
            </div>
        </div>
    );
};

export default AdminStores;
