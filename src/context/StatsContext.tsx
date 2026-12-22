'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Stats } from '@/types';

const defaultStats: Stats = {
  alarmsCompleted: 5,
  alarmsSnoozed: 1,
  alarmsMissed: 0,
  currentStreak: 7,
  bestStreak: 12,
  challengesCompleted: 15,
  history: {},
  streakFreezeUsed: false,
  moodHistory: {}
};

interface StatsContextProps {
  stats: Stats;
  recordCompletion: (snoozed: boolean, challengesCount: number) => void;
  recordMissed: () => void;
  toggleStreakFreeze: () => void;
  logMood: (mood: 'great' | 'good' | 'okay' | 'tired') => void;
}

const StatsContext = createContext<StatsContextProps>({
  stats: defaultStats,
  recordCompletion: () => {},
  recordMissed: () => {},
  toggleStreakFreeze: () => {},
  logMood: () => {}
});

export const StatsProvider = ({ children }: { children: React.ReactNode }) => {
  const [stats, setStats] = useState<Stats>(defaultStats);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('riseup-stats');
    if (saved) {
      try {
        setStats(prev => ({ ...prev, ...JSON.parse(saved) }));
      } catch(e) {}
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('riseup-stats', JSON.stringify(stats));
    }
  }, [stats, isLoaded]);

  const recordCompletion = (snoozed: boolean, challengesCount: number) => {
    setStats(prev => {
      const today = new Date().toISOString().split('T')[0];
      const lastEntry = Object.keys(prev.history).sort().pop();
      let newStreak = prev.currentStreak;
      
      if (lastEntry !== today) {
        newStreak += 1;
      }
      
      return {
        ...prev,
        alarmsCompleted: prev.alarmsCompleted + 1,
        alarmsSnoozed: prev.alarmsSnoozed + (snoozed ? 1 : 0),
        challengesCompleted: prev.challengesCompleted + challengesCount,
        currentStreak: newStreak,
        bestStreak: Math.max(prev.bestStreak, newStreak),
        history: { ...prev.history, [today]: 'completed' }
      };
    });
  };

  const recordMissed = () => {
    setStats(prev => {
      const today = new Date().toISOString().split('T')[0];
      if (prev.streakFreezeUsed) {
        return {
          ...prev,
          streakFreezeUsed: false, // consume freeze to preserve streak!
          alarmsMissed: prev.alarmsMissed + 1,
          history: { ...prev.history, [today]: 'completed' }
        };
      }
      return {
        ...prev,
        alarmsMissed: prev.alarmsMissed + 1,
        currentStreak: 0,
        history: { ...prev.history, [today]: 'missed' }
      };
    });
  };

  const toggleStreakFreeze = () => {
    setStats(prev => ({ ...prev, streakFreezeUsed: !prev.streakFreezeUsed }));
  };

  const logMood = (mood: 'great' | 'good' | 'okay' | 'tired') => {
    const today = new Date().toISOString().split('T')[0];
    setStats(prev => ({
      ...prev,
      moodHistory: { ...prev.moodHistory, [today]: mood }
    }));
  };

  return (
    <StatsContext.Provider value={{ stats, recordCompletion, recordMissed, toggleStreakFreeze, logMood }}>
      {children}
    </StatsContext.Provider>
  );
};

export const useStats = () => useContext(StatsContext);
