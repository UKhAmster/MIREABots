// src/components/EventsTab/EventCard.jsx
import { formatDate, parseEventDate } from '../../utils/dateUtils';
import './EventCard.css';

const EventCard = ({ event, onClick }) => {
    // Форматируем время события
    const formatEventTime = (dateString) => {
        const date = parseEventDate(dateString);
        
        if (!date) {
            return '';
        }
        
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        // Вычисляем время окончания (по умолчанию +1 час)
        const endDate = new Date(date);
        endDate.setHours(endDate.getHours() + 1);
        const endHours = String(endDate.getHours()).padStart(2, '0');
        const endMinutes = String(endDate.getMinutes()).padStart(2, '0');
        
        return `${hours}:${minutes} - ${endHours}:${endMinutes}`;
    };

    return (
        <div className="event-card" onClick={onClick}>
            <div className="event-card-icon">🎉</div>
            <div className="event-card-content">
                <h3 className="event-card-title">{event.title}</h3>
                <p className="event-card-date">
                    📅 {formatDate(event.date, 'd MMMM yyyy')} • 🕐 {formatEventTime(event.date)}
                </p>
                {event.description && (
                    <p className="event-card-description">{event.description}</p>
                )}
            </div>
            <div className="event-card-arrow">›</div>
        </div>
    );
};

export default EventCard;