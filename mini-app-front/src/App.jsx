// src/App.jsx
import { useState, useEffect } from 'react';
import { ScheduleProvider } from './context/ScheduleContext';
import { useMaxBridge } from './hooks/useMaxBridge';
import CalendarTab from './components/CalendarTab/CalendarTab';
import EventsTab from './components/EventsTab/EventsTab';
import './App.css';

function App() {
    const [activeTab, setActiveTab] = useState('calendar');
    const { isReady, themeParams } = useMaxBridge();

    useEffect(() => {
        console.log('MAX Calendar App загружен');
        console.log('Тема MAX:', themeParams);
    }, [themeParams]);

    if (!isReady) {
        return (
            <div className="app-loading">
                <div className="loading-spinner"></div>
                <p>Загрузка...</p>
            </div>
        );
    }

    return (
        <ScheduleProvider>
            <div className="app">
                {/* Контент вкладок */}
                <div className="app-content">
                    {activeTab === 'calendar' ? <CalendarTab /> : <EventsTab />}
                </div>

                {/* Нижняя навигация */}
                <nav className="app-tabs">
                    <button
                        className={`app-tab ${activeTab === 'calendar' ? 'active' : ''}`}
                        onClick={() => setActiveTab('calendar')}
                    >
                        <span className="tab-icon">📅</span>
                        <span className="tab-label">Расписание</span>
                    </button>

                    <button
                        className={`app-tab ${activeTab === 'events' ? 'active' : ''}`}
                        onClick={() => setActiveTab('events')}
                    >
                        <span className="tab-icon">✨</span>
                        <span className="tab-label">События</span>
                    </button>
                </nav>
            </div>
        </ScheduleProvider>
    );
}

export default App;