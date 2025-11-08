// src/api/schedules.js
import { apiClient, isMockMode } from './client';
import { ENDPOINTS } from './endpoints';
import { mockSchedulesApi } from './mockApi';

// Выбираем API в зависимости от режима
// В режиме моков расписания хранятся в localStorage через ScheduleContext,
// поэтому этот API используется только если нужна синхронизация с бэкендом
const schedulesApiImpl = isMockMode ? mockSchedulesApi : {
    async create(data) {
        return apiClient.post(ENDPOINTS.SCHEDULES, data);
    },

    async getAll() {
        return apiClient.get(ENDPOINTS.SCHEDULES);
    },

    async getById(scheduleId) {
        return apiClient.get(ENDPOINTS.SCHEDULE_DETAIL(scheduleId));
    },

    async update(scheduleId, data) {
        return apiClient.put(ENDPOINTS.SCHEDULE_DETAIL(scheduleId), data);
    },

    async delete(scheduleId) {
        return apiClient.delete(ENDPOINTS.SCHEDULE_DETAIL(scheduleId));
    },

    async addEvent(scheduleId, eventId) {
        return apiClient.post(ENDPOINTS.SCHEDULE_ADD_EVENT(scheduleId, eventId), { eventId });
    },

    async removeEvent(scheduleId, eventId) {
        return apiClient.delete(ENDPOINTS.SCHEDULE_REMOVE_EVENT(scheduleId, eventId));
    },
};

export const schedulesApi = {
    /**
     * Создать новое расписание
     * @param {Object} data - {name, groups: [{id, name, faculty}]}
     * @returns {Promise<Object>}
     */
    async create(data) {
        return schedulesApiImpl.create(data);
    },

    /**
     * Получить все расписания пользователя
     * @returns {Promise<{schedules: Array}>}
     */
    async getAll() {
        return schedulesApiImpl.getAll();
    },

    /**
     * Получить конкретное расписание
     * @param {number|string} scheduleId - ID расписания
     * @returns {Promise<Object>}
     */
    async getById(scheduleId) {
        return schedulesApiImpl.getById(scheduleId);
    },

    /**
     * Обновить расписание
     * @param {number|string} scheduleId - ID расписания
     * @param {Object} data - Данные для обновления
     * @returns {Promise<Object>}
     */
    async update(scheduleId, data) {
        return schedulesApiImpl.update(scheduleId, data);
    },

    /**
     * Удалить расписание
     * @param {number|string} scheduleId - ID расписания
     * @returns {Promise<Object>}
     */
    async delete(scheduleId) {
        return schedulesApiImpl.delete(scheduleId);
    },

    /**
     * Добавить событие в расписание
     * @param {number|string} scheduleId - ID расписания
     * @param {number|string} eventId - ID события
     * @returns {Promise<Object>}
     */
    async addEvent(scheduleId, eventId) {
        return schedulesApiImpl.addEvent(scheduleId, eventId);
    },

    /**
     * Удалить событие из расписания
     * @param {number|string} scheduleId - ID расписания
     * @param {number|string} eventId - ID события
     * @returns {Promise<Object>}
     */
    async removeEvent(scheduleId, eventId) {
        return schedulesApiImpl.removeEvent(scheduleId, eventId);
    },
};