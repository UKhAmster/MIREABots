// src/components/CalendarTab/GroupSearchModal.jsx
import { useState, useEffect } from 'react';
import { SearchInput, Spinner, Button } from '@maxhub/max-ui';
import { useGroups } from '../../hooks/useGroups';
import EmptyState from '../common/EmptyState';
import ErrorMessage from '../common/ErrorMessage';
import Checkbox from '../common/Checkbox';
import './GroupSearchModal.css';

const GroupSearchModal = ({ visible, onClose, onSave, embedded = false }) => {
    const [query, setQuery] = useState('');
    const [selectedGroups, setSelectedGroups] = useState([]);
    const { groups, loading, error, searchGroups, reset } = useGroups();

    useEffect(() => {
        if (query.length >= 2) {
            const timer = setTimeout(() => {
                searchGroups(query);
            }, 300);
            return () => clearTimeout(timer);
        } else {
            reset();
        }
    }, [query]);

    const toggleGroup = (group) => {
        setSelectedGroups(prev =>
            prev.find(g => g.id === group.id)
                ? prev.filter(g => g.id !== group.id)
                : [...prev, group]
        );
    };

    const handleSave = () => {
        onSave(selectedGroups);
        if (!embedded) {
            onClose();
        }
    };

    if (!visible && !embedded) return null;

    const content = (
        <div className="group-search-modal">
            <div className="search-section">
                <SearchInput
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Введите название группы (мин. 2 символа)..."
                />
            </div>

            <div className="search-results">
                {loading && (
                    <div className="loading-center">
                        <Spinner appearance="primary" size={24} />
                    </div>
                )}

                {error && <ErrorMessage message={error} onRetry={() => searchGroups(query)} />}

                {!loading && !error && groups.length === 0 && query.length >= 2 && (
                    <EmptyState
                        icon="🔍"
                        title="Группы не найдены"
                        description="Попробуйте изменить запрос"
                    />
                )}

                {!loading && !error && query.length < 2 && (
                    <EmptyState
                        icon="⌨️"
                        title="Начните вводить название"
                        description="Введите минимум 2 символа для поиска"
                    />
                )}

                {!loading && !error && groups.length > 0 && (
                    <div className="groups-list">
                        {groups.map(group => (
                            <div
                                key={group.id}
                                className={`group-item ${
                                    selectedGroups.find(g => g.id === group.id) ? 'selected' : ''
                                }`}
                                onClick={() => toggleGroup(group)}
                            >
                                <div className="group-info">
                                    <div className="group-name">{group.name}</div>
                                    <div className="group-faculty">{group.faculty || 'Факультет'}</div>
                                </div>
                                <Checkbox
                                    checked={!!selectedGroups.find(g => g.id === group.id)}
                                    onChange={() => toggleGroup(group)}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {selectedGroups.length > 0 && !embedded && (
                <div className="modal-footer">
                    <Button
                        appearance="themed"
                        mode="primary"
                        size="medium"
                        onClick={handleSave}
                    >
                        Добавить ({selectedGroups.length})
                    </Button>
                </div>
            )}
        </div>
    );

    if (embedded) {
        return content;
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Поиск групп</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                {content}
            </div>
        </div>
    );
};

export default GroupSearchModal;