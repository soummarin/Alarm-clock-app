'use client';
import React from 'react';
import styles from './ui.module.css';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const Toggle: React.FC<ToggleProps> = ({ checked, onChange }) => {
  return (
    <div className={styles.toggleContainer} onClick={() => onChange(!checked)}>
      <div className={`${styles.toggleTrack} ${checked ? styles.active : ''}`}>
        <div className={styles.toggleThumb} />
      </div>
    </div>
  );
};
