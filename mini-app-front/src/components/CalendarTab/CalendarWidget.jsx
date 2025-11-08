// src/components/CalendarTab/CalendarWidget.jsx
import { useState, useEffect, useMemo } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isSameDay, isToday, isAfter, isBefore, startOfDay, getDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useGroups } from '../../hooks/useGroups';
import './CalendarWidget.css';

const CalendarWidget = ({ selectedDate, onDateSelect, startDate, endDate, editingScheduleId = null, selectedGroups = [], scheduleEvents = [] }) => {
    const [currentMonth, setCurrentMonth] = useState(selectedDate || new Date());
    const [lessonsCounts, setLessonsCounts] = useState({});
    const { getGroupSchedule } = useGroups();

    // Стабильный ключ для групп
    const groupsKey = useMemo(() => {
        return selectedGroups.map(g => g.id).sort().join(',');
    }, [selectedGroups]);

    // Стабильный ключ для месяца
    const monthKey = useMemo(() => {
        return format(currentMonth, 'yyyy-MM');
    }, [currentMonth]);

    // Загружаем количество пар для каждого дня месяца
    useEffect(() => {
        let isCancelled = false;

        const loadLessonsCounts = async () => {
            // Загружаем пары только если есть группы для отображения
            if (!editingScheduleId || selectedGroups.length === 0) {
                if (!isCancelled) {
                    setLessonsCounts({});
                }
                return;
            }

            const counts = {};
            const daysInMonth = eachDayOfInterval({
                start: startOfMonth(currentMonth),
                end: endOfMonth(currentMonth),
            });

            try {
                // Загружаем расписания для всех групп
                // Используем первый день месяца для определения месяца
                const monthStart = startOfMonth(currentMonth);
                const schedulesPromises = selectedGroups.map(async (group) => {
                    try {
                        const schedule = await getGroupSchedule(group.id, { 
                            date: monthStart.toISOString() 
                        });
                        return schedule.schedule || [];
                    } catch (error) {
                        console.error(`Ошибка загрузки расписания для группы ${group.id}:`, error);
                        return [];
                    }
                });

                const allSchedules = await Promise.all(schedulesPromises);

                if (isCancelled) return;

                // Подсчитываем пары для каждого дня
                daysInMonth.forEach((day) => {
                    const dayOfWeek = getDay(day);
                    const normalizedDayOfWeek = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
                    let count = 0;

                    // Подсчитываем пары из расписания групп
                    allSchedules.forEach((schedule) => {
                        const daySchedule = schedule.find((s) => s.dayOfWeek === normalizedDayOfWeek);
                        if (daySchedule && daySchedule.lessons) {
                            count += daySchedule.lessons.length;
                        }
                    });

                    // Добавляем события из расписания для этого дня
                    const dayKey = format(day, 'yyyy-MM-dd');
                    const dayEvents = scheduleEvents.filter(event => {
                        const eventDate = new Date(event.date);
                        return format(eventDate, 'yyyy-MM-dd') === dayKey;
                    });
                    count += dayEvents.length;

                    if (count > 0) {
                        counts[dayKey] = count;
                    }
                });

                if (!isCancelled) {
                    setLessonsCounts(counts);
                }
            } catch (error) {
                console.error('Ошибка загрузки количества пар:', error);
            }
        };

        loadLessonsCounts();

        return () => {
            isCancelled = true;
        };
    }, [editingScheduleId, groupsKey, monthKey, selectedGroups, currentMonth, getGroupSchedule, scheduleEvents]);

    // Обновляем месяц при изменении selectedDate
    useEffect(() => {
        if (selectedDate) {
            setCurrentMonth(selectedDate);
        }
    }, [selectedDate]);

    // Вычисляем дни месяца с учетом начала недели
    const calendarDays = useMemo(() => {
        const monthStart = startOfMonth(currentMonth);
        const monthEnd = endOfMonth(currentMonth);
        const daysInMonth = eachDayOfInterval({
            start: monthStart,
            end: monthEnd,
        });

        // Получаем день недели первого дня месяца (0 = воскресенье, 1 = понедельник, ..., 6 = суббота)
        const firstDayOfWeek = getDay(monthStart);
        // Преобразуем: 0 (воскресенье) -> 6, 1 (понедельник) -> 0, ..., 6 (суббота) -> 5
        const normalizedFirstDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

        // Создаем массив дней: пустые ячейки + дни месяца
        const days = [];
        
        // Добавляем пустые ячейки перед первым днем месяца
        for (let i = 0; i < normalizedFirstDay; i++) {
            days.push(null);
        }
        
        // Добавляем дни месяца
        days.push(...daysInMonth);
        
        return days;
    }, [currentMonth]);

    const handlePrevMonth = () => {
        setCurrentMonth(subMonths(currentMonth, 1));
    };

    const handleNextMonth = () => {
        setCurrentMonth(addMonths(currentMonth, 1));
    };

    // Проверка, находится ли день в диапазоне
    const isInRange = (day) => {
        if (!startDate) return false;
        const dayStart = startOfDay(day);
        const rangeStart = startOfDay(startDate);
        
        if (endDate) {
            const rangeEnd = startOfDay(endDate);
            return (dayStart >= rangeStart && dayStart <= rangeEnd) || isSameDay(day, rangeStart) || isSameDay(day, rangeEnd);
        }
        return isSameDay(day, rangeStart);
    };

    // Проверка, является ли день началом диапазона
    const isRangeStart = (day) => {
        return startDate && isSameDay(day, startDate);
    };

    // Проверка, является ли день концом диапазона
    const isRangeEnd = (day) => {
        return endDate && isSameDay(day, endDate);
    };

    return (
        <div className="calendar-widget">
            <div className="calendar-header">
                <button className="calendar-nav-btn" onClick={handlePrevMonth}>
                    ←
                </button>
                <h3 className="calendar-title">
                    {format(currentMonth, 'LLLL yyyy', { locale: ru })}
                </h3>
                <button className="calendar-nav-btn" onClick={handleNextMonth}>
                    →
                </button>
            </div>

            <div className="calendar-weekdays">
                {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(day => (
                    <div key={day} className="calendar-weekday">{day}</div>
                ))}
            </div>

            <div className="calendar-grid">
                {calendarDays.map((day, index) => {
                    // Если день null (пустая ячейка), рендерим пустой div
                    if (!day) {
                        return <div key={`empty-${index}`} className="calendar-day empty" />;
                    }

                    const inRange = isInRange(day);
                    const rangeStart = isRangeStart(day);
                    const rangeEnd = isRangeEnd(day);
                    const selected = selectedDate && isSameDay(day, selectedDate);
                    const dayKey = format(day, 'yyyy-MM-dd');
                    const lessonsCount = lessonsCounts[dayKey] || 0;
                    
                    return (
                        <button
                            key={dayKey}
                            className={`calendar-day ${
                                selected ? 'selected' : ''
                            } ${isToday(day) ? 'today' : ''} ${
                                inRange ? 'in-range' : ''
                            } ${rangeStart ? 'range-start' : ''} ${
                                rangeEnd ? 'range-end' : ''
                            }`}
                            onClick={() => onDateSelect(day)}
                        >
                            <span className="day-number">{format(day, 'd')}</span>
                            {lessonsCount > 0 && (
                                <span className="day-lessons-count" title={`${lessonsCount} ${lessonsCount === 1 ? 'пара' : lessonsCount < 5 ? 'пары' : 'пар'}`}>
                                    {lessonsCount}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {selectedDate && !startDate && (
                <div className="calendar-selected-info">
                    Выбрана дата: {format(selectedDate, 'd MMMM yyyy', { locale: ru })}
                </div>
            )}
        </div>
    );
};

export default CalendarWidget;