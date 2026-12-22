'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useSettings } from '@/context/AppProvider';
import {
  FiGlobe,
  FiClock,
  FiZap,
  FiPlay,
  FiPause,
  FiRotateCcw,
  FiFlag,
  FiSun,
  FiMoon,
  FiSearch,
  FiPlus,
  FiX,
  FiTrash2,
  FiCheck,
} from 'react-icons/fi';
import { useSoundPreview } from '@/hooks/useAlarmSound';

interface CityClock {
  id: string;
  name: string;
  country: string;
  timezone: string;
  offset: string;
}

const ALL_AVAILABLE_CITIES: CityClock[] = [
  { id: 'algiers',     name: 'Alger',        country: 'Algérie',            timezone: 'Africa/Algiers',        offset: 'UTC+1'  },
  { id: 'paris',       name: 'Paris',        country: 'France',             timezone: 'Europe/Paris',          offset: 'UTC+1'  },
  { id: 'casablanca',  name: 'Casablanca',   country: 'Maroc',              timezone: 'Africa/Casablanca',     offset: 'UTC+1'  },
  { id: 'tunis',       name: 'Tunis',        country: 'Tunisie',            timezone: 'Africa/Tunis',          offset: 'UTC+1'  },
  { id: 'riyadh',      name: 'Riyad',        country: 'Arabie Saoudite',    timezone: 'Asia/Riyadh',           offset: 'UTC+3'  },
  { id: 'dubai',       name: 'Dubaï',        country: 'Émirats Arabes',     timezone: 'Asia/Dubai',            offset: 'UTC+4'  },
  { id: 'london',      name: 'Londres',      country: 'Royaume-Uni',        timezone: 'Europe/London',         offset: 'UTC+0'  },
  { id: 'new-york',    name: 'New York',     country: 'États-Unis',         timezone: 'America/New_York',      offset: 'UTC-5'  },
  { id: 'tokyo',       name: 'Tokyo',        country: 'Japon',              timezone: 'Asia/Tokyo',            offset: 'UTC+9'  },
  { id: 'cairo',       name: 'Le Caire',     country: 'Égypte',             timezone: 'Africa/Cairo',          offset: 'UTC+2'  },
  { id: 'madrid',      name: 'Madrid',       country: 'Espagne',            timezone: 'Europe/Madrid',         offset: 'UTC+1'  },
  { id: 'rome',        name: 'Rome',         country: 'Italie',             timezone: 'Europe/Rome',           offset: 'UTC+1'  },
  { id: 'berlin',      name: 'Berlin',       country: 'Allemagne',          timezone: 'Europe/Berlin',         offset: 'UTC+1'  },
  { id: 'istanbul',    name: 'Istanbul',     country: 'Turquie',            timezone: 'Europe/Istanbul',       offset: 'UTC+3'  },
  { id: 'moscow',      name: 'Moscou',       country: 'Russie',             timezone: 'Europe/Moscow',         offset: 'UTC+3'  },
  { id: 'los-angeles', name: 'Los Angeles',  country: 'États-Unis',         timezone: 'America/Los_Angeles',   offset: 'UTC-8'  },
  { id: 'toronto',     name: 'Toronto',      country: 'Canada',             timezone: 'America/Toronto',       offset: 'UTC-5'  },
  { id: 'sydney',      name: 'Sydney',       country: 'Australie',          timezone: 'Australia/Sydney',      offset: 'UTC+10' },
  { id: 'singapore',   name: 'Singapour',    country: 'Singapour',          timezone: 'Asia/Singapore',        offset: 'UTC+8'  },
  { id: 'beijing',     name: 'Pékin',        country: 'Chine',              timezone: 'Asia/Shanghai',         offset: 'UTC+8'  },
];

type Tab = 'world' | 'chrono' | 'timer';

