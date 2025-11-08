// src/utils/storage.js

const STORAGE_KEYS = {
    SCHEDULES: 'max_schedules',
    USER_PREFERENCES: 'max_user_preferences',
    LAST_SYNC: 'max_last_sync',
};

/**
 * Получить данные из localStorage
 * @param {string} key - Ключ
 * @param {*} defaultValue - Значение по умолчанию
 * @returns {*} Значение из хранилища
 */
export const get = (key, defaultValue = null) => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error('Storage get error:', error);
        return defaultValue;
    }
};

/**
 * Сохранить данные в localStorage
 * @param {string} key - Ключ
 * @param {*} value - Значение
 */
export const set = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error('Storage set error:', error);
    }
};

/**
 * Удалить данные из localStorage
 * @param {string} key - Ключ
 */
export const remove = (key) => {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error('Storage remove error:', error);
    }
};

/**
 * Очистить всё хранилище
 */
export const clear = () => {
    try {
        localStorage.clear();
    } catch (error) {
        console.error('Storage clear error:', error);
    }
};

/**
 * Проверить существование ключа
 * @param {string} key - Ключ
 * @returns {boolean}
 */
export const has = (key) => {
    return localStorage.getItem(key) !== null;
};

// Экспорт ключей для использования в приложении
export const KEYS = STORAGE_KEYS;

// Экспорт объекта со всеми методами
export const storage = {
    get,
    set,
    remove,
    clear,
    has,
    KEYS,
};