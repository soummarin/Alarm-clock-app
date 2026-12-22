'use client';
import React, { useEffect } from 'react';
import { SettingsProvider } from './SettingsContext';
import { AlarmsProvider } from './AlarmsContext';
import { StatsProvider } from './StatsContext';

export { useSettings } from './SettingsContext';
export { useAlarms } from './AlarmsContext';
export { useStats } from './StatsContext';

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => console.log('ServiceWorker registration successful'))
        .catch((err) => console.log('ServiceWorker registration failed: ', err));
    }
  }, []);

  return (
    <SettingsProvider>
      <StatsProvider>
        <AlarmsProvider>
          {children}
        </AlarmsProvider>
      </StatsProvider>
    </SettingsProvider>
  );
};
