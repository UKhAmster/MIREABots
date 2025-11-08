// src/components/CalendarTab/GroupChip.jsx
import './GroupChip.css';

const GroupChip = ({ group, onRemove }) => {
    return (
        <span className="group-chip">
            <span className="group-chip-name">{group.name}</span>
            {onRemove && (
                <button
                    className="group-chip-remove"
                    onClick={(e) => {
                        e.stopPropagation();
                        onRemove(group.id);
                    }}
                    aria-label="Удалить группу"
                >
                    ✕
                </button>
            )}
        </span>
    );
};

export default GroupChip;

