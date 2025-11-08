// src/context/ScheduleContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { storage, KEYS } from '../utils/storage';

const ScheduleContext = createContext();

export const ScheduleProvider = ({ children }) => {
    const [schedules, setSchedules] = useState(() => {
        // Загружаем из localStorage при инициализации
        return storage.get(KEYS.SCHEDULES, []);
    });

    // Сохраняем в localStorage при изменении
    useEffect(() => {
        storage.set(KEYS.SCHEDULES, schedules);
    }, [schedules]);

    /**
     * Добавить новое расписание
     * @param {string} name - Название расписания
     * @param {Array} groups - Массив групп [{id, name, faculty}]
     * @returns {Object} Созданное расписание
     */
    const addSchedule = (name, groups) => {
        const newSchedule = {
            id: Date.now(),
            name: name.trim(),
            groups: groups.map(g => ({ id: g.id, name: g.name, faculty: g.faculty || '' })),
            events: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        setSchedules(prev => [...prev, newSchedule]);
        return newSchedule;
    };

    /**
     * Обновить расписание
     * @param {number} scheduleId - ID расписания
     * @param {Object} updates - Объект с обновлениями
     */
    const updateSchedule = (scheduleId, updates) => {
        setSchedules(prev =>
            prev.map(schedule =>
                schedule.id === scheduleId
                    ? {
                        ...schedule,
                        ...updates,
                        groups: updates.groups 
                            ? updates.groups.map(g => ({ id: g.id, name: g.name, faculty: g.faculty || '' }))
                            : schedule.groups,
                        updatedAt: new Date().toISOString()
                    }
                    : schedule
            )
        );
    };

    /**
     * Удалить расписание
     * @param {number} scheduleId - ID расписания
     */
    const deleteSchedule = (scheduleId) => {
        setSchedules(prev => prev.filter(s => s.id !== scheduleId));
    };

    /**
     * Добавить событие в расписания
     * @param {Object} event - Объект события
     * @param {Array} scheduleIds - Массив ID расписаний
     */
    const addEventToSchedules = (event, scheduleIds) => {
        setSchedules(prev =>
            prev.map(schedule =>
                scheduleIds.includes(schedule.id)
                    ? {
                        ...schedule,
                        events: [
                            ...schedule.events,
                            {
                                ...event,
                                addedAt: new Date().toISOString(),
                            },
                        ],
                        updatedAt: new Date().toISOString(),
                    }
                    : schedule
            )
        );
    };

    /**
     * Удалить событие из расписания
     * @param {number} scheduleId - ID расписания
     * @param {number} eventId - ID события
     */
    const removeEventFromSchedule = (scheduleId, eventId) => {
        setSchedules(prev =>
            prev.map(schedule =>
                schedule.id === scheduleId
                    ? {
                        ...schedule,
                        events: schedule.events.filter(e => e.id !== eventId),
                        updatedAt: new Date().toISOString(),
                    }
                    : schedule
            )
        );
    };

    /**
     * Получить расписание по ID
     * @param {number} scheduleId - ID расписания
     * @returns {Object|null}
     */
    const getScheduleById = (scheduleId) => {
        return schedules.find(s => s.id === scheduleId) || null;
    };

    /**
     * Очистить все расписания
     */
    const clearAllSchedules = () => {
        setSchedules([]);
    };

    const value = {
        schedules,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        addEventToSchedules,
        removeEventFromSchedule,
        getScheduleById,
        clearAllSchedules,
    };

    return (
        <ScheduleContext.Provider value={value}>
            {children}
        </ScheduleContext.Provider>
    );
};

/**
 * Хук для использования контекста расписаний
 * @returns {Object} Контекст расписаний
 */
export const useSchedules = () => {
    const context = useContext(ScheduleContext);

    if (!context) {
        throw new Error('useSchedules must be used within ScheduleProvider');
    }

    return context;
};