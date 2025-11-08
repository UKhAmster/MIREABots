// src/components/EventsTab/EventsTab.jsx
import { useState } from 'react';
import { Spinner } from '@maxhub/max-ui';
import Button from '../common/Button';
import { useEvents } from '../../hooks/useEvents';
import EventCard from './EventCard';
import EventModal from './EventModal';
import DateRangeFilter from './DateRangeFilter';
import EmptyState from '../common/EmptyState';
import ErrorMessage from '../common/ErrorMessage';
import './EventsTab.css';

const EventsTab = () => {
    const { events, loading, error, hasMore, filters, applyFilters, loadMore, refresh } = useEvents();
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [showEventModal, setShowEventModal] = useState(false);
    const [showDateRangeFilter, setShowDateRangeFilter] = useState(false);

    const handleEventClick = (event) => {
        setSelectedEvent(event);
        setShowEventModal(true);
    };

    const handleApplyFilters = (newFilters) => {
        applyFilters(newFilters);
    };

    return (
        <div className="events-tab">
            {/* Заголовок с фильтром */}
            <div className="events-header">
                <h2>✨ События</h2>
                <Button
                    mode="secondary"
                    size="small"
                    onClick={() => setShowDateRangeFilter(true)}
                >
                    📅 Фильтр по датам
                </Button>
            </div>

            {/* Активные фильтры */}
            {(filters.startDate || filters.endDate) && (
                <div className="active-filters">
                    <span className="filter-label">Фильтры активны:</span>
                    {filters.startDate && (
                        <span className="filter-tag">
              От: {new Date(filters.startDate).toLocaleDateString('ru-RU')}
            </span>
                    )}
                    {filters.endDate && (
                        <span className="filter-tag">
              До: {new Date(filters.endDate).toLocaleDateString('ru-RU')}
            </span>
                    )}
                    <button
                        className="filter-reset"
                        onClick={() => applyFilters({ startDate: null, endDate: null })}
                    >
                        ✕ Сбросить
                    </button>
                </div>
            )}

            {/* Ошибка */}
            {error && <ErrorMessage message={error} onRetry={refresh} />}

            {/* Список событий */}
            <div className="events-list">
                {!error && events.length === 0 && !loading && (
                    <EmptyState
                        icon="🎉"
                        title="Событий не найдено"
                        description="Попробуйте изменить фильтры или зайдите позже"
                    />
                )}

                {events.map(event => (
                    <EventCard
                        key={event.id}
                        event={event}
                        onClick={() => handleEventClick(event)}
                    />
                ))}

                {/* Индикатор загрузки */}
                {loading && (
                    <div className="loading-center">
                        <Spinner appearance="primary" size={24} />
                    </div>
                )}

                {/* Кнопка "Загрузить ещё" */}
                {!loading && hasMore && events.length > 0 && (
                    <div className="load-more-section">
                        <Button
                            mode="secondary"
                            size="large"
                            onClick={loadMore}
                        >
                            Загрузить ещё
                        </Button>
                    </div>
                )}
            </div>

            {/* Модалка события */}
            {showEventModal && selectedEvent && (
                <EventModal
                    event={selectedEvent}
                    visible={showEventModal}
                    onClose={() => {
                        setShowEventModal(false);
                        setSelectedEvent(null);
                    }}
                />
            )}

            {/* Фильтр по диапазону дат */}
            <DateRangeFilter
                visible={showDateRangeFilter}
                onClose={() => setShowDateRangeFilter(false)}
                filters={filters}
                onApply={handleApplyFilters}
            />
        </div>
    );
};

export default EventsTab;