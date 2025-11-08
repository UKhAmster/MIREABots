// src/components/CalendarTab/ScheduleList.jsx
import { useMaxBridge } from '../../hooks/useMaxBridge';
import './ScheduleList.css';

const ScheduleList = ({ schedules, onEdit, onDelete, viewingScheduleId }) => {
    const { showConfirm } = useMaxBridge();

    const handleDelete = (scheduleId, scheduleName, e) => {
        e.stopPropagation();
        showConfirm(
            `Удалить расписание "${scheduleName}"?`,
            (confirmed) => {
                if (confirmed) {
                    onDelete(scheduleId);
                }
            }
        );
    };

    const handleScheduleClick = (scheduleId) => {
        // При клике на расписание переключаем его в режим редактирования
        if (onEdit) {
            onEdit(scheduleId);
        }
    };

    return (
        <div className="schedule-list">
            {schedules.map(schedule => {
                const isActive = viewingScheduleId === schedule.id;
                return (
                    <div
                        key={schedule.id}
                        className={`schedule-item ${isActive ? 'active' : ''}`}
                        onClick={() => handleScheduleClick(schedule.id)}
                    >
                        <div className="schedule-info">
                            <div className="schedule-icon">📚</div>
                            <div className="schedule-details">
                                <h3 className="schedule-name">{schedule.name}</h3>
                                <p className="schedule-meta">
                                    {schedule.groups.length} {schedule.groups.length === 1 ? 'группа' : 'групп'} •
                                    {schedule.events.length} {schedule.events.length === 1 ? 'событие' : 'событий'}
                                </p>
                                <div className="schedule-groups">
                                    {schedule.groups.slice(0, 3).map(group => (
                                        <span key={group.id} className="group-badge">
                                            {group.name}
                                        </span>
                                    ))}
                                    {schedule.groups.length > 3 && (
                                        <span className="group-badge more">
                                            +{schedule.groups.length - 3}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <button
                            className="schedule-delete-btn"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(schedule.id, schedule.name, e);
                            }}
                            title="Удалить расписание"
                        >
                            ✕
                        </button>
                    </div>
                );
            })}
        </div>
    );
};

export default ScheduleList;