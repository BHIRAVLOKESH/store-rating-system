import React, { useState } from 'react';
import './Table.css';

const Table = ({ columns, data, onSort, emptyMessage = 'No data found' }) => {
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
        if (onSort) onSort(key, direction);
    };

    if (!data || data.length === 0) {
        return (
            <div className="empty-table">
                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📭</div>
                <h3>{emptyMessage}</h3>
            </div>
        );
    }

    return (
        <div className="table-container">
            <table className="table">
                <thead>
                    <tr>
                        {columns.map((col) => (
                            <th
                                key={col.key}
                                onClick={() => col.sortable && handleSort(col.key)}
                                style={{ cursor: col.sortable ? 'pointer' : 'default' }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    {col.label}
                                    {col.sortable && (
                                        <span className={`sort-icon ${sortConfig.key === col.key ? 'active' : ''}`}>
                                            {sortConfig.key === col.key
                                                ? (sortConfig.direction === 'asc' ? '↑' : '↓')
                                                : '↕'}
                                        </span>
                                    )}
                                </div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, i) => (
                        <tr key={row.id || i}>
                            {columns.map((col) => (
                                <td key={col.key}>
                                    {col.render ? col.render(row) : row[col.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Table;
