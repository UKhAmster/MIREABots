// src/components/CalendarTab/CalendarTab.jsx
import { useState, useEffect, useMemo } from 'react';
import { Spinner } from '@maxhub/max-ui';
import { useSchedules } from '../../context/ScheduleContext';
import { useMaxBridge } from '../../hooks/useMaxBridge';
import { useGroups } from '../../hooks/useGroups';
import CalendarWidget from './CalendarWidget';
import DaySchedule from './DaySchedule';
import ScheduleList from './ScheduleList';
import GroupChip from './GroupChip';
import EmptyState from '../common/EmptyState';
import ErrorMessage from '../common/ErrorMessage';
import SearchInput from '../common/SearchInput';
import Button from '../common/Button';
import Input from '../common/Input';
import './CalendarTab.css';

const CalendarTab = () => {
    const { schedules, addSchedule, updateSchedule, deleteSchedule, getScheduleById } = useSchedules();
    const { showPopup } = useMaxBridge();
    const { groups, loading: groupsLoading, error: groupsError, searchGroups, reset: resetGroups } = useGroups();
    
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [editingScheduleId, setEditingScheduleId] = useState(null); // null = создание, ID = редактирование
    const [viewingScheduleId, setViewingScheduleId] = useState(null); // ID расписания для просмотра
    const [scheduleName, setScheduleName] = useState('');
    const [selectedGroups, setSelectedGroups] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Получаем группы для отображения (из редактируемого или просматриваемого расписания)
    const displayGroups = useMemo(() => {
        if (editingScheduleId) {
            // Если редактируем - используем selectedGroups из формы
            return selectedGroups;
        } else if (viewingScheduleId) {
            // Если просматриваем - берем из сохраненного расписания
            const schedule = getScheduleById(viewingScheduleId);
            return schedule ? schedule.groups : [];
        }
        // Если создаем новое - используем selectedGroups из формы
        return selectedGroups;
    }, [editingScheduleId, viewingScheduleId, selectedGroups, getScheduleById]);

    // Получаем события из активного расписания для календаря
    const scheduleEvents = useMemo(() => {
        const scheduleId = editingScheduleId || viewingScheduleId;
        if (!scheduleId) return [];
        const schedule = getScheduleById(scheduleId);
        return schedule ? (schedule.events || []) : [];
    }, [editingScheduleId, viewingScheduleId, getScheduleById]);

    // Загружаем данные для редактирования
    useEffect(() => {
        if (editingScheduleId) {
            const schedule = schedules.find(s => s.id === editingScheduleId);
            if (schedule) {
                setScheduleName(schedule.name);
                setSelectedGroups([...schedule.groups]);
                setViewingScheduleId(null); // Сбрасываем просмотр при редактировании
            }
        } else {
            // Режим создания
            setScheduleName('');
            setSelectedGroups([]);
        }
        setSearchQuery('');
        resetGroups();
    }, [editingScheduleId, schedules, resetGroups]);

    // Поиск групп по 2 символам
    useEffect(() => {
        if (searchQuery.trim().length >= 2) {
            const timer = setTimeout(() => {
                searchGroups(searchQuery);
            }, 300);
            return () => clearTimeout(timer);
        } else {
            resetGroups();
        }
    }, [searchQuery, searchGroups, resetGroups]);

    const handleDateSelect = (date) => {
        setSelectedDate(date);
    };

    const handleAddGroup = (group) => {
        // Проверяем, не добавлена ли уже эта группа
        if (!selectedGroups.find(g => g.id === group.id)) {
            setSelectedGroups([...selectedGroups, group]);
            setSearchQuery('');
            resetGroups();
        }
    };

    const handleRemoveGroup = (groupId) => {
        setSelectedGroups(selectedGroups.filter(g => g.id !== groupId));
    };

    const handleSaveSchedule = () => {
        if (!scheduleName.trim()) {
            showPopup('Введите название расписания');
            return;
        }

        if (selectedGroups.length === 0) {
            showPopup('Выберите хотя бы одну группу');
            return;
        }

        if (editingScheduleId) {
            // Режим обновления
            updateSchedule(editingScheduleId, {
                name: scheduleName.trim(),
                groups: selectedGroups.map(g => ({ id: g.id, name: g.name, faculty: g.faculty })),
            });
            showPopup('Расписание обновлено!');
        } else {
            // Режим создания
            addSchedule(
                scheduleName.trim(),
                selectedGroups.map(g => ({ id: g.id, name: g.name, faculty: g.faculty }))
            );
            showPopup('Расписание создано!');
        }

        // Сбрасываем форму
        setEditingScheduleId(null);
        setScheduleName('');
        setSelectedGroups([]);
        setSearchQuery('');
        resetGroups();
    };

    const handleEditSchedule = (scheduleId) => {
        setEditingScheduleId(scheduleId);
        // Скроллим к началу формы
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingScheduleId(null);
        setViewingScheduleId(null);
        setScheduleName('');
        setSelectedGroups([]);
        setSearchQuery('');
        resetGroups();
    };

    const handleViewSchedule = (scheduleId) => {
        setViewingScheduleId(scheduleId);
        setEditingScheduleId(null);
        // Скроллим к календарю
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleStopViewing = () => {
        setViewingScheduleId(null);
    };

    const handleDeleteSchedule = (scheduleId) => {
        deleteSchedule(scheduleId);
        if (editingScheduleId === scheduleId) {
            handleCancelEdit();
        }
        showPopup('Расписание удалено');
    };

    return (
        <div className="calendar-tab">
            {/* Календарь */}
            <div className="calendar-section">
                {viewingScheduleId && (
                    <div style={{ marginBottom: '16px', padding: '12px', background: '#f5f5f5', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>
                            Просмотр: <strong>{getScheduleById(viewingScheduleId)?.name}</strong>
                        </span>
                        <Button
                            mode="tertiary"
                            size="small"
                            onClick={handleStopViewing}
                        >
                            Закрыть
                        </Button>
                    </div>
                )}
                <CalendarWidget
                    selectedDate={selectedDate}
                    onDateSelect={handleDateSelect}
                    editingScheduleId={editingScheduleId || viewingScheduleId}
                    selectedGroups={displayGroups}
                    scheduleEvents={scheduleEvents}
                />
            </div>

            {/* Расписание дня */}
            <div className="day-schedule-section">
                <DaySchedule
                    selectedDate={selectedDate}
                    selectedGroups={displayGroups}
                    editingScheduleId={editingScheduleId || viewingScheduleId}
                    isEditing={!!editingScheduleId}
                />
            </div>

            {/* Форма создания/редактирования расписания */}
            <div className="schedule-form-section">
                <div className="schedule-form-header">
                    <h2>{editingScheduleId ? 'Редактирование расписания' : 'Новое расписание'}</h2>
                    {editingScheduleId && (
                        <Button
                            mode="tertiary"
                            size="small"
                            onClick={handleCancelEdit}
                        >
                            Отмена
                        </Button>
                    )}
                </div>

                {/* Выбранные группы */}
                {selectedGroups.length > 0 && (
                    <div className="form-group">
                        <label>Выбранные группы ({selectedGroups.length})</label>
                        <div className="selected-groups-container">
                            {selectedGroups.map(group => (
                                <GroupChip
                                    key={group.id}
                                    group={group}
                                    onRemove={handleRemoveGroup}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Поиск групп */}
                <div className="form-group">
                    <label>Поиск групп (минимум 2 символа)</label>
                    <SearchInput
                        key={`search-${editingScheduleId || 'new'}`}
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                        }}
                        placeholder="Введите название группы..."
                    />

                    {/* Результаты поиска */}
                    {searchQuery.trim().length >= 2 && (
                        <div className="groups-search-results">
                            {groupsLoading && (
                                <div className="loading-center">
                                    <Spinner appearance="primary" size={20} />
                                </div>
                            )}

                            {groupsError && (
                                <ErrorMessage message={groupsError} onRetry={() => searchGroups(searchQuery)} />
                            )}

                            {!groupsLoading && !groupsError && groups.length === 0 && (
                                <EmptyState
                                    icon="🔍"
                                    title="Группы не найдены"
                                    description="Попробуйте изменить запрос"
                                />
                            )}

                            {!groupsLoading && !groupsError && groups.length > 0 && (
                                <div className="groups-list">
                                    {groups.map(group => {
                                        const isSelected = selectedGroups.find(g => g.id === group.id);
                                        return (
                                            <div
                                                key={group.id}
                                                className={`group-item ${isSelected ? 'selected' : ''}`}
                                                onClick={() => !isSelected && handleAddGroup(group)}
                                            >
                                                <div className="group-info">
                                                    <div className="group-name">{group.name}</div>
                                                    <div className="group-faculty">{group.faculty || 'Факультет'}</div>
                                                </div>
                                                {isSelected && (
                                                    <span className="group-selected-badge">✓</span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {searchQuery.trim().length > 0 && searchQuery.trim().length < 2 && (
                        <div className="search-hint">
                            Введите минимум 2 символа для поиска
                        </div>
                    )}
                </div>

                {/* Кнопка сохранения с полем названия */}
                <div className="form-actions">
                    <Input
                        value={scheduleName}
                        onChange={(e) => setScheduleName(e.target.value)}
                        placeholder="Название расписания"
                        className="schedule-name-input"
                    />
                    <Button
                        mode="primary"
                        size="large"
                        onClick={handleSaveSchedule}
                        disabled={!scheduleName.trim() || selectedGroups.length === 0}
                        style={{ whiteSpace: 'nowrap' }}
                    >
                        {editingScheduleId ? 'Обновить' : 'Сохранить'}
                    </Button>
                </div>
            </div>

            {/* Список сохраненных расписаний */}
            <div className="saved-schedules-section">
                <div className="section-header">
                    <h2>📚 Мои расписания</h2>
                </div>

                {schedules.length === 0 ? (
                    <EmptyState
                        icon="📚"
                        title="Нет сохраненных расписаний"
                        description="Создайте первое расписание выше"
                    />
                ) : (
                    <ScheduleList
                        schedules={schedules}
                        onEdit={handleEditSchedule}
                        onDelete={handleDeleteSchedule}
                        viewingScheduleId={editingScheduleId || viewingScheduleId}
                    />
                )}
            </div>
        </div>
    );
};

export default CalendarTab;
