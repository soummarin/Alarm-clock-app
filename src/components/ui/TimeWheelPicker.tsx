'use client';
import React, { useRef, useEffect } from 'react';

interface TimeWheelPickerProps {
  value: string; // HH:mm format
  onChange: (newTime: string) => void;
}

export const TimeWheelPicker: React.FC<TimeWheelPickerProps> = ({ value, onChange }) => {
  const [hoursStr, minsStr] = value.split(':');
  const selectedHour = parseInt(hoursStr) || 7;
  const selectedMin = parseInt(minsStr) || 0;

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  const hourListRef = useRef<HTMLDivElement>(null);
  const minListRef = useRef<HTMLDivElement>(null);

  const ITEM_HEIGHT = 50;

  useEffect(() => {
    if (hourListRef.current) {
      hourListRef.current.scrollTop = selectedHour * ITEM_HEIGHT;
    }
    if (minListRef.current) {
      minListRef.current.scrollTop = selectedMin * ITEM_HEIGHT;
    }
  }, [selectedHour, selectedMin]);

  const handleHourScroll = () => {
    if (!hourListRef.current) return;
    const h = Math.round(hourListRef.current.scrollTop / ITEM_HEIGHT);
    const validH = Math.max(0, Math.min(23, h));
    const hStr = validH.toString().padStart(2, '0');
    const mStr = selectedMin.toString().padStart(2, '0');
    if (validH !== selectedHour) {
      onChange(`${hStr}:${mStr}`);
    }
  };

  const handleMinScroll = () => {
    if (!minListRef.current) return;
    const m = Math.round(minListRef.current.scrollTop / ITEM_HEIGHT);
    const validM = Math.max(0, Math.min(59, m));
    const hStr = selectedHour.toString().padStart(2, '0');
    const mStr = validM.toString().padStart(2, '0');
    if (validM !== selectedMin) {
      onChange(`${hStr}:${mStr}`);
    }
  };

  return (
    <div style={{ position: 'relative', width: '260px', height: '180px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', userSelect: 'none' }}>
      
      {/* Central Coral Highlight Box */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: 0,
        right: 0,
        height: `${ITEM_HEIGHT}px`,
        transform: 'translateY(-50%)',
        background: 'var(--primary-light)',
        borderTop: '2px solid var(--primary)',
        borderBottom: '2px solid var(--primary)',
        borderRadius: '16px',
        pointerEvents: 'none',
        zIndex: 1
      }} />

      {/* Hours Wheel */}
      <div 
        ref={hourListRef}
        onScroll={handleHourScroll}
        style={{
          flex: 1,
          height: '180px',
          overflowY: 'scroll',
          scrollSnapType: 'y mandatory',
          paddingTop: '65px',
          paddingBottom: '65px',
          zIndex: 2,
          textAlign: 'center'
        }}
      >
        {hours.map(h => {
          const isSelected = h === selectedHour;
          return (
            <div 
              key={h}
              onClick={() => {
                const hStr = h.toString().padStart(2, '0');
                const mStr = selectedMin.toString().padStart(2, '0');
                onChange(`${hStr}:${mStr}`);
              }}
              style={{
                height: `${ITEM_HEIGHT}px`,
                lineHeight: `${ITEM_HEIGHT}px`,
                scrollSnapAlign: 'center',
                fontSize: isSelected ? '2.4rem' : '1.5rem',
                fontWeight: isSelected ? '800' : '600',
                color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                opacity: isSelected ? 1 : 0.4,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              className="display-time"
            >
              {h.toString().padStart(2, '0')}
            </div>
          );
        })}
      </div>

      {/* Separator Colon */}
      <div className="display-time" style={{ fontSize: '2.4rem', fontWeight: '800', color: 'var(--primary)', zIndex: 2, padding: '0 8px' }}>:</div>

      {/* Minutes Wheel */}
      <div 
        ref={minListRef}
        onScroll={handleMinScroll}
        style={{
          flex: 1,
          height: '180px',
          overflowY: 'scroll',
          scrollSnapType: 'y mandatory',
          paddingTop: '65px',
          paddingBottom: '65px',
          zIndex: 2,
          textAlign: 'center'
        }}
      >
        {minutes.map(m => {
          const isSelected = m === selectedMin;
          return (
            <div 
              key={m}
              onClick={() => {
                const hStr = selectedHour.toString().padStart(2, '0');
                const mStr = m.toString().padStart(2, '0');
                onChange(`${hStr}:${mStr}`);
              }}
              style={{
                height: `${ITEM_HEIGHT}px`,
                lineHeight: `${ITEM_HEIGHT}px`,
                scrollSnapAlign: 'center',
                fontSize: isSelected ? '2.4rem' : '1.5rem',
                fontWeight: isSelected ? '800' : '600',
                color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                opacity: isSelected ? 1 : 0.4,
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              className="display-time"
            >
              {m.toString().padStart(2, '0')}
            </div>
          );
        })}
      </div>
    </div>
  );
};
