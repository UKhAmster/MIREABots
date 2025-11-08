// src/api/mockApi.js
// Mock API для тестирования без реального бэкенда
import { mockGroups, mockEvents, delay } from './mockData';

// Функция для получения номера недели
const getWeek = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
};

// Поиск групп
export const mockGroupsApi = {
    async search(query) {
        await delay(300);
        
        if (!query || query.trim().length < 2) {
            return { groups: [] };
        }

        const searchQuery = query.toLowerCase().trim();
        const filtered = mockGroups.filter(group => 
            group.name.toLowerCase().includes(searchQuery) ||
            group.faculty.toLowerCase().includes(searchQuery)
        );

        return { groups: filtered };
    },

    async getAll() {
        await delay(300);
        return { groups: mockGroups };
    },

    async getById(groupId) {
        await delay(200);
        const group = mockGroups.find(g => g.id === Number(groupId));
        if (!group) {
            throw new Error('Группа не найдена');
        }
        return group;
    },

    async getSchedule(groupId, params = {}) {
        await delay(400);
        const group = mockGroups.find(g => g.id === Number(groupId));
        if (!group) {
            throw new Error('Группа не найдена');
        }

        // Генерируем расписание для группы только для ноября 2024
        // Определяем, нужно ли генерировать пары для указанной даты
        const requestDate = params.date ? new Date(params.date) : new Date();
        const requestMonth = requestDate.getMonth(); // 0-11 (0 = январь, 10 = ноябрь)
        const requestYear = requestDate.getFullYear();
        
        // Пары только для ноября 2024
        // Для демонстрации всегда генерируем пары, если месяц = ноябрь (10) и год = 2024
        const isNovember2024 = requestMonth === 10 && requestYear === 2025;
        
        const dayNames = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
        const subjects = ['Математика', 'Физика', 'Программирование', 'Английский язык', 'История', 'Химия', 'Биология'];
        const rooms = ['101', '205', '301', '402', '503', '104', '206'];
        const teachers = ['Иванов И.И.', 'Петров П.П.', 'Сидоров С.С.', 'Козлова М.А.', 'Волков А.В.'];
        
        // Время пар: 8:00, 9:50, 11:40, 13:30, 15:20, 17:10
        const lessonTimes = ['08:00', '09:50', '11:40', '13:30', '15:20', '17:10'];

        const schedule = {
            groupId: Number(groupId),
            groupName: group.name,
            week: params.week || getWeek(requestDate),
            schedule: dayNames.map((day, dayIndex) => {
                // Если не ноябрь 2024, возвращаем пустые пары
                if (!isNovember2024) {
                    return {
                        day: day,
                        dayOfWeek: dayIndex, // 0 = понедельник, 6 = воскресенье
                        lessons: []
                    };
                }
                
                // Для каждого дня генерируем 2-4 пары только для ноября
                const lessonsCount = 2 + (dayIndex % 3); // 2-4 пары
                const lessons = [];
                
                // Выбираем случайные времена для пар (но упорядоченные)
                // Используем детерминированный подход для стабильности
                const seed = groupId * 7 + dayIndex * 3;
                const selectedTimes = lessonTimes
                    .map((time, idx) => ({ time, sort: (seed + idx) % 100 }))
                    .sort((a, b) => a.sort - b.sort)
                    .slice(0, lessonsCount)
                    .map(item => item.time)
                    .sort();

                selectedTimes.forEach((time, index) => {
                    const subjectIndex = (groupId + dayIndex + index) % subjects.length;
                    const roomIndex = (groupId + dayIndex + index) % rooms.length;
                    const teacherIndex = (groupId + dayIndex + index) % teachers.length;
                    
                    lessons.push({
                        id: `lesson-${groupId}-${dayIndex}-${index}`,
                        time: time,
                        subject: subjects[subjectIndex],
                        room: rooms[roomIndex],
                        teacher: teachers[teacherIndex],
                        duration: 90, // 1.5 часа
                    });
                });

                return {
                    day: day,
                    dayOfWeek: dayIndex, // 0 = понедельник, 6 = воскресенье
                    lessons: lessons
                };
            })
        };

        return schedule;
    },
};

// События
export const mockEventsApi = {
    async getAll(page = 1, limit = 10) {
        await delay(400);
        
        const start = (page - 1) * limit;
        const end = start + limit;
        const paginatedEvents = mockEvents.slice(start, end);
        const hasMore = end < mockEvents.length;

        return {
            events: paginatedEvents,
            hasMore,
            total: mockEvents.length,
            page,
            limit,
        };
    },

    async filter(filters) {
        await delay(400);
        
        let filtered = [...mockEvents];

        // Фильтр по дате начала
        if (filters.startDate) {
            const startDate = new Date(filters.startDate);
            filtered = filtered.filter(event => new Date(event.date) >= startDate);
        }

        // Фильтр по дате окончания
        if (filters.endDate) {
            const endDate = new Date(filters.endDate);
            endDate.setHours(23, 59, 59, 999); // До конца дня
            filtered = filtered.filter(event => new Date(event.date) <= endDate);
        }

        // Фильтр по категории
        if (filters.category) {
            filtered = filtered.filter(event => event.category === filters.category);
        }

        // Пагинация
        const page = filters.page || 1;
        const limit = filters.limit || 10;
        const start = (page - 1) * limit;
        const end = start + limit;
        const paginatedEvents = filtered.slice(start, end);
        const hasMore = end < filtered.length;

        return {
            events: paginatedEvents,
            hasMore,
            total: filtered.length,
            page,
            limit,
        };
    },

    async getById(eventId) {
        await delay(200);
        const event = mockEvents.find(e => e.id === Number(eventId));
        if (!event) {
            throw new Error('Событие не найдено');
        }
        return event;
    },
};

// Расписания (для будущего использования, если понадобится синхронизация с бэком)
export const mockSchedulesApi = {
    async getAll() {
        await delay(300);
        return { schedules: [] };
    },

    async getById(scheduleId) {
        await delay(200);
        throw new Error('Расписание не найдено');
    },

    async create(data) {
        await delay(400);
        return {
            id: Date.now(),
            ...data,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
    },

    async update(scheduleId, data) {
        await delay(300);
        return {
            id: scheduleId,
            ...data,
            updatedAt: new Date().toISOString(),
        };
    },

    async delete(scheduleId) {
        await delay(200);
        return { success: true };
    },

    async addEvent(scheduleId, eventId) {
        await delay(300);
        return { success: true };
    },

    async removeEvent(scheduleId, eventId) {
        await delay(200);
        return { success: true };
    },
};
