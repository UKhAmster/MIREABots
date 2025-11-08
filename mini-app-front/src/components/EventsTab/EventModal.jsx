// src/components/EventsTab/EventModal.jsx
import { useState } from 'react';
import Button from '../common/Button';
import { formatDate } from '../../utils/dateUtils';
import { useMaxBridge } from '../../hooks/useMaxBridge';
import AddToScheduleModal from './AddToScheduleModal';
import './EventModal.css';

const EventModal = ({ event, visible, onClose }) => {
    const [showAddModal, setShowAddModal] = useState(false);
    const { openLink } = useMaxBridge();

    if (!visible) return null;

    const handleOpenRegistration = () => {
        if (event.registrationUrl) {
            openLink(event.registrationUrl);
        }
    };

    return (
        <>
            <div className="modal-overlay" onClick={onClose}>
                <div className="modal-content event-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                        <h2>{event.title}</h2>
                        <button className="modal-close" onClick={onClose}>✕</button>
                    </div>

                    <div className="modal-body">
                        <div className="event-detail-icon">🎉</div>

                        <div className="event-detail-section">
                            <label>Дата события:</label>
                            <p>{formatDate(event.date, 'd MMMM yyyy, EEEE')}</p>
                        </div>

                        {event.description && (
                            <div className="event-detail-section">
                                <label>Описание:</label>
                                <p>{event.description}</p>
                            </div>
                        )}

                        {event.location && (
                            <div className="event-detail-section">
                                <label>Место проведения:</label>
                                <p>{event.location}</p>
                            </div>
                        )}

                        {event.registrationUrl && (
                            <div className="event-detail-section">
                                <label>Регистрация:</label>
                                <p>
                                    {typeof event.registrationUrl === 'string' && event.registrationUrl.startsWith('http') ? (
                                        <a 
                                            href={event.registrationUrl} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                handleOpenRegistration();
                                            }}
                                            className="registration-link"
                                        >
                                            {event.registrationUrl}
                                        </a>
                                    ) : (
                                        <span className="registration-text">
                                            {event.registrationUrl || 'Регистрация не требуется'}
                                        </span>
                                    )}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <Button
                            mode="primary"
                            size="medium"
                            onClick={() => setShowAddModal(true)}
                            style={{ width: '100%' }}
                        >
                            Добавить в расписание
                        </Button>
                    </div>
                </div>
            </div>

            <AddToScheduleModal
                event={event}
                visible={showAddModal}
                onClose={() => setShowAddModal(false)}
            />
        </>
    );
};

export default EventModal;