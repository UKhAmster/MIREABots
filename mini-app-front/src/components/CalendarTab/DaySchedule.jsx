// src/components/CalendarTab/DaySchedule.jsx
import { useState, useEffect, useMemo } from 'react';
import { format, getDay, isSameDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import { useGroups } from '../../hooks/useGroups';
import { useSchedules } from '../../context/ScheduleContext';
import { Spinner } from '@maxhub/max-ui';
import { parseEventDate } from '../../utils/dateUtils';
import './DaySchedule.css';

// Цвета для групп
const GROUP_COLORS = [
    '#E3F2FD', // синий
    '#F3E5F5', // фиолетовый
    '#E8F5E9', // зеленый
    '#FFF3E0', // оранжевый
    '#FCE4EC', // розовый
    '#E0F2F1', // бирюзовый
    '#F1F8E9', // светло-зеленый
    '#FFF8E1', // желтый
];

const GROUP_BORDER_COLORS = [
    '#1976D2',
    '#7B1FA2',
    '#388E3C',
    '#F57C00',
    '#C2185B',
    '#00796B',
    '#689F38',
    '#FBC02D',
];

// Константы для работы с 5-минутными интервалами
const START_HOUR = 8; // 8:00
const END_HOUR = 20; // 20:00
const START_MINUTES = START_HOUR * 60; // 480 минут
const END_MINUTES = END_HOUR * 60; // 1200 минут
const TOTAL_MINUTES = END_MINUTES - START_MINUTES; // 720 минут = 12 часов
const INTERVAL_MINUTES = 5; // 5 минут
const TOTAL_INTERVALS = TOTAL_MINUTES / INTERVAL_MINUTES; // 144 интервала

// Конвертация времени в минуты от начала дня
const timeToMinutes = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
};

// Округление минут до кратных 5 (вниз для начала, вверх для окончания)
const roundToInterval = (minutes, roundUp = false) => {
    const intervalCount = Math.floor(minutes / INTERVAL_MINUTES);
    if (roundUp) {
        return (intervalCount + 1) * INTERVAL_MINUTES;
    }
    return intervalCount * INTERVAL_MINUTES;
};

// Конвертация минут в номер интервала (0 = 8:00, 143 = 19:55)
const minutesToInterval = (minutes) => {
    const adjustedMinutes = minutes - START_MINUTES;
    if (adjustedMinutes < 0) return 0;
    if (adjustedMinutes >= TOTAL_MINUTES) return TOTAL_INTERVALS - 1;
    return Math.floor(adjustedMinutes / INTERVAL_MINUTES);
};

// Конвертация номера интервала в процент от дня
const intervalToPercent = (intervalIndex) => {
    return (intervalIndex / TOTAL_INTERVALS) * 100;
};

// Конвертация минут в процент от дня с округлением до интервалов
const minutesToPercent = (minutes, roundUp = false) => {
    const roundedMinutes = roundToInterval(minutes, roundUp);
    const intervalIndex = minutesToInterval(roundedMinutes);
    return intervalToPercent(intervalIndex);
};

