// src/components/EventsTab/DateRangeFilter.jsx
import { useState, useEffect } from 'react';
import Button from '../common/Button';
import { format, isSameDay, startOfDay, endOfDay } from 'date-fns';
import { ru } from 'date-fns/locale';
import CalendarWidget from '../CalendarTab/CalendarWidget';
import './DateRangeFilter.css';

const DateRangeFilter = ({ visible, onClose, filters, onApply }) => {
    const [startDate, setStartDate] = useState(
        filters.startDate ? new Date(filters.startDate) : null
    );
    const [endDate, setEndDate] = useState(
        filters.endDate ? new Date(filters.endDate) : null
    );

    // Обновляем состояние при изменении фильтров
    useEffect(() => {
        if (visible) {
            setStartDate(filters.startDate ? new Date(filters.startDate) : null);
            setEndDate(filters.endDate ? new Date(filters.endDate) : null);
        }
    }, [filters, visible]);

    const handleDateSelect = (date) => {
        if (!startDate) {
            // Первый клик - устанавливаем начальную дату
            setStartDate(date);
            setEndDate(null);
        } else if (isSameDay(date, startDate)) {
            // Если кликнули на ту же дату, что и startDate - это выбор одного дня
            if (!endDate) {
                // Если нет endDate - оставляем только этот день
                setStartDate(date);
                setEndDate(null);
            } else {
                // Если есть endDate - сбрасываем и начинаем заново
                setStartDate(date);
                setEndDate(null);
            }
        } else if (!endDate) {
            // Второй клик - устанавливаем конечную дату
            if (date < startDate) {
                // Если выбранная дата меньше начальной - меняем местами
                setEndDate(startDate);
                setStartDate(date);
            } else {
                setEndDate(date);
            }
        } else {
            // Третий и последующие клики - начинаем заново
            setStartDate(date);
            setEndDate(null);
        }
    };

    const handleApply = () => {
        if (startDate) {
            const start = startOfDay(startDate).toISOString();
            // Если endDate не выбран или равен startDate - используем только startDate
            const end = (endDate && !isSameDay(startDate, endDate)) 
                ? endOfDay(endDate).toISOString() 
                : endOfDay(startDate).toISOString();
            onApply({
                startDate: start,
                endDate: end,
            });
        } else {
            onApply({
                startDate: null,
                endDate: null,
            });
        }
        onClose();
    };

    const handleReset = () => {
        setStartDate(null);
        setEndDate(null);
        onApply({ startDate: null, endDate: null });
        onClose();
    };

    if (!visible) return null;

    return (
        <div className="date-range-filter-overlay" onClick={onClose}>
            <div className="date-range-filter-content" onClick={(e) => e.stopPropagation()}>
                <div className="date-range-filter-header">
                    <h2>Выберите период</h2>
                    <button className="filter-close" onClick={onClose}>✕</button>
                </div>

                <div className="date-range-filter-body">
                    {/* Информация о выбранных датах */}
                    <div className="date-range-info">
                        {startDate && (
                            <div className="date-info-item">
                                <span className="date-label">
                                    {!endDate || isSameDay(startDate, endDate) ? 'Дата:' : 'От:'}
                                </span>
                                <span className="date-value">
                                    {format(startDate, 'd MMMM yyyy', { locale: ru })}
                                </span>
                            </div>
                        )}
                        {endDate && !isSameDay(startDate, endDate) && (
                            <div className="date-info-item">
                                <span className="date-label">До:</span>
                                <span className="date-value">
                                    {format(endDate, 'd MMMM yyyy', { locale: ru })}
                                </span>
                            </div>
                        )}
                        {startDate && (!endDate || isSameDay(startDate, endDate)) && (
                            <div className="date-info-hint">
                                Выбран один день. Нажмите на другую дату для выбора диапазона.
                            </div>
                        )}
                        {startDate && endDate && !isSameDay(startDate, endDate) && (
                            <div className="date-info-hint">
                                Выбран диапазон. Нажмите на дату, чтобы изменить выбор.
                            </div>
                        )}
                    </div>

                    {/* Календарь */}
                    <div className="date-range-calendar">
                        <CalendarWidget
                            selectedDate={endDate || startDate || new Date()}
                            onDateSelect={handleDateSelect}
                            startDate={startDate}
                            endDate={endDate}
                        />
                    </div>
                </div>

                <div className="date-range-filter-footer">
                    <Button
                        mode="secondary"
                        size="medium"
                        onClick={handleReset}
                    >
                        Сбросить
                    </Button>
                    <Button
                        mode="primary"
                        size="medium"
                        onClick={handleApply}
                        disabled={!startDate}
                    >
                        Применить
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default DateRangeFilter;
