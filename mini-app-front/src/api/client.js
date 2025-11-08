// src/api/client.js
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
// Принудительно используем Mock API по умолчанию, если не указано явно VITE_USE_MOCK_API=false
// Если VITE_USE_MOCK_API не установлен или равен 'true', используем Mock API
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'false' ? false : true;

// Экспортируем флаг для использования в других модулях
export const isMockMode = USE_MOCK_API;

// Явное логирование для отладки
console.log('🔧 API Configuration:', {
    VITE_API_BASE_URL: API_BASE_URL || '(не установлен)',
    VITE_USE_MOCK_API: import.meta.env.VITE_USE_MOCK_API || '(не установлен)',
    USE_MOCK_API: USE_MOCK_API,
    isMockMode: USE_MOCK_API
});

if (USE_MOCK_API) {
    console.log('🔧 Используется Mock API (режим разработки)');
} else {
    console.log('🌐 Используется реальный API:', API_BASE_URL);
}

class ApiClient {
    constructor(baseURL) {
        this.baseURL = baseURL || '';
        this.useMock = USE_MOCK_API;
    }

    async request(endpoint, options = {}) {
        if (this.useMock || USE_MOCK_API) {
            // В режиме моков не выполняем реальные запросы
            console.warn('🚫 Попытка выполнить реальный API запрос в режиме Mock API:', endpoint);
            throw new Error('Mock mode: use mock API directly');
        }

        if (!this.baseURL) {
            console.warn('API_BASE_URL is not set. Please set VITE_API_BASE_URL in your .env file');
            throw new Error('API base URL is not configured');
        }

        const url = `${this.baseURL}${endpoint}`;

        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
            ...options,
        };

        // Добавляем данные пользователя MAX если доступны
        if (window.MaxBridge && window.MaxBridge.initDataUnsafe) {
            config.headers['X-Max-Init-Data'] = JSON.stringify(window.MaxBridge.initDataUnsafe);
        }

        try {
            const response = await fetch(url, config);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    get(endpoint, params) {
        const query = params ? `?${new URLSearchParams(params)}` : '';
        return this.request(`${endpoint}${query}`, { method: 'GET' });
    }

    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
}

export const apiClient = new ApiClient(API_BASE_URL);