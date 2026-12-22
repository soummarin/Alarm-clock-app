export type ChallengeType = 'math' | 'expression' | 'photo' | 'shake' | 'qr' | 'emoji' | 'tap';
export type Difficulty = 'easy' | 'medium' | 'hard' | 'extreme';

export interface ChallengeConfig {
  type: ChallengeType;
  difficulty?: Difficulty;
  customExpression?: string;
  photoTarget?: string;
  shakeTarget?: number;
  qrCodeValue?: string;
  emojiTarget?: string;
  tapCount?: number;
  count?: number;
}

export interface Alarm {
  id: string;
  time: string; // HH:mm format
  title: string;
  days: number[]; // 0 = Sunday, 1 = Monday, etc. or empty for one-off
  isActive: boolean;
  sound: string;
  volume: number;
  vibration: boolean;
  background: string;
  customBgPhoto?: string;
  challenges: ChallengeConfig[];
  snoozeDuration: number; // in minutes, 0 means off
  sleepCycleSmart?: boolean; // ±20m light sleep wake
}

export interface Stats {
  alarmsCompleted: number;
  alarmsSnoozed: number;
  alarmsMissed: number;
  currentStreak: number;
  bestStreak: number;
  challengesCompleted: number;
  history: Record<string, 'completed' | 'snoozed' | 'missed'>; // key: date string YYYY-MM-DD
  streakFreezeUsed: boolean;
  moodHistory: Record<string, 'great' | 'good' | 'okay' | 'tired'>;
}

export interface Settings {
  theme: 'light' | 'dark';
  language: 'en' | 'fr' | 'ar';
  studentMode: boolean;
  accentColor: string;
  selectedDefaultSound?: string;
  wakeFocusMode?: boolean;
  smartCycleEnabled?: boolean;
}
