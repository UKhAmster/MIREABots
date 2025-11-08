// src/components/EventsTab/FilterDrawer.jsx
import { useState } from 'react';
import { Button } from '@maxhub/max-ui';
import './FilterDrawer.css';

const FilterDrawer = ({ visible, onClose, filters, onApply }) => {
    const [startDate, setStartDate] = useState(filters.startDate || '');
    const [endDate, setEndDate] = useState(filters.endDate || '');

    const handleApply = () => {
        onApply({
            startDate: startDate || null,
            endDate: endDate || null,
        });
    };

    const handleReset = () => {
        setStartDate('');
        setEndDate('');
        onApply({ startDate: null, endDate: null });
    };

    if (!visible) return null;

    return (
        <div className="drawer-overlay" onClick={onClose}>
            <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
                <div className="drawer-header">
                    <h2>Фильтры</h2>
                    <button className="drawer-close" onClick={onClose}>✕</button>
                </div>

                <div className="drawer-body">
                    <div className="filter-group">
                        <label>Дата начала:</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="date-input"
                        />
                    </div>

                    <div className="filter-group">
                        <label>Дата окончания:</label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="date-input"
                        />
                    </div>
                </div>

                <div className="drawer-footer">
                    <Button
                        appearance="themed"
                        mode="secondary"
                        size="medium"
                        onClick={handleReset}
                    >
                        Сбросить
                    </Button>
                    <Button
                        appearance="themed"
                        mode="primary"
                        size="medium"
                        onClick={handleApply}
                    >
                        Применить
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default FilterDrawer;