const DaySchedule = ({ selectedDate, selectedGroups = [], editingScheduleId = null, isEditing = false }) => {
    const [lessonsData, setLessonsData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeLessonId, setActiveLessonId] = useState(null);
    const { getGroupSchedule } = useGroups();
    const { getScheduleById, removeEventFromSchedule } = useSchedules();

    // Получаем день недели (0 = воскресенье, 1 = понедельник, ..., 6 = суббота)
    const dayOfWeek = useMemo(() => {
        const day = getDay(selectedDate);
        // Преобразуем: 0 (воскресенье) -> 6, 1-6 -> 0-5
        return day === 0 ? 6 : day - 1;
    }, [selectedDate]);

    // Стабильный ключ для групп
    const groupsKey = useMemo(() => {
        return selectedGroups.map(g => g.id).sort().join(',');
    }, [selectedGroups]);

    // Стабильный ключ для даты
    const dateKey = useMemo(() => {
        return selectedDate.toISOString().split('T')[0];
    }, [selectedDate]);

    // Сбрасываем активную пару при изменении даты
    useEffect(() => {
        setActiveLessonId(null);
    }, [dateKey]);

    // Загружаем расписания для выбранных групп
    useEffect(() => {
        let isCancelled = false;

        const loadSchedules = async () => {
            if (selectedGroups.length === 0) {
                if (!isCancelled) {
                    setLessonsData([]);
                    setLoading(false);
                }
                return;
            }

            if (!isCancelled) {
                setLoading(true);
            }

            try {
                const schedulesPromises = selectedGroups.map(async (group) => {
                    try {
                        // Передаем дату в параметрах для фильтрации по месяцу
                        const schedule = await getGroupSchedule(group.id, { 
                            date: selectedDate.toISOString() 
                        });
                        return {
                            groupId: group.id,
                            groupName: group.name,
                            groupColor: GROUP_COLORS[group.id % GROUP_COLORS.length],
                            groupBorderColor: GROUP_BORDER_COLORS[group.id % GROUP_BORDER_COLORS.length],
                            schedule: schedule.schedule || [],
                        };
                    } catch (error) {
                        console.error(`Ошибка загрузки расписания для группы ${group.id}:`, error);
                        return null;
                    }
                });

                const schedules = await Promise.all(schedulesPromises);
                
                // Проверяем, не была ли отмена запроса
                if (!isCancelled) {
                    setLessonsData(schedules.filter(s => s !== null));
                    setLoading(false);
                }
            } catch (error) {
                console.error('Ошибка загрузки расписаний:', error);
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        loadSchedules();

        // Очистка при размонтировании или изменении зависимостей
        return () => {
            isCancelled = true;
        };
    }, [groupsKey, dateKey, selectedGroups, selectedDate, getGroupSchedule]);

    // Получаем события из расписания для выбранного дня
    const scheduleEvents = useMemo(() => {
        // Используем editingScheduleId, который может быть как ID редактируемого, так и просматриваемого расписания
        if (!editingScheduleId) return [];
        
        const schedule = getScheduleById(editingScheduleId);
        if (!schedule || !schedule.events || !Array.isArray(schedule.events)) {
            return [];
        }
        
        return schedule.events.filter(event => {
            if (!event || !event.date) {
                console.warn('Событие без даты:', event);
                return false;
            }
            try {
                const eventDate = parseEventDate(event.date);
                
                if (!eventDate) {
                    console.warn('Невалидная дата события:', event.date, event);
                    return false;
                }
                
                const isSame = isSameDay(eventDate, selectedDate);
                return isSame;
            } catch (error) {
                console.error('Ошибка обработки даты события:', error, event);
                return false;
            }
        });
    }, [editingScheduleId, selectedDate, getScheduleById]);

    // Получаем пары для выбранного дня
    const dayLessons = useMemo(() => {
        const allLessons = [];
        
        lessonsData.forEach((groupSchedule) => {
            const daySchedule = groupSchedule.schedule.find(
                (s) => s.dayOfWeek === dayOfWeek
            );
            
            if (daySchedule && daySchedule.lessons && daySchedule.lessons.length > 0) {
                daySchedule.lessons.forEach((lesson) => {
                    const rawStartMinutes = timeToMinutes(lesson.time);
                    const duration = lesson.duration || 90; // по умолчанию 1.5 часа
                    const rawEndMinutes = rawStartMinutes + duration;

                    // Округляем до 5-минутных интервалов
                    const startMinutes = roundToInterval(rawStartMinutes, false); // Округляем вниз
                    const endMinutes = roundToInterval(rawEndMinutes, true); // Округляем вверх
                    
                    // Вычисляем время окончания (отображаем оригинальное округленное время)
                    const endHours = Math.floor(endMinutes / 60);
                    const endMins = endMinutes % 60;
                    const endTime = `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;
                    
                    // Вычисляем количество интервалов для высоты блока
                    const startInterval = minutesToInterval(startMinutes);
                    const endInterval = minutesToInterval(endMinutes);
                    const intervalCount = Math.max(1, endInterval - startInterval);
                    
                    allLessons.push({
                        ...lesson,
                        groupId: groupSchedule.groupId,
                        groupName: groupSchedule.groupName,
                        groupColor: groupSchedule.groupColor,
                        groupBorderColor: groupSchedule.groupBorderColor,
                        startMinutes,
                        endMinutes,
                        endTime,
                        startInterval,
                        endInterval,
                        intervalCount,
                        type: 'lesson',
                    });
                });
            }
        });

        // Добавляем события из расписания
        scheduleEvents.forEach((event) => {
            if (!event || !event.date) {
                console.warn('Событие без даты пропущено:', event);
                return;
            }
            
            try {
                // Парсим дату события с правильной обработкой часовых поясов
                const eventDate = parseEventDate(event.date);
                
                if (!eventDate) {
                    console.warn('Невалидная дата события:', event.date, event);
                    return;
                }
                
                // Используем локальное время для правильного отображения
                const hours = eventDate.getHours();
                const minutes = eventDate.getMinutes();
                const rawStartMinutes = hours * 60 + minutes;
                const duration = event.duration || 60; // 1 час для события по умолчанию
                const rawEndMinutes = rawStartMinutes + duration;

                // Округляем до 5-минутных интервалов
                const startMinutes = roundToInterval(rawStartMinutes, false); // Округляем вниз
                const endMinutes = roundToInterval(rawEndMinutes, true); // Округляем вверх

                // Вычисляем время окончания для события
                const eventEndHours = Math.floor(endMinutes / 60);
                const eventEndMins = endMinutes % 60;
                const eventEndTime = `${String(eventEndHours).padStart(2, '0')}:${String(eventEndMins).padStart(2, '0')}`;
                
                // Вычисляем количество интервалов для высоты блока
                const startInterval = minutesToInterval(startMinutes);
                const endInterval = minutesToInterval(endMinutes);
                const intervalCount = Math.max(1, endInterval - startInterval);
                
                allLessons.push({
                    id: `event-${event.id}`,
                    time: `${String(Math.floor(startMinutes / 60)).padStart(2, '0')}:${String(startMinutes % 60).padStart(2, '0')}`,
                    endTime: eventEndTime,
                    subject: event.title || 'Событие',
                    room: event.location || '',
                    teacher: '',
                    groupId: null,
                    groupName: '',
                    groupColor: '#FFF9C4',
                    groupBorderColor: '#FBC02D',
                    startMinutes,
                    endMinutes,
                    duration: endMinutes - startMinutes,
                    startInterval,
                    endInterval,
                    intervalCount,
                    type: 'event',
                    event: event,
                });
            } catch (error) {
                console.error('Ошибка обработки события:', error, event);
            }
        });

        return allLessons;
    }, [lessonsData, dayOfWeek, scheduleEvents]);

    // Группируем пары по времени для отображения рядом
    const groupedLessons = useMemo(() => {
        if (dayLessons.length === 0) return [];
        
        const groups = [];
        const sortedLessons = [...dayLessons].sort((a, b) => a.startMinutes - b.startMinutes);

        sortedLessons.forEach((lesson) => {
            // Ищем группу, в которую попадает эта пара (пересекается по времени)
            let foundGroup = null;
            
            for (const group of groups) {
                const groupStart = Math.min(...group.map(l => l.startMinutes));
                const groupEnd = Math.max(...group.map(l => l.endMinutes));
                
                // Проверяем пересечение
                if (lesson.startMinutes < groupEnd && lesson.endMinutes > groupStart) {
                    foundGroup = group;
                    break;
                }
            }

            if (foundGroup) {
                foundGroup.push(lesson);
            } else {
                groups.push([lesson]);
            }
        });

        return groups;
    }, [dayLessons]);

    // Форматируем выбранную дату
    const dayName = format(selectedDate, 'EEEE', { locale: ru });
    const dayNumber = format(selectedDate, 'd');
    const monthName = format(selectedDate, 'MMMM', { locale: ru });

    return (
        <div className="day-schedule">
            <div className="day-schedule-header">
                <h3 className="day-name">{dayName}</h3>
                <div className="day-date">
                    {dayNumber} {monthName}
                </div>
            </div>

            {loading ? (
                <div className="day-schedule-loading">
                    <Spinner appearance="primary" size={24} />
                </div>
            ) : (
                <div className="day-schedule-timeline">
                    {/* Временные метки - каждые 30 минут для удобства */}
                    <div className="time-labels">
                        {Array.from({ length: 25 }, (_, i) => {
                            const totalMinutes = START_MINUTES + i * 30;
                            const hours = Math.floor(totalMinutes / 60);
                            const minutes = totalMinutes % 60;
                            const percent = minutesToPercent(totalMinutes);
                            return (
                                <div key={`${hours}-${minutes}`} className="time-label" style={{ top: `${percent}%` }}>
                                    {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}
                                </div>
                            );
                        })}
                    </div>
                    
                    {groupedLessons.length === 0 ? (
                        <div className="day-schedule-empty">
                            <p>Нет пар на этот день</p>
                            {selectedGroups.length === 0 && (
                                <p style={{ fontSize: '12px', marginTop: '8px' }}>
                                    Выберите группы в форме ниже для отображения расписания
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="lesson-groups-container">
                            {groupedLessons.map((group, groupIndex) => {
                                // Находим общие границы группы для позиционирования контейнера (используем интервалы)
                                const groupStartInterval = Math.min(...group.map(l => l.startInterval));
                                const groupEndInterval = Math.max(...group.map(l => l.endInterval));
                                const groupStartPercent = intervalToPercent(groupStartInterval);
                                const groupEndPercent = intervalToPercent(groupEndInterval);
                                const groupHeight = groupEndPercent - groupStartPercent;
                                
                                // Минимальная высота - 1 интервал (5 минут)
                                const minHeightPercent = intervalToPercent(1);
                                
                                const hasMultipleLessons = group.length > 1;
                                const hasActiveLesson = activeLessonId && group.some((l, idx) => {
                                    const id = `${l.type}-${l.id || `${l.groupId}-${l.time}`}-${idx}`;
                                    return id === activeLessonId;
                                });

                                return (
                                    <div
                                        key={groupIndex}
                                        className="lesson-group"
                                        style={{
                                            top: `${groupStartPercent}%`,
                                            height: `${Math.max(groupHeight, minHeightPercent)}%`,
                                        }}
                                    >
                                        {group.map((lesson, lessonIndex) => {
                                            const lessonId = `${lesson.type}-${lesson.id || `${lesson.groupId}-${lesson.time}`}-${lessonIndex}`;
                                            const isActive = activeLessonId === lessonId;
                                            
                                            // Скрываем другие пары, если одна активна
                                            if (hasActiveLesson && !isActive) {
                                                return null;
                                            }
                                            
                                            // Вычисляем позицию и высоту урока относительно группы
                                            const groupIntervalCount = Math.max(1, groupEndInterval - groupStartInterval);
                                            const lessonOffsetIntervals = lesson.startInterval - groupStartInterval;
                                            const lessonTopPercent = (lessonOffsetIntervals / groupIntervalCount) * 100;
                                            const lessonHeightPercent = Math.max(
                                                (lesson.intervalCount / groupIntervalCount) * 100,
                                                (1 / groupIntervalCount) * 100  // Минимум 1 интервал
                                            );
                                            
                                            // Вычисляем ширину и позицию по горизонтали
                                            // Находим индекс этого урока в исходной группе
                                            const lessonIndexInGroup = group.findIndex((l, idx) => {
                                                const id = `${l.type}-${l.id || `${l.groupId}-${l.time}`}-${idx}`;
                                                return id === lessonId;
                                            });
                                            
                                            // Когда есть несколько уроков и текущий не активен, распределяем их по ширине
                                            // Когда урок активен или урок один, он занимает всю ширину
                                            const lessonWidth = hasMultipleLessons && !isActive
                                                ? `${100 / group.length}%` 
                                                : '100%';
                                            const lessonLeft = hasMultipleLessons && !isActive && lessonIndexInGroup >= 0
                                                ? `${lessonIndexInGroup * (100 / group.length)}%` 
                                                : '0';
                                            
                                            return (
                                                <div
                                                    key={lessonId}
                                                    className={`lesson-item ${lesson.type === 'event' ? 'lesson-event' : ''} ${isActive ? 'active' : ''}`}
                                                    style={{
                                                        backgroundColor: lesson.groupColor,
                                                        borderLeft: `4px solid ${lesson.groupBorderColor}`,
                                                        top: `${lessonTopPercent}%`,
                                                        height: `${Math.max(lessonHeightPercent, (1 / groupIntervalCount) * 100)}%`,
                                                        position: 'absolute',
                                                        left: lessonLeft,
                                                        width: lessonWidth,
                                                    }}
                                                    onClick={() => {
                                                        // Разрешаем клик для показа других пар даже если пар одна
                                                        if (hasMultipleLessons) {
                                                            setActiveLessonId(isActive ? null : lessonId);
                                                        }
                                                    }}
                                                >
                                                    {lesson.type === 'event' ? (
                                                        <>
                                                            <div className="event-header">
                                                                <div className="event-time-info">
                                                                    <span className="event-time-range">
                                                                        {lesson.time}
                                                                        {lesson.endTime && ` - ${lesson.endTime}`}
                                                                    </span>
                                                                    {lesson.event && lesson.event.category && (
                                                                        <span className="event-category">{lesson.event.category}</span>
                                                                    )}
                                                                </div>
                                                                {isEditing && editingScheduleId && (
                                                                    <button
                                                                        className="event-remove-btn"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            if (lesson.event) {
                                                                                removeEventFromSchedule(editingScheduleId, lesson.event.id);
                                                                            }
                                                                        }}
                                                                        title="Удалить событие"
                                                                    >
                                                                        ✕
                                                                    </button>
                                                                )}
                                                            </div>
                                                            <div className="event-subject-wrapper">
                                                                <div className="event-subject">{lesson.subject}</div>
                                                            </div>
                                                            {lesson.room && (
                                                                <div className="event-info">
                                                                    <span className="event-location">📍 {lesson.room}</span>
                                                                </div>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <>
                                                            <div className="lesson-header">
                                                                <div className="lesson-time-info">
                                                                    <span className="lesson-time-range">
                                                                        {lesson.time}
                                                                        {lesson.endTime && ` - ${lesson.endTime}`}
                                                                    </span>
                                                                    {lesson.room && (
                                                                        <span className="lesson-room">🏢 {lesson.room}</span>
                                                                    )}
                                                                    {lesson.teacher && (
                                                                        <span className="lesson-teacher">👤 {lesson.teacher}</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="lesson-subject">{lesson.subject}</div>
                                                            {lesson.groupName && (
                                                                <div className="lesson-info">
                                                                    <span className="lesson-group-name">{lesson.groupName}</span>
                                                                </div>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default DaySchedule;

