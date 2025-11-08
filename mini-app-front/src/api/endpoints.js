// src/api/endpoints.js
export const ENDPOINTS = {
    // Группы
    GROUPS: '/groups',
    GROUPS_SEARCH: '/groups/search',
    GROUP_DETAIL: (id) => `/groups/${id}`,
    GROUP_SCHEDULE: (id) => `/groups/${id}/schedule`,

    // События
    EVENTS: '/events',
    EVENTS_FILTER: '/events/filter',
    EVENT_DETAIL: (id) => `/events/${id}`,

    // Расписания (если храним на бэке, иначе используй localStorage)
    SCHEDULES: '/schedules',
    SCHEDULE_DETAIL: (id) => `/schedules/${id}`,
    SCHEDULE_ADD_EVENT: (scheduleId, eventId) => `/schedules/${scheduleId}/events/${eventId}`,
    SCHEDULE_REMOVE_EVENT: (scheduleId, eventId) => `/schedules/${scheduleId}/events/${eventId}`,

    // Пользователь
    USER_PROFILE: '/user/profile',
    USER_PREFERENCES: '/user/preferences',
};