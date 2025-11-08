// src/components/common/ErrorMessage.jsx
import Button from './Button';
import './ErrorMessage.css';

const ErrorMessage = ({ message, onRetry }) => {
    return (
        <div className="error-message">
            <div className="error-icon">⚠️</div>
            <h3 className="error-title">Ошибка</h3>
            <p className="error-text">{message}</p>
            {onRetry && (
                <Button
                    mode="primary"
                    size="medium"
                    onClick={onRetry}
                >
                    Попробовать снова
                </Button>
            )}
        </div>
    );
};

export default ErrorMessage;