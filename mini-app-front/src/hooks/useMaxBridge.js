// src/hooks/useMaxBridge.js
import { useEffect, useState } from 'react';

export const useMaxBridge = () => {
    const [isReady, setIsReady] = useState(false);
    const [maxBridge, setMaxBridge] = useState(null);
    const [themeParams, setThemeParams] = useState(null);
    const [initData, setInitData] = useState(null);

    useEffect(() => {
        if (window.MaxBridge) {
            window.MaxBridge.ready(() => {
                console.log('MAX Bridge готов!');

                setMaxBridge(window.MaxBridge);
                setThemeParams(window.MaxBridge.themeParams || {});
                setInitData(window.MaxBridge.initDataUnsafe || {});
                setIsReady(true);

                // Развернуть приложение на весь экран
                window.MaxBridge.expand();

                // Настройка цветов (опционально)
                if (window.MaxBridge.setHeaderColor) {
                    window.MaxBridge.setHeaderColor('#FFFFFF');
                }
            });
        } else {
            // Для разработки без MAX
            console.warn('MAX Bridge не найден. Работаем в режиме разработки.');
            setIsReady(true);
        }
    }, []);

    /**
     * Показать всплывающее уведомление
     * @param {string} message - Текст уведомления
     */
    const showPopup = (message) => {
        if (maxBridge && maxBridge.showPopup) {
            maxBridge.showPopup({ message });
        } else {
            alert(message);
        }
    };

    /**
     * Показать алерт
     * @param {string} message - Текст алерта
     */
    const showAlert = (message) => {
        if (maxBridge && maxBridge.showAlert) {
            maxBridge.showAlert(message);
        } else {
            alert(message);
        }
    };

    /**
     * Показать подтверждение
     * @param {string} message - Текст подтверждения
     * @param {Function} callback - Коллбек (ok: boolean)
     */
    const showConfirm = (message, callback) => {
        if (maxBridge && maxBridge.showConfirm) {
            maxBridge.showConfirm(message, callback);
        } else {
            const result = confirm(message);
            callback(result);
        }
    };

    /**
     * Закрыть мини-приложение
     */
    const close = () => {
        if (maxBridge && maxBridge.close) {
            maxBridge.close();
        } else {
            console.log('Закрытие приложения (в режиме разработки)');
        }
    };

    /**
     * Открыть ссылку
     * @param {string} url - URL
     */
    const openLink = (url) => {
        if (maxBridge && maxBridge.openLink) {
            maxBridge.openLink(url);
        } else {
            window.open(url, '_blank');
        }
    };

    /**
     * Вибрация (haptic feedback)
     * @param {string} type - Тип вибрации ('light', 'medium', 'heavy')
     */
    const hapticFeedback = (type = 'medium') => {
        if (maxBridge && maxBridge.HapticFeedback) {
            maxBridge.HapticFeedback.impactOccurred(type);
        }
    };

    return {
        isReady,
        maxBridge,
        themeParams,
        initData,
        showPopup,
        showAlert,
        showConfirm,
        close,
        openLink,
        hapticFeedback,
    };
};