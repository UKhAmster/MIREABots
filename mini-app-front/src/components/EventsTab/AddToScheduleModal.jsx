// src/components/EventsTab/AddToScheduleModal.jsx
import { useState } from 'react';
import Button from '../common/Button';
import { useSchedules } from '../../context/ScheduleContext';
import { useMaxBridge } from '../../hooks/useMaxBridge';
import EmptyState from '../common/EmptyState';
import Checkbox from '../common/Checkbox';
import './AddToScheduleModal.css';

const AddToScheduleModal = ({ event, visible, onClose }) => {
    const { schedules, addEventToSchedules } = useSchedules();
    const { showPopup, hapticFeedback } = useMaxBridge();
    const [selectedSchedules, setSelectedSchedules] = useState([]);

    // Фильтруем расписания, исключая те, где событие уже есть
    const availableSchedules = schedules.filter(schedule => {
        return !schedule.events || !schedule.events.some(e => e.id === event.id);
    });

    if (!visible) return null;

    const toggleSchedule = (scheduleId) => {
        setSelectedSchedules(prev =>
            prev.includes(scheduleId)
                ? prev.filter(id => id !== scheduleId)
                : [...prev, scheduleId]
        );
        hapticFeedback('light');
    };

    const handleAdd = () => {
        if (selectedSchedules.length > 0) {
            addEventToSchedules(event, selectedSchedules);

            const count = selectedSchedules.length;
            const word = count === 1 ? 'расписание' : count < 5 ? 'расписания' : 'расписаний';
            showPopup(`Событие добавлено в ${count} ${word}`);

            hapticFeedback('medium');
            setSelectedSchedules([]);
            onClose();
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content add-schedule-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Выберите расписания</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    {schedules.length === 0 ? (
                        <EmptyState
                            icon="📚"
                            title="Нет расписаний"
                            description="Сначала создайте расписание во вкладке 'Расписание'"
                        />
                    ) : availableSchedules.length === 0 ? (
                        <EmptyState
                            icon="✅"
                            title="Событие уже во всех расписаниях"
                            description="Это событие уже добавлено во все ваши расписания"
                        />
                    ) : (
                        <div className="schedules-list">
                            {availableSchedules.map(schedule => (
                                <div
                                    key={schedule.id}
                                    className={`schedule-checkbox-item ${
                                        selectedSchedules.includes(schedule.id) ? 'selected' : ''
                                    }`}
                                    onClick={() => toggleSchedule(schedule.id)}
                                >
                                    <Checkbox
                                        checked={selectedSchedules.includes(schedule.id)}
                                        onChange={() => toggleSchedule(schedule.id)}
                                    />
                                    <div className="schedule-info">
                                        <div className="schedule-name">{schedule.name}</div>
                                        <div className="schedule-meta">
                                            {schedule.groups.length} {schedule.groups.length === 1 ? 'группа' : 'групп'}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {availableSchedules.length > 0 && (
                    <div className="modal-footer">
                        <Button
                            mode="primary"
                            size="medium"
                            onClick={handleAdd}
                            disabled={selectedSchedules.length === 0}
                        >
                            Добавить ({selectedSchedules.length})
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AddToScheduleModal;

