// src/hooks/useEvents.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { eventsApi } from '../api/events';

export const useEvents = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const pageRef = useRef(1);
    const [filters, setFilters] = useState({
        startDate: null,
        endDate: null,
    });

    /**
     * Загрузить события
     * @param {boolean} loadMore - Загрузить ещё (для пагинации)
     */
    const fetchEvents = useCallback(async (loadMore = false) => {
        setLoading(true);
        setError(null);

        try {
            const currentPage = loadMore ? pageRef.current + 1 : 1;
            
            if (loadMore) {
                pageRef.current = currentPage;
                setPage(currentPage);
            } else {
                pageRef.current = 1;
                setPage(1);
            }

            let data;

            // Если есть фильтры - используем фильтрацию
            if (filters.startDate || filters.endDate) {
                data = await eventsApi.filter({
                    ...filters,
                    page: currentPage,
                    limit: 10
                });
            } else {
                // Иначе обычная пагинация
                data = await eventsApi.getAll(currentPage, 10);
            }

            if (loadMore) {
                setEvents(prev => [...prev, ...(data.events || [])]);
            } else {
                setEvents(data.events || []);
            }

            setHasMore(data.hasMore !== undefined ? data.hasMore : false);
        } catch (err) {
            setError('Ошибка загрузки событий');
            console.error('Fetch events error:', err);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    /**
     * Получить детали события
     * @param {number|string} eventId - ID события
     */
    const getEventDetails = async (eventId) => {
        try {
            const data = await eventsApi.getById(eventId);
            return data;
        } catch (err) {
            console.error('Get event details error:', err);
            throw err;
        }
    };

    /**
     * Применить фильтры
     * @param {Object} newFilters - Новые фильтры
     */
    const applyFilters = (newFilters) => {
        setFilters(newFilters);
        pageRef.current = 1;
        setPage(1);
    };

    /**
     * Сбросить фильтры
     */
    const resetFilters = () => {
        setFilters({
            startDate: null,
            endDate: null,
        });
        pageRef.current = 1;
        setPage(1);
    };

    /**
     * Загрузить больше событий
     */
    const loadMore = () => {
        if (!loading && hasMore) {
            fetchEvents(true);
        }
    };

    /**
     * Обновить список событий
     */
    const refresh = () => {
        fetchEvents(false);
    };

    // Загружаем события при изменении фильтров
    useEffect(() => {
        fetchEvents(false);
    }, [fetchEvents]);

    return {
        events,
        loading,
        error,
        hasMore,
        filters,
        applyFilters,
        resetFilters,
        loadMore,
        refresh,
        getEventDetails,
    };
};