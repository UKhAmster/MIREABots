// src/utils/dateUtils.js
import { format, parseISO, isValid } from 'date-fns';
import { ru } from 'date-fns/locale';

/**
 * Форматирует дату в читаемый вид
 * @param {Date|string} date - Дата
 * @param {string} formatStr - Формат (по умолчанию 'd MMMM yyyy')
 * @returns {string} Отформатированная дата
 */
export const formatDate = (date, formatStr = 'd MMMM yyyy') => {
    try {
        const parsedDate = typeof date === 'string' ? parseISO(date) : date;

        if (!isValid(parsedDate)) {
            return '';
        }

        return format(parsedDate, formatStr, { locale: ru });
    } catch (error) {
        console.error('Date format error:', error);
        return '';
    }
};

/**
 * Форматирует дату и время
 * @param {Date|string} date - Дата
 * @returns {string} Дата и время
 */
export const formatDateTime = (date) => {
    return formatDate(date, 'd MMMM yyyy, HH:mm');
};

/**
 * Форматирует дату коротко
 * @param {Date|string} date - Дата
 * @returns {string} Короткая дата (01.11.2025)
 */
export const formatDateShort = (date) => {
    return formatDate(date, 'dd.MM.yyyy');
};

/**
 * Форматирует время
 * @param {Date|string} date - Дата
 * @returns {string} Время (14:30)
 */
export const formatTime = (date) => {
    return formatDate(date, 'HH:mm');
};

/**
 * Проверяет валидность даты
 * @param {Date|string} date - Дата
 * @returns {boolean}
 */
export const isValidDate = (date) => {
    try {
        const parsedDate = typeof date === 'string' ? parseISO(date) : date;
        return isValid(parsedDate);
    } catch {
        return false;
    }
};

/**
 * Конвертирует дату в ISO строку
 * @param {Date} date - Дата
 * @returns {string} ISO строка
 */
export const toISOString = (date) => {
    try {
        return date.toISOString();
    } catch (error) {
        console.error('ISO conversion error:', error);
        return '';
    }
};

/**
 * Парсит дату из строки, правильно обрабатывая UTC время
 * Если дата в формате ISO с 'Z' (UTC), интерпретирует время как локальное
 * @param {string} dateString - Строка с датой
 * @returns {Date} Дата в локальном времени
 */
export const parseEventDate = (dateString) => {
    if (!dateString) return null;
    
    try {
        let date = new Date(dateString);
        
        // Если дата в формате ISO с 'Z' (UTC), обрабатываем как локальное время
        // Это нужно, чтобы время события (например, 11:00) отображалось как 11:00, а не конвертировалось в локальный часовой пояс
        if (dateString.includes('T') && dateString.includes('Z')) {
            const dateOnly = dateString.split('T')[0];
            const timeOnly = dateString.split('T')[1].replace('Z', '').split('.')[0];
            const [year, month, day] = dateOnly.split('-').map(Number);
            const [hour, minute, second = 0] = timeOnly.split(':').map(Number);
            
            // Создаем дату в локальном времени, используя время из ISO строки
            date = new Date(year, month - 1, day, hour, minute, second);
        }
        
        if (isNaN(date.getTime())) {
            return null;
        }
        
        return date;
    } catch (error) {
        console.error('Ошибка парсинга даты:', error, dateString);
        return null;
    }
};