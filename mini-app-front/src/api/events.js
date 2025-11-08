// src/api/events.js
import { apiClient, isMockMode } from './client';
import { ENDPOINTS } from './endpoints';
import { mockEventsApi } from './mockApi';

// Выбираем API в зависимости от режима
const eventsApiImpl = isMockMode ? mockEventsApi : {
    async getAll(page = 1, limit = 10) {
        return apiClient.get(ENDPOINTS.EVENTS, { page, limit });
    },

    async filter(filters) {
        return apiClient.get(ENDPOINTS.EVENTS_FILTER, filters);
    },

    async getById(eventId) {
        return apiClient.get(ENDPOINTS.EVENT_DETAIL(eventId));
    },
};

export const eventsApi = {
    /**
     * Получить список событий с пагинацией
     * @param {number} page - Номер страницы
     * @param {number} limit - Количество на странице
     * @returns {Promise<{events: Array, hasMore: boolean, total: number}>}
     */
    async getAll(page = 1, limit = 10) {
        return eventsApiImpl.getAll(page, limit);
    },

    /**
     * Получить события с фильтрами
     * @param {Object} filters - Фильтры (startDate, endDate, category, etc.)
     * @returns {Promise<{events: Array, hasMore: boolean}>}
     */
    async filter(filters) {
        return eventsApiImpl.filter(filters);
    },

    /**
     * Получить детальную информацию о событии
     * @param {number|string} eventId - ID события
     * @returns {Promise<Object>}
     */
    async getById(eventId) {
        return eventsApiImpl.getById(eventId);
    },
};