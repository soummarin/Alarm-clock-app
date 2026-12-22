'use client';
import React, { useState, useEffect } from 'react';
import { useAlarms, useSettings } from '@/context/AppProvider';
import { Toggle } from '@/components/ui/Toggle';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { EditAlarmModal } from '@/components/EditAlarmModal';
import { QuickNapModal } from '@/components/QuickNapModal';
import { Alarm } from '@/types';
import {
  FiPlus,
  FiSun,
  FiMoon,
  FiClock,
  FiMusic,
  FiZap,
  FiTrash2,
  FiPlay,
  FiCoffee,
  FiEdit2,
  FiCalendar,
  FiSliders,
  FiWifi,
} from 'react-icons/fi';
import { getTranslation } from '@/i18n/translations';

const DAY_LABELS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

// Challenge type display names
const CHALLENGE_NAMES: Record<string, string> = {
  math: 'Math',
  emoji: 'Memory',
  shake: 'Move',
  photo: 'Photo',
  expression: 'Word',
  qr: 'QR',
};

const DIFF_NAMES: Record<string, string> = {
  easy: 'Easy',
  medium: 'Normal',
  hard: 'Hard',
  extreme: 'Beast',
};

// Open-Meteo WMO weather codes → label
const WMO_LABELS: Record<number, string> = {
  0: 'Dégagé', 1: 'Peu nuageux', 2: 'Partiellement nuageux', 3: 'Couvert',
  45: 'Brouillard', 48: 'Brouillard givrant',
  51: 'Bruine légère', 53: 'Bruine', 55: 'Bruine dense',
  61: 'Pluie légère', 63: 'Pluie', 65: 'Pluie forte',
  71: 'Neige légère', 73: 'Neige', 75: 'Neige forte',
  80: 'Averses', 81: 'Averses', 82: 'Averses fortes',
  95: 'Orage', 96: 'Orage grêle', 99: 'Orage grêle fort',
};

