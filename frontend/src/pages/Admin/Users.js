import React, { useState, useEffect } from 'react';
import { userAPI } from '../../services/api';
import Table from '../../components/Table/Table';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import Modal from '../../components/Modal/Modal';
import '../Dashboard.css';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        name: '',
        email: '',
        address: '',
        role: '',
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newUser, setNewUser] = useState({
        name: '',
        email: '',
        password: '',
        address: '',
        role: 'user',
    });
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
    }, [filters]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const cleanedFilters = Object.fromEntries(
                Object.entries(filters).filter(([_, v]) => v !== '')
            );
            const response = await userAPI.getAll(cleanedFilters);
            setUsers(response.data.users);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            await userAPI.create(newUser);
            setIsModalOpen(false);
            setNewUser({
                name: '',
                email: '',
                password: '',
                address: '',
                role: 'user',
            });
            fetchUsers();
            setError('');
        } catch (error) {
            const errorMessage = error.response?.data?.error ||
                error.response?.data?.details?.map(d => d.message).join(', ') ||
                'Failed to create user';
            setError(errorMessage);
        }
    };

    const columns = [
        { key: 'name', label: 'Name', sortable: true },
        { key: 'email', label: 'Email', sortable: true },
        { key: 'role', label: 'Role', sortable: true, render: (row) => row.role.replace('_', ' ').toUpperCase() },
        { key: 'address', label: 'Address', sortable: true },
        {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {row.role === 'admin' ? '(System Admin)' : 'View Details'}
                </span>
            )
        }
    ];

    return (
        <div className="dashboard">
            <div className="container">
                <div className="dashboard-header flex justify-between items-center">
                    <div>
                        <h1 className="dashboard-title">User Management</h1>
                        <p className="dashboard-subtitle">View and manage system users</p>
                    </div>
                    <Button onClick={() => setIsModalOpen(true)}>+ Add User</Button>
                </div>

                <div className="dashboard-section">
                    <div className="filters">
                        <Input
                            name="name"
                            placeholder="Filter by Name"
                            value={filters.name}
                            onChange={handleFilterChange}
                        />
                        <Input
                            name="email"
                            placeholder="Filter by Email"
                            value={filters.email}
                            onChange={handleFilterChange}
                        />
                        <Input
                            name="role"
                            as="select"
                            value={filters.role}
                            onChange={handleFilterChange}
                            options={[
                                { value: 'admin', label: 'Admin' },
                                { value: 'user', label: 'User' },
                                { value: 'store_owner', label: 'Store Owner' },
                            ]}
                            placeholder="All Roles"
                        />
                    </div>

                    <div className="card glass-panel">
                        <Table
                            columns={columns}
                            data={users}
                            emptyMessage={loading ? 'Loading users...' : 'No users found'}
                        />
                    </div>
                </div>

                <Modal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    title="Add New User"
                >
                    <form onSubmit={handleCreateUser} className="flex flex-col gap-2">
                        {error && <div className="auth-error">{error}</div>}

                        <Input
                            label="Name"
                            name="name"
                            value={newUser.name}
                            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                            required
                            placeholder="Full Name (20-60 chars)"
                        />
                        <Input
                            label="Email"
                            type="email"
                            name="email"
                            value={newUser.email}
                            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                            required
                            placeholder="Email Address"
                        />
                        <Input
                            label="Password"
                            type="password"
                            name="password"
                            value={newUser.password}
                            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                            required
                            placeholder="Password (8-16 chars, 1 Upper, 1 Special)"
                        />
                        <Input
                            label="Role"
                            as="select"
                            name="role"
                            value={newUser.role}
                            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                            options={[
                                { value: 'admin', label: 'Admin' },
                                { value: 'user', label: 'User' },
                                { value: 'store_owner', label: 'Store Owner' },
                            ]}
                            required
                        />
                        <Input
                            label="Address"
                            as="textarea"
                            name="address"
                            value={newUser.address}
                            onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
                            placeholder="Address (Max 400 chars)"
                        />

                        <div className="flex gap-4 mt-6 justify-end">
                            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button type="submit">Create User</Button>
                        </div>
                    </form>
                </Modal>
            </div>
        </div>
    );
};

export default AdminUsers;
