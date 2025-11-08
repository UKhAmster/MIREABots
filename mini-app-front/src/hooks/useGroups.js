// src/hooks/useGroups.js
import { useState, useCallback } from 'react';
import { groupsApi } from '../api/groups';

export const useGroups = () => {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Поиск групп
     * @param {string} query - Поисковый запрос
     */
    const searchGroups = useCallback(async (query) => {
        if (!query || query.trim().length < 2) {
            setGroups([]);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const data = await groupsApi.search(query);
            setGroups(data.groups || []);
        } catch (err) {
            setError('Ошибка поиска групп');
            console.error('Search groups error:', err);
            setGroups([]);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Получить все группы
     */
    const fetchAllGroups = async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await groupsApi.getAll();
            setGroups(data.groups || []);
        } catch (err) {
            setError('Ошибка загрузки групп');
            console.error('Fetch groups error:', err);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Получить расписание группы
     * @param {number|string} groupId - ID группы
     * @param {Object} params - Параметры
     */
    const getGroupSchedule = useCallback(async (groupId, params = {}) => {
        // Не устанавливаем loading здесь, так как это может вызвать проблемы
        // при множественных вызовах. Загрузка управляется в компонентах.
        try {
            const data = await groupsApi.getSchedule(groupId, params);
            return data;
        } catch (err) {
            console.error('Fetch schedule error:', err);
            throw err;
        }
    }, []);

    /**
     * Сбросить состояние
     */
    const reset = useCallback(() => {
        setGroups([]);
        setError(null);
    }, []);

    return {
        groups,
        loading,
        error,
        searchGroups,
        fetchAllGroups,
        getGroupSchedule,
        reset,
    };
};