export default function Home() {
  const [time, setTime] = useState<Date | null>(null);
  const { alarms, toggleAlarm, deleteAlarm, activeAlarm, setActiveAlarm, updateAlarm } = useAlarms();
  const { settings } = useSettings();
  const router = useRouter();

  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);
  const [isNapModalOpen, setIsNapModalOpen] = useState(false);
  const [weather, setWeather] = useState<{ temp: number; label: string } | null>(null);

  const t = getTranslation(settings.language);

  useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch real weather via Open-Meteo (free, no key needed)
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { latitude, longitude } = coords;
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weathercode&timezone=auto`
          );
          const data = await res.json();
          const temp = Math.round(data.current.temperature_2m);
          const code = data.current.weathercode as number;
          const label = WMO_LABELS[code] ?? 'Dégagé';
          setWeather({ temp, label });
        } catch {}
      },
      () => {/* permission denied — stay silent */},
      { timeout: 8000 }
    );
  }, []);

  const nextAlarm = alarms
    .filter(a => a.isActive)
    .sort((a, b) => a.time.localeCompare(b.time))[0];

  useEffect(() => {
    if (activeAlarm) router.push('/ring');
  }, [activeAlarm, router]);

  const getAtmosphereBg = () => {
    if (!time) return 'bg-gradient-day';
    const h = time.getHours();
    if (h >= 5 && h < 10) return 'bg-gradient-morning';
    if (h >= 10 && h < 17) return 'bg-gradient-day';
    if (h >= 17 && h < 21) return 'bg-gradient-evening';
    return 'bg-gradient-night';
  };

  const getAtmosphereIcon = () => {
    if (!time) return null;
    const h = time.getHours();
    if (h >= 5 && h < 17) return <FiSun size={12} color="var(--warning)" />;
    return <FiMoon size={12} color="var(--violet)" />;
  };

  const getAtmosphereLabel = () => {
    if (!time) return '';
    const h = time.getHours();
    if (h >= 5 && h < 10) return 'Matin';
    if (h >= 10 && h < 17) return 'Journée';
    if (h >= 17 && h < 21) return 'Soir';
    return 'Nuit';
  };

  const getDynamicTimeRemaining = (alarm: Alarm) => {
    if (!alarm || !time) return '';
    const [targetH, targetM] = alarm.time.split(':').map(Number);

    let nextDate = new Date();
    nextDate.setHours(targetH, targetM, 0, 0);
    if (nextDate.getTime() <= time.getTime()) nextDate.setDate(nextDate.getDate() + 1);

    if (alarm.days && alarm.days.length > 0) {
      while (!alarm.days.includes(nextDate.getDay())) {
        nextDate.setDate(nextDate.getDate() + 1);
      }
    }

    const diffMs = nextDate.getTime() - time.getTime();
    const diffMins = Math.round(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const remMins = diffMins % 60;

    if (diffMins < 60) return `dans ${diffMins}min`;
    if (remMins === 0) return `dans ${diffHours}h`;
    return `dans ${diffHours}h ${remMins}min`;
  };

  const formatDays = (daysArr: number[]) => {
    if (!daysArr || daysArr.length === 0) return 'Une fois';
    if (daysArr.length === 7) return 'Tous les jours';
    if (daysArr.length === 5 && !daysArr.includes(0) && !daysArr.includes(6)) return 'Lun–Ven';
    if (daysArr.length === 2 && daysArr.includes(0) && daysArr.includes(6)) return 'Week-end';
    return daysArr.map(d => DAY_LABELS[d]).join('  ');
  };

  const getChallengesSummary = (alarm: Alarm) => {
    if (!alarm.challenges || alarm.challenges.length === 0) return 'Standard';
    if (alarm.challenges.length === 1) {
      const c = alarm.challenges[0];
      return `${CHALLENGE_NAMES[c.type] || c.type} · ${DIFF_NAMES[c.difficulty || 'medium']}`;
    }
    return `${alarm.challenges.length} défis`;
  };

  const isDir = settings.language === 'ar' ? 'rtl' : 'ltr';
  const activeCount = alarms.filter(a => a.isActive).length;

  return (
    <div dir={isDir}>
      {/* ─── TOP HEADER ─── */}
      <div
        className={`${getAtmosphereBg()} animate-scale-in`}
        style={{
          margin: '0 -16px 24px -16px',
          padding: '52px 20px 28px 20px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Top status bar area */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          {/* Date + Atmosphere pill */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <p style={{
              fontSize: '13px',
              fontWeight: '500',
              color: 'var(--text-sub)',
              letterSpacing: '0.2px',
              margin: 0,
              textTransform: 'capitalize',
            }}>
              {time
                ? time.toLocaleDateString(
                    settings.language === 'ar' ? 'ar-SA' : settings.language === 'fr' ? 'fr-FR' : 'en-US',
                    { weekday: 'long', month: 'long', day: 'numeric' }
                  )
                : '...'}
            </p>

            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
              padding: '4px 10px',
              borderRadius: '20px',
              alignSelf: 'flex-start',
            }}>
              {getAtmosphereIcon()}
              <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-sub)' }}>
                {weather
                  ? `${weather.temp}°C · ${weather.label}`
                  : getAtmosphereLabel()}
              </span>
            </div>
          </div>

          {/* Nap button */}
          <button
            onClick={() => setIsNapModalOpen(true)}
            style={{
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text-sub)',
              padding: '8px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
            }}
          >
            <FiCoffee size={13} color="var(--cyan)" />
            Sieste
          </button>
        </div>

        {/* BIG CLOCK */}
        <h1
          className="display-time"
          style={{
            fontSize: 'clamp(2.4rem, 8vw, 3.2rem)',
            fontWeight: '800',
            letterSpacing: '-1.5px',
            margin: '0 0 4px 0',
            lineHeight: 1,
            color: 'var(--text)',
          }}
        >
          {(() => {
            const d = time || new Date();
            const hh = String(d.getHours()).padStart(2, '0');
            const mm = String(d.getMinutes()).padStart(2, '0');
            return `${hh}:${mm}`;
          })()}
        </h1>

        {/* NEXT ALARM STRIP */}
        {nextAlarm ? (
          <div style={{
            marginTop: '20px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            padding: '14px 18px',
            borderRadius: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backdropFilter: 'blur(10px)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '12px',
                background: 'var(--coral-dim)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <FiClock size={16} color="var(--coral)" />
              </div>
              <div>
                <p style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-muted)', margin: '0 0 2px 0', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                  Prochaine alarme
                </p>
                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text)' }}>
                    {getDynamicTimeRemaining(nextAlarm)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={{
            marginTop: '20px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            padding: '14px 18px',
            borderRadius: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500' }}>
              Aucune alarme à venir
            </span>
            <Link
              href="/create"
              style={{
                background: 'var(--coral)',
                color: 'white',
                border: 'none',
                padding: '7px 14px',
                borderRadius: '14px',
                fontWeight: '700',
                fontSize: '12px',
                cursor: 'pointer',
                textDecoration: 'none',
              }}
            >
              Créer
            </Link>
          </div>
        )}
      </div>

      {/* ─── ALARM LIST HEADER ─── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: '700', margin: 0, color: 'var(--text)', letterSpacing: '-0.3px' }}>
            Alarmes
          </h2>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '2px 0 0 0', fontWeight: '500' }}>
            {activeCount} active{activeCount !== 1 ? 's' : ''} sur {alarms.length}
          </p>
        </div>
        <Link
          href="/create"
          style={{
            background: 'var(--coral)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontWeight: '700',
            border: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            boxShadow: 'var(--shadow-coral)',
            letterSpacing: '0.2px',
            textDecoration: 'none',
          }}
        >
          <FiPlus size={15} /> Nouveau
        </Link>
      </div>

      {/* ─── ALARM CARDS ─── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {alarms.map((alarm, idx) => {
          const isDisabled = !alarm.isActive;
          return (
            <div
              key={alarm.id}
              className={`animate-fade-in ${isDisabled ? 'alarm-disabled' : ''}`}
              style={{
                background: 'var(--surface)',
                border: `1px solid ${isDisabled ? 'var(--border)' : 'var(--border-mid)'}`,
                borderRadius: '20px',
                padding: '16px 18px',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                animationDelay: `${idx * 0.05}s`,
                position: 'relative',
                overflow: 'hidden',
              }}
              onClick={() => setEditingAlarm(alarm)}
            >
              {/* Subtle accent line top */}
              {alarm.isActive && (
                <div style={{
                  position: 'absolute',
                  top: 0, left: '20px', right: '20px',
                  height: '1.5px',
                  background: 'linear-gradient(90deg, transparent, var(--cyan), transparent)',
                  opacity: 0.4,
                }} />
              )}

              {/* Header row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                  <h2
                    className={`display-time ${isDisabled ? 'time-title' : ''}`}
                    style={{
                      fontSize: '2.4rem',
                      fontWeight: '800',
                      margin: 0,
                      letterSpacing: '-2px',
                      lineHeight: 1,
                      color: isDisabled ? 'var(--text-muted)' : 'var(--text)',
                    }}
                  >
                    {alarm.time}
                  </h2>
                  <span style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: isDisabled ? 'var(--text-muted)' : 'var(--text-sub)',
                  }}>
                    {alarm.title}
                  </span>
                </div>
                <div onClick={e => e.stopPropagation()}>
                  <Toggle checked={alarm.isActive} onChange={() => toggleAlarm(alarm.id)} />
                </div>
              </div>

              {/* Days row */}
              <p style={{
                fontSize: '12px',
                fontWeight: '500',
                color: 'var(--text-muted)',
                margin: '0 0 12px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}>
                <FiCalendar size={11} color="var(--cyan)" />
                {formatDays(alarm.days)}
              </p>

              {/* Pill row */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{
                  fontSize: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'var(--elevated)',
                  color: 'var(--text-sub)',
                  border: '1px solid var(--border)',
                  padding: '4px 10px',
                  borderRadius: '10px',
                  fontWeight: '500',
                }}>
                  <FiZap size={11} color="var(--coral)" />
                  {getChallengesSummary(alarm)}
                </span>

                <span style={{
                  fontSize: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'var(--violet-dim)',
                  color: 'var(--violet)',
                  border: '1px solid rgba(139,92,246,0.2)',
                  padding: '4px 10px',
                  borderRadius: '10px',
                  fontWeight: '500',
                }}>
                  <FiMusic size={11} />
                  {alarm.sound}
                </span>
              </div>

              {/* Actions row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  borderTop: '1px solid var(--border)',
                  paddingTop: '12px',
                }}
                onClick={e => e.stopPropagation()}
              >
                <button
                  onClick={() => deleteAlarm(alarm.id)}
                  style={{
                    background: 'transparent',
                    color: 'var(--danger)',
                    border: '1px solid rgba(248,113,113,0.2)',
                    padding: '6px 10px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FiTrash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}

        {alarms.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 20px' }}>
            <div style={{
              background: 'var(--elevated)',
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
              border: '1px solid var(--border)',
            }}>
              <FiClock size={26} color="var(--cyan)" />
            </div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', fontWeight: '700', color: 'var(--text)' }}>
              Aucune alarme
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: '500', marginBottom: '20px' }}>
              Créez votre première alarme pour commencer.
            </p>
            <button
              onClick={() => router.push('/create')}
              style={{
                background: 'var(--coral)',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '20px',
                fontWeight: '700',
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-coral)',
              }}
            >
              Créer une alarme
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      <EditAlarmModal
        alarm={editingAlarm}
        isOpen={Boolean(editingAlarm)}
        onClose={() => setEditingAlarm(null)}
        onSave={(updated) => updateAlarm(updated.id, updated)}
        onDelete={(id) => deleteAlarm(id)}
      />

      <QuickNapModal
        isOpen={isNapModalOpen}
        onClose={() => setIsNapModalOpen(false)}
      />
    </div>
  );
}
