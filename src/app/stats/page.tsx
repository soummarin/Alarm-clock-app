'use client';
import React, { useState } from 'react';
import { useStats, useSettings } from '@/context/AppProvider';
import { Card } from '@/components/ui/Card';
import { Toggle } from '@/components/ui/Toggle';
import { ShareStreakModal } from '@/components/ui/ShareStreakModal';
import {
  FiTrendingUp, FiCheckCircle, FiClock, FiZap,
  FiTarget, FiActivity, FiShield, FiShare2,
  FiSmile, FiMeh, FiFrown, FiBatteryCharging,
} from 'react-icons/fi';
import { getTranslation } from '@/i18n/translations';

const MOODS = [
  { id: 'great',  label: 'Excellent',  icon: FiSmile,          color: 'var(--success)',  bg: 'var(--success-dim)'  },
  { id: 'good',   label: 'Bien',        icon: FiZap,            color: 'var(--cyan)',     bg: 'var(--cyan-dim)'     },
  { id: 'okay',   label: 'Passable',   icon: FiMeh,            color: 'var(--warning)',  bg: 'rgba(251,191,36,0.12)' },
  { id: 'tired',  label: 'Fatigué',   icon: FiBatteryCharging, color: 'var(--violet)',   bg: 'var(--violet-dim)'   },
];

export default function StatsScreen() {
  const { stats, toggleStreakFreeze, logMood } = useStats();
  const { settings } = useSettings();
  const t = getTranslation(settings.language);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const currentMood = stats.moodHistory[todayStr];

  const mockWeekly = [
    { day: 'Lun', done: true },
    { day: 'Mar', done: true },
    { day: 'Mer', done: false },
    { day: 'Jeu', done: true },
    { day: 'Ven', done: false },
    { day: 'Sam', done: false },
    { day: 'Dim', done: false },
  ];

  const statCards = [
    { label: 'Réveils',    value: stats.alarmsCompleted,    icon: FiCheckCircle, color: 'var(--success)'  },
    { label: 'Snoozes',    value: stats.alarmsSnoozed,      icon: FiClock,       color: 'var(--danger)'   },
    { label: 'Défis',      value: stats.challengesCompleted,icon: FiActivity,    color: 'var(--violet)'   },
    { label: 'Record',     value: stats.bestStreak,         icon: FiTarget,      color: 'var(--warning)'  },
  ];

  return (
    <div
      className="animate-fade-in"
      dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
      style={{ paddingBottom: '30px' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', paddingTop: '16px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '0 0 2px 0', letterSpacing: '-0.5px', color: 'var(--text)' }}>
            Progression
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500', margin: 0 }}>
            La constance, c'est tout.
          </p>
        </div>
        <button
          onClick={() => setIsShareModalOpen(true)}
          style={{
            background: 'var(--elevated)',
            color: 'var(--text-sub)',
            border: '1px solid var(--border)',
            padding: '8px 14px',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontWeight: '600',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          <FiShare2 size={14} color="var(--cyan)" /> Partager
        </button>
      </div>

      {/* ─── HERO STREAK CARD ─── */}
      <div
        className="animate-scale-in"
        style={{
          background: 'linear-gradient(135deg, #1A1F35 0%, #141B2D 100%)',
          border: '1px solid rgba(0,240,255,0.15)',
          borderRadius: '24px',
          padding: '28px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 0 40px rgba(0,240,255,0.06)',
        }}
      >
        {/* Glow orb */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '140px',
          height: '140px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,240,255,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative' }}>
          <p style={{
            fontSize: '11px',
            fontWeight: '600',
            color: 'var(--cyan)',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            margin: '0 0 8px 0',
          }}>
            Série actuelle
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <h2
              className="display-time text-gradient-cyan"
              style={{ fontSize: 'clamp(3.5rem, 14vw, 5rem)', fontWeight: '800', margin: 0, lineHeight: 1 }}
            >
              {stats.currentStreak}
            </h2>
            <span style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-sub)' }}>
              {stats.currentStreak === 1 ? 'jour' : 'jours'}
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(0,240,255,0.08)',
          border: '1px solid rgba(0,240,255,0.15)',
          width: '56px',
          height: '56px',
          borderRadius: '18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <FiTrendingUp size={24} color="var(--cyan)" />
        </div>
      </div>

      {/* ─── MORNING MOOD ─── */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        padding: '18px 20px',
        marginBottom: '14px',
      }}>
        <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '4px', color: 'var(--text)' }}>
          Humeur du matin
        </h3>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500', marginBottom: '14px' }}>
          Comment te sens-tu au réveil ?
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          {MOODS.map(m => {
            const isSelected = currentMood === m.id;
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => logMood(m.id as any)}
                style={{
                  padding: '12px 6px',
                  borderRadius: '14px',
                  background: isSelected ? m.bg : 'var(--elevated)',
                  border: `1px solid ${isSelected ? m.color : 'var(--border)'}`,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s ease',
                }}
              >
                <Icon size={20} color={isSelected ? m.color : 'var(--text-muted)'} />
                <span style={{ fontSize: '10px', fontWeight: '600', color: isSelected ? m.color : 'var(--text-muted)' }}>
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── STREAK FREEZE ─── */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        padding: '16px 20px',
        marginBottom: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'var(--violet-dim)',
            width: '40px', height: '40px',
            borderRadius: '12px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FiShield size={18} color="var(--violet)" />
          </div>
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: '700', margin: '0 0 2px 0', color: 'var(--text)' }}>
              Bouclier de Série
            </h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0, fontWeight: '500' }}>
              Protège ta série une fois/semaine
            </p>
          </div>
        </div>
        <Toggle checked={stats.streakFreezeUsed} onChange={toggleStreakFreeze} />
      </div>

      {/* ─── WEEKLY TRACKER ─── */}
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        padding: '18px 20px',
        marginBottom: '14px',
      }}>
        <h3 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '16px', color: 'var(--text)' }}>
          Cette semaine
        </h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          {mockWeekly.map((w, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '8px',
                height: w.done ? '32px' : '12px',
                borderRadius: '4px',
                background: w.done
                  ? 'linear-gradient(180deg, var(--cyan) 0%, rgba(0,240,255,0.4) 100%)'
                  : 'var(--elevated)',
                border: w.done ? 'none' : '1px solid var(--border)',
                boxShadow: w.done ? '0 0 8px var(--cyan-glow)' : 'none',
                transition: 'all 0.3s ease',
              }} />
              <span style={{
                fontSize: '10px',
                fontWeight: '600',
                color: w.done ? 'var(--cyan)' : 'var(--text-muted)',
              }}>
                {w.day}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ─── STAT GRID ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        {statCards.map(s => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '20px',
                padding: '18px',
              }}
            >
              <div style={{
                width: '36px', height: '36px',
                borderRadius: '10px',
                background: 'var(--elevated)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '12px',
              }}>
                <Icon size={17} color={s.color} />
              </div>
              <h3
                className="display-time"
                style={{ fontSize: '1.8rem', fontWeight: '800', margin: '0 0 2px 0', color: 'var(--text)' }}
              >
                {s.value}
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '500', margin: 0 }}>
                {s.label}
              </p>
            </div>
          );
        })}
      </div>

      <ShareStreakModal
        streak={stats.currentStreak}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </div>
  );
}
