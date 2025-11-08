// src/api/mockData.js
// Mock данные для тестирования без реального API

// Mock группы
export const mockGroups = [
    { id: 1, name: 'ИУ6-31Б', faculty: 'Информатика и системы управления' },
    { id: 2, name: 'ИУ6-32Б', faculty: 'Информатика и системы управления' },
    { id: 3, name: 'Э1-11Б', faculty: 'Энергомашиностроение' },
    { id: 4, name: 'Э1-12Б', faculty: 'Энергомашиностроение' },
    { id: 5, name: 'РК1-11Б', faculty: 'Радиоэлектроника и лазерная техника' },
    { id: 6, name: 'РК1-12Б', faculty: 'Радиоэлектроника и лазерная техника' },
    { id: 7, name: 'СМ1-11Б', faculty: 'Специальное машиностроение' },
    { id: 8, name: 'СМ1-12Б', faculty: 'Специальное машиностроение' },
    { id: 9, name: 'ИБМ1-11Б', faculty: 'Инженерный бизнес и менеджмент' },
    { id: 10, name: 'ИБМ1-12Б', faculty: 'Инженерный бизнес и менеджмент' },
    { id: 11, name: 'МТ1-11Б', faculty: 'Машиностроительные технологии' },
    { id: 12, name: 'МТ1-12Б', faculty: 'Машиностроительные технологии' },
];

// Mock события
const generateMockEvents = () => {
    const today = new Date();
    const events = [];
    
    const eventTemplates = [
        {
            title: 'День открытых дверей',
            description: 'Приглашаем всех желающих на день открытых дверей факультета ИУ',
            category: 'education',
            location: 'Главный корпус, аудитория 101',
        },
        {
            title: 'Хакатон по веб-разработке',
            description: 'Соревнование по созданию веб-приложений за 24 часа',
            category: 'hackathon',
            location: 'Корпус УЛК, аудитория 201',
        },
        {
            title: 'Лекция по машинному обучению',
            description: 'Введение в машинное обучение и нейронные сети',
            category: 'lecture',
            location: 'Корпус ИУ, аудитория 305',
        },
        {
            title: 'Воркшоп по React',
            description: 'Практический воркшоп по современной разработке на React',
            category: 'workshop',
            location: 'Корпус ИУ, компьютерный класс',
        },
        {
            title: 'Конференция по ИИ',
            description: 'Ежегодная конференция по искусственному интеллекту',
            category: 'conference',
            location: 'Актовый зал',
        },
        {
            title: 'Соревнование по алгоритмам',
            description: 'Олимпиада по программированию и алгоритмам',
            category: 'competition',
            location: 'Корпус ИУ, компьютерный класс',
        },
        {
            title: 'Митап разработчиков',
            description: 'Встреча разработчиков для обмена опытом',
            category: 'meetup',
            location: 'Коворкинг',
        },
        {
            title: 'Мастер-класс по дизайну',
            description: 'Основы UI/UX дизайна для разработчиков',
            category: 'workshop',
            location: 'Корпус ИУ, аудитория 210',
        },
    ];

    // Генерируем события на ближайшие 60 дней
    for (let i = 0; i < 60; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        
        // Случайно выбираем шаблон события
        const template = eventTemplates[Math.floor(Math.random() * eventTemplates.length)];
        
        // Генерируем несколько событий в день (с вероятностью)
        const eventsCount = Math.random() > 0.7 ? (Math.random() > 0.5 ? 2 : 1) : 0;
        
        for (let j = 0; j < eventsCount; j++) {
            const hour = 10 + Math.floor(Math.random() * 8); // С 10 до 18
            const minute = Math.random() > 0.5 ? 0 : 30;
            const eventDate = new Date(date);
            eventDate.setHours(hour, minute, 0, 0);
            
            events.push({
                id: events.length + 1,
                title: `${template.title}${eventsCount > 1 ? ` (${j + 1})` : ''}`,
                description: template.description,
                date: eventDate.toISOString(),
                category: template.category,
                location: template.location,
                registrationUrl: Math.random() > 0.5 
                    ? (Math.random() > 0.3 
                        ? 'https://example.com/register' 
                        : 'Регистрация не требуется')
                    : null,
            });
        }
    }

    return events.sort((a, b) => new Date(a.date) - new Date(b.date));
};

export const mockEvents = generateMockEvents();

// Функция для задержки (имитация сетевого запроса)
export const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

