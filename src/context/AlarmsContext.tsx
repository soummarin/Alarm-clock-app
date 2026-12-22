'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alarm } from '@/types';

interface AlarmsContextProps {
  alarms: Alarm[];
  addAlarm: (alarm: Omit<Alarm, 'id'>) => void;
  updateAlarm: (id: string, alarm: Partial<Alarm>) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string) => void;
  activeAlarm: Alarm | null;
  setActiveAlarm: (alarm: Alarm | null) => void;
}

const AlarmsContext = createContext<AlarmsContextProps>({
  alarms: [],
  addAlarm: () => {},
  updateAlarm: () => {},
  deleteAlarm: () => {},
  toggleAlarm: () => {},
  activeAlarm: null,
  setActiveAlarm: () => {},
});

export const AlarmsProvider = ({ children }: { children: React.ReactNode }) => {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [activeAlarm, setActiveAlarm] = useState<Alarm | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('riseup-alarms');
    if (saved) {
      try {
        setAlarms(JSON.parse(saved));
      } catch(e) {}
    } else {
      setAlarms([
        {
          id: 'alarm-1',
          time: '07:30',
          title: 'University',
          days: [1, 2, 3, 4, 5],
          isActive: true,
          sound: 'morning-energy',
          volume: 0.85,
          vibration: true,
          background: 'sunrise',
          snoozeDuration: 10,
          challenges: [{ type: 'math', difficulty: 'medium', count: 3 }]
        },
        {
          id: 'alarm-2',
          time: '09:00',
          title: 'Coding Session',
          days: [2, 4],
          isActive: true,
          sound: 'digital-pulse',
          volume: 0.8,
          vibration: true,
          background: 'abstract',
          snoozeDuration: 5,
          challenges: [{ type: 'emoji', difficulty: 'easy', count: 3 }]
        },
        {
          id: 'alarm-3',
          time: '06:30',
          title: 'Gym & Workout',
          days: [1, 3, 5],
          isActive: false,
          sound: 'energy-burst',
          volume: 0.9,
          vibration: true,
          background: 'nature',
          snoozeDuration: 5,
          challenges: [{ type: 'shake', difficulty: 'medium', shakeTarget: 15 }]
        },
        {
          id: 'alarm-4',
          time: '14:00',
          title: 'Study Focus',
          days: [0, 6],
          isActive: false,
          sound: 'soft-piano',
          volume: 0.7,
          vibration: false,
          background: 'aesthetic',
          snoozeDuration: 10,
          challenges: [{ type: 'expression', customExpression: 'Brain Awake' }]
        }
      ]);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('riseup-alarms', JSON.stringify(alarms));
    }
  }, [alarms, isLoaded]);

  // Alarm trigger logic
  useEffect(() => {
    if (!isLoaded || activeAlarm) return;
    
    // Using a timeout that runs every second to be precise
    const interval = setInterval(() => {
      const now = new Date();
      const currentHours = now.getHours().toString().padStart(2, '0');
      const currentMinutes = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${currentHours}:${currentMinutes}`;
      const currentDay = now.getDay();
      const currentSeconds = now.getSeconds();
      
      // Trigger exactly at 00 seconds to avoid multiple triggers
      if (currentSeconds === 0) {
        const triggered = alarms.find(a => 
          a.isActive && 
          a.time === currentTime && 
          (a.days.length === 0 || a.days.includes(currentDay))
        );
        
        if (triggered) {
          setActiveAlarm(triggered);
          // Auto-disable one-off alarms
          if (triggered.days.length === 0) {
             toggleAlarm(triggered.id);
          }
        }
      }
    }, 1000); 
    
    return () => clearInterval(interval);
  }, [alarms, isLoaded, activeAlarm]);

  const addAlarm = (alarmData: Omit<Alarm, 'id'>) => {
    const newAlarm = { ...alarmData, id: Math.random().toString(36).substring(2, 9) };
    setAlarms(prev => [...prev, newAlarm].sort((a, b) => a.time.localeCompare(b.time)));
  };

  const updateAlarm = (id: string, updates: Partial<Alarm>) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a).sort((a, b) => a.time.localeCompare(b.time)));
  };

  const deleteAlarm = (id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  };

  const toggleAlarm = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  };

  return (
    <AlarmsContext.Provider value={{ alarms, addAlarm, updateAlarm, deleteAlarm, toggleAlarm, activeAlarm, setActiveAlarm }}>
      {children}
    </AlarmsContext.Provider>
  );
};

export const useAlarms = () => useContext(AlarmsContext);
