// src/api/groups.js
import { apiClient, isMockMode } from './client';
import { ENDPOINTS } from './endpoints';
import { mockGroupsApi } from './mockApi';

// Выбираем API в зависимости от режима
const groupsApiImpl = isMockMode ? mockGroupsApi : {
    async search(query) {
        return apiClient.get(ENDPOINTS.GROUPS_SEARCH, { q: query });
    },

    async getAll() {
        return apiClient.get(ENDPOINTS.GROUPS);
    },

    async getById(groupId) {
        return apiClient.get(ENDPOINTS.GROUP_DETAIL(groupId));
    },

    async getSchedule(groupId, params = {}) {
        return apiClient.get(ENDPOINTS.GROUP_SCHEDULE(groupId), params);
    },
};

export const groupsApi = {
    /**
     * Поиск групп по запросу
     * @param {string} query - Поисковый запрос
     * @returns {Promise<{groups: Array}>}
     */
    async search(query) {
        return groupsApiImpl.search(query);
    },

    /**
     * Получить все группы
     * @returns {Promise<{groups: Array}>}
     */
    async getAll() {
        return groupsApiImpl.getAll();
    },

    /**
     * Получить информацию о группе
     * @param {number|string} groupId - ID группы
     * @returns {Promise<Object>}
     */
    async getById(groupId) {
        return groupsApiImpl.getById(groupId);
    },

    /**
     * Получить расписание группы
     * @param {number|string} groupId - ID группы
     * @param {Object} params - Параметры (date, week, etc.)
     * @returns {Promise<Object>}
     */
    async getSchedule(groupId, params = {}) {
        return groupsApiImpl.getSchedule(groupId, params);
    },
};