export default function ClockToolsPage() {
  const { settings } = useSettings();
  const { playPreview, stopPreview } = useSoundPreview();
  const [activeTab, setActiveTab] = useState<Tab>('world');

  // ─── WORLD CLOCK ─────────────────────────────────
  const [now, setNow] = useState<Date | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCities, setActiveCities] = useState<CityClock[]>([
    ALL_AVAILABLE_CITIES[0], // Alger
    ALL_AVAILABLE_CITIES[1], // Paris
    ALL_AVAILABLE_CITIES[4], // Riyad
    ALL_AVAILABLE_CITIES[7], // New York
    ALL_AVAILABLE_CITIES[8], // Tokyo
  ]);
  const [isAddCityOpen, setIsAddCityOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState('');

  const addCity = (city: CityClock) => {
    if (!activeCities.some(c => c.id === city.id)) {
      setActiveCities([...activeCities, city]);
    }
    setIsAddCityOpen(false);
  };

  const removeCity = (cityId: string) => {
    if (activeCities.length > 1) {
      setActiveCities(activeCities.filter(c => c.id !== cityId));
    }
  };

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const getCityTime = (timezone: string) => {
    if (!now) return { timeStr: '--:--', isNight: false, dateStr: '' };
    try {
      const timeStr = now.toLocaleTimeString([], { timeZone: timezone, hour: '2-digit', minute: '2-digit' });
      const hourStr = now.toLocaleTimeString([], { timeZone: timezone, hour: '2-digit', hour12: false });
      const hour = parseInt(hourStr);
      const isNight = hour < 6 || hour >= 21;
      const dateStr = now.toLocaleDateString('fr-FR', { timeZone: timezone, weekday: 'short', month: 'short', day: 'numeric' });
      return { timeStr, isNight, dateStr };
    } catch {
      return { timeStr: '--:--', isNight: false, dateStr: '' };
    }
  };

  const filteredCities = activeCities.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const availableCitiesToSelect = ALL_AVAILABLE_CITIES.filter(c =>
    c.name.toLowerCase().includes(modalSearch.toLowerCase()) ||
    c.country.toLowerCase().includes(modalSearch.toLowerCase())
  );

  // ─── STOPWATCH ───────────────────────────────────
  const [chronoTime, setChronoTime] = useState(0);
  const [isChronoRunning, setIsChronoRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const chronoIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startChrono = () => {
    if (!isChronoRunning) {
      setIsChronoRunning(true);
      const startTime = Date.now() - chronoTime;
      chronoIntervalRef.current = setInterval(() => {
        setChronoTime(Date.now() - startTime);
      }, 10);
    }
  };

  const pauseChrono = () => {
    setIsChronoRunning(false);
    if (chronoIntervalRef.current) clearInterval(chronoIntervalRef.current);
  };

  const resetChrono = () => {
    setIsChronoRunning(false);
    if (chronoIntervalRef.current) clearInterval(chronoIntervalRef.current);
    setChronoTime(0);
    setLaps([]);
  };

  const recordLap = () => {
    if (isChronoRunning) setLaps([chronoTime, ...laps]);
  };

  const formatChrono = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const hundredths = Math.floor((ms % 1000) / 10);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${hundredths.toString().padStart(2, '0')}`;
  };

  // ─── TIMER ───────────────────────────────────────
  const [timerInitialSecs, setTimerInitialSecs] = useState(1500);
  const [timerSecsLeft, setTimerSecsLeft] = useState(1500);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isTimerFinished, setIsTimerFinished] = useState(false);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startTimer = (duration?: number) => {
    const target = duration !== undefined ? duration : timerSecsLeft;
    if (target <= 0) return;
    if (duration !== undefined) {
      setTimerInitialSecs(duration);
      setTimerSecsLeft(duration);
    }
    setIsTimerFinished(false);
    setIsTimerRunning(true);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setTimerSecsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current!);
          setIsTimerRunning(false);
          setIsTimerFinished(true);
          playPreview('energy-burst');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => {
    setIsTimerRunning(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setIsTimerFinished(false);
    stopPreview();
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setTimerSecsLeft(timerInitialSecs);
  };

  const formatTimer = (totalSecs: number) => {
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const timerProgress = timerInitialSecs > 0 ? (timerSecsLeft / timerInitialSecs) * 100 : 0;
  const circumference = 2 * Math.PI * 90;

  // ─── STYLES ──────────────────────────────────────
  const btnBase: React.CSSProperties = {
    borderRadius: '16px',
    fontWeight: '700',
    fontSize: '14px',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '14px 20px',
    transition: 'all 0.2s ease',
  };

  const TAB_CONFIG = [
    { id: 'world',  label: 'Mondiale',  icon: FiGlobe },
    { id: 'chrono', label: 'Chrono',    icon: FiClock },
    { id: 'timer',  label: 'Minuterie', icon: FiZap   },
  ];

  return (
    <div
      className="animate-fade-in"
      dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
      style={{ paddingBottom: '30px' }}
    >
      {/* Header */}
      <div style={{ paddingTop: '16px', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '0 0 2px 0', letterSpacing: '-0.5px', color: 'var(--text)' }}>
          Outils
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500', margin: 0 }}>
          Horloge mondiale, chrono & minuterie.
        </p>
      </div>

      {/* Segmented Tabs */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: '4px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        padding: '4px',
        borderRadius: '20px',
        marginBottom: '24px',
      }}>
        {TAB_CONFIG.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              style={{
                padding: '10px',
                borderRadius: '16px',
                border: 'none',
                background: isActive ? 'var(--elevated)' : 'transparent',
                color: isActive ? 'var(--cyan)' : 'var(--text-muted)',
                fontWeight: '600',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.2)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ─── TAB 1: WORLD CLOCK ─── */}
      {activeTab === 'world' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Header Action Row */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
            <div style={{
              flex: 1,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}>
              <FiSearch color="var(--text-muted)" size={15} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une ville…"
                style={{ width: '100%', fontSize: '13px', fontWeight: '500', color: 'var(--text)', background: 'transparent' }}
              />
            </div>
            <button
              onClick={() => setIsAddCityOpen(true)}
              style={{
                background: 'var(--cyan)',
                color: '#0B0F1A',
                border: 'none',
                padding: '10px 16px',
                borderRadius: '16px',
                fontWeight: '700',
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                whiteSpace: 'nowrap',
                boxShadow: 'var(--shadow-cyan)',
              }}
            >
              <FiPlus size={16} /> Ville / Pays
            </button>
          </div>

          {filteredCities.map((city) => {
            const { timeStr, isNight, dateStr } = getCityTime(city.timezone);
            return (
              <div
                key={city.id}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '18px',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', margin: 0, color: 'var(--text)' }}>
                      {city.name}
                    </h3>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: '600',
                      background: 'var(--elevated)',
                      color: 'var(--text-muted)',
                      padding: '2px 8px',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                    }}>
                      {city.offset}
                    </span>
                  </div>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0, fontWeight: '500' }}>
                    {city.country} · {dateStr}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isNight
                      ? <FiMoon color="var(--violet)" size={16} />
                      : <FiSun color="var(--warning)" size={16} />
                    }
                    <h2
                      className="display-time"
                      style={{ fontSize: '1.6rem', fontWeight: '700', margin: 0, color: 'var(--text)' }}
                    >
                      {timeStr}
                    </h2>
                  </div>
                  <button
                    onClick={() => removeCity(city.id)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── TAB 2: STOPWATCH ─── */}
      {activeTab === 'chrono' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Display */}
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '24px',
            padding: '40px 20px',
            textAlign: 'center',
            width: '100%',
            marginBottom: '20px',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {isChronoRunning && (
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0,
                height: '2px',
                background: 'linear-gradient(90deg, transparent, var(--cyan), transparent)',
                animation: 'shimmer 2s infinite',
                backgroundSize: '200% 100%',
              }} />
            )}
            <h1
              className="display-time"
              style={{
                fontSize: 'clamp(3rem, 14vw, 4.5rem)',
                fontWeight: '800',
                letterSpacing: '-1px',
                margin: 0,
                color: isChronoRunning ? 'var(--text)' : 'var(--text-sub)',
                transition: 'color 0.3s ease',
              }}
            >
              {formatChrono(chronoTime)}
            </h1>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: '12px', width: '100%', marginBottom: '20px' }}>
            {isChronoRunning ? (
              <button
                onClick={pauseChrono}
                style={{ ...btnBase, flex: 1, background: 'var(--elevated)', color: 'var(--warning)', border: '1px solid var(--border)' }}
              >
                <FiPause size={18} /> Pause
              </button>
            ) : (
              <button
                onClick={startChrono}
                style={{ ...btnBase, flex: 1, background: 'var(--cyan)', color: '#0B0F1A', boxShadow: 'var(--shadow-cyan)' }}
              >
                <FiPlay size={18} /> Démarrer
              </button>
            )}
            <button
              onClick={recordLap}
              disabled={!isChronoRunning}
              style={{
                ...btnBase,
                padding: '14px 18px',
                background: 'var(--elevated)',
                color: isChronoRunning ? 'var(--text-sub)' : 'var(--text-muted)',
                border: '1px solid var(--border)',
                opacity: isChronoRunning ? 1 : 0.4,
              }}
            >
              <FiFlag size={16} /> Tour
            </button>
            <button
              onClick={resetChrono}
              disabled={chronoTime === 0}
              style={{
                ...btnBase,
                padding: '14px 16px',
                background: 'var(--elevated)',
                color: 'var(--danger)',
                border: '1px solid var(--border)',
                opacity: chronoTime > 0 ? 1 : 0.4,
              }}
            >
              <FiRotateCcw size={16} />
            </button>
          </div>

          {/* Laps */}
          {laps.length > 0 && (
            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '20px',
              padding: '16px 18px',
              width: '100%',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Tour</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Temps</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                {laps.map((lap, index) => (
                  <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500' }}>
                      Tour {laps.length - index}
                    </span>
                    <span className="display-time" style={{ fontSize: '14px', color: 'var(--text)', fontWeight: '700' }}>
                      {formatChrono(lap)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 3: TIMER ─── */}
      {activeTab === 'timer' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* Presets */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', width: '100%', marginBottom: '24px', paddingBottom: '4px' }}>
            {[
              { label: 'Pomodoro', sub: '25m', secs: 1500, color: 'var(--coral)', bg: 'var(--coral-dim)' },
              { label: 'Pause',    sub: '5m',  secs: 300,  color: 'var(--success)', bg: 'var(--success-dim)' },
              { label: 'Examen',   sub: '60m', secs: 3600, color: 'var(--violet)', bg: 'var(--violet-dim)' },
              { label: 'Sieste',   sub: '10m', secs: 600,  color: 'var(--cyan)',   bg: 'var(--cyan-dim)' },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => startTimer(preset.secs)}
                style={{
                  flexShrink: 0,
                  padding: '10px 14px',
                  borderRadius: '14px',
                  background: preset.bg,
                  color: preset.color,
                  fontWeight: '600',
                  fontSize: '12px',
                  border: `1px solid ${preset.color}30`,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '2px',
                  whiteSpace: 'nowrap',
                }}
              >
                <span style={{ fontWeight: '800', fontSize: '14px' }}>{preset.sub}</span>
                <span style={{ opacity: 0.75 }}>{preset.label}</span>
              </button>
            ))}
          </div>

          {/* Circular Progress */}
          <div style={{ position: 'relative', width: '220px', height: '220px', marginBottom: '28px' }}>
            <svg width="220" height="220" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="110" cy="110" r="90" stroke="var(--elevated)" strokeWidth="10" fill="none" />
              <circle
                cx="110" cy="110" r="90"
                stroke={isTimerFinished ? 'var(--danger)' : 'var(--cyan)'}
                strokeWidth="10"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - timerProgress / 100)}
                strokeLinecap="round"
                style={{
                  transition: 'stroke-dashoffset 0.8s ease, stroke 0.3s ease',
                  filter: `drop-shadow(0 0 8px ${isTimerFinished ? 'var(--danger)' : 'var(--cyan)'}60)`,
                }}
              />
            </svg>
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
            }}>
              <h1
                className="display-time"
                style={{
                  fontSize: '2.8rem',
                  fontWeight: '800',
                  margin: 0,
                  color: isTimerFinished ? 'var(--danger)' : 'var(--text)',
                  letterSpacing: '-1px',
                }}
              >
                {formatTimer(timerSecsLeft)}
              </h1>
              {isTimerFinished && (
                <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--danger)', marginTop: '6px', letterSpacing: '1px' }}>
                  TERMINÉ
                </span>
              )}
            </div>
          </div>

          {/* Timer Controls */}
          <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
            {isTimerRunning ? (
              <button
                onClick={pauseTimer}
                style={{ ...btnBase, flex: 1, background: 'var(--elevated)', color: 'var(--warning)', border: '1px solid var(--border)' }}
              >
                <FiPause size={18} /> Pause
              </button>
            ) : (
              <button
                onClick={() => startTimer()}
                style={{ ...btnBase, flex: 1, background: 'var(--cyan)', color: '#0B0F1A', boxShadow: 'var(--shadow-cyan)' }}
              >
                <FiPlay size={18} /> Démarrer
              </button>
            )}
            <button
              onClick={resetTimer}
              style={{ ...btnBase, padding: '14px 18px', background: 'var(--elevated)', color: 'var(--text-sub)', border: '1px solid var(--border)' }}
            >
              <FiRotateCcw size={16} /> Reset
            </button>
          </div>
        </div>
      )}

      {/* ─── ADD CITY MODAL ─── */}
      {isAddCityOpen && (
        <div className="modal-overlay" onClick={() => setIsAddCityOpen(false)}>
          <div className="modal-sheet animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: 'var(--text)' }}>
                Ajouter un pays / ville
              </h2>
              <button onClick={() => setIsAddCityOpen(false)} style={{ background: 'var(--elevated)', border: '1px solid var(--border)', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text)' }}>
                <FiX size={16} />
              </button>
            </div>

            {/* Search Input in modal */}
            <div style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '16px',
            }}>
              <FiSearch color="var(--text-muted)" size={15} />
              <input
                type="text"
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value)}
                placeholder="Rechercher par ville ou pays…"
                autoFocus
                style={{ width: '100%', fontSize: '13px', fontWeight: '500', color: 'var(--text)', background: 'transparent' }}
              />
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '4px' }}>
              {availableCitiesToSelect.map((city) => {
                const isAlreadyAdded = activeCities.some(c => c.id === city.id);
                return (
                  <div
                    key={city.id}
                    onClick={() => addCity(city)}
                    style={{
                      background: isAlreadyAdded ? 'var(--elevated)' : 'var(--surface)',
                      border: `1px solid ${isAlreadyAdded ? 'var(--border-mid)' : 'var(--border)'}`,
                      borderRadius: '16px',
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: isAlreadyAdded ? 'default' : 'pointer',
                      opacity: isAlreadyAdded ? 0.6 : 1,
                    }}
                  >
                    <div>
                      <h4 style={{ fontSize: '14px', fontWeight: '700', margin: 0, color: 'var(--text)' }}>
                        {city.name}
                      </h4>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '2px 0 0 0', fontWeight: '500' }}>
                        {city.country} · {city.offset}
                      </p>
                    </div>

                    {isAlreadyAdded ? (
                      <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--cyan)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <FiCheck size={14} /> Ajouté
                      </span>
                    ) : (
                      <button style={{ background: 'var(--cyan)', color: '#0B0F1A', border: 'none', padding: '6px 12px', borderRadius: '12px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}>
                        Ajouter
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
