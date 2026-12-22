'use client';
import React, { useState } from 'react';
import { useAlarms, useSettings } from '@/context/AppProvider';
import { Toggle } from '@/components/ui/Toggle';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { EditAlarmModal } from '@/components/EditAlarmModal';
import { Alarm } from '@/types';
import {
  FiPlus, FiMusic, FiZap, FiTrash2,
  FiPlay, FiClock, FiEdit2, FiCalendar, FiBell,
} from 'react-icons/fi';
import { getTranslation } from '@/i18n/translations';

const DAY_LABELS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

export default function AlarmsTab() {
  const { alarms, toggleAlarm, deleteAlarm, setActiveAlarm, updateAlarm } = useAlarms();
  const { settings } = useSettings();
  const router = useRouter();
  const t = getTranslation(settings.language);
  const [editingAlarm, setEditingAlarm] = useState<Alarm | null>(null);

  const formatDays = (daysArr: number[]) => {
    if (!daysArr || daysArr.length === 0) return 'Une fois';
    if (daysArr.length === 7) return 'Tous les jours';
    if (daysArr.length === 5 && !daysArr.includes(0) && !daysArr.includes(6)) return 'Lun–Ven';
    if (daysArr.length === 2 && daysArr.includes(0) && daysArr.includes(6)) return 'Week-end';
    return daysArr.map(d => DAY_LABELS[d]).join('  ');
  };

  const getChallengeLabel = (alarm: Alarm) => {
    const c = alarm.challenges?.[0];
    if (!c) return 'Standard';
    const types: Record<string, string> = { math: 'Math', emoji: 'Memory', shake: 'Move', photo: 'Photo', expression: 'Word', qr: 'QR' };
    const diffs: Record<string, string> = { easy: 'Easy', medium: 'Normal', hard: 'Hard', extreme: 'Beast' };
    return `${types[c.type] || c.type} · ${diffs[c.difficulty || 'medium']}`;
  };

  const activeCount = alarms.filter(a => a.isActive).length;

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
            Alarmes
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500', margin: 0 }}>
            {activeCount} active{activeCount !== 1 ? 's' : ''} sur {alarms.length}
          </p>
        </div>
        <Link
          href="/create"
          style={{
            background: 'var(--coral)',
            color: 'white',
            padding: '9px 16px',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontWeight: '700',
            border: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            boxShadow: 'var(--shadow-coral)',
            textDecoration: 'none',
          }}
        >
          <FiPlus size={15} /> Nouveau
        </Link>
      </div>

      {/* Alarm Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
                animationDelay: `${idx * 0.04}s`,
                position: 'relative',
                overflow: 'hidden',
              }}
              onClick={() => setEditingAlarm(alarm)}
            >
              {/* Subtle top glow line for active alarms */}
              {alarm.isActive && (
                <div style={{
                  position: 'absolute',
                  top: 0, left: '24px', right: '24px',
                  height: '1px',
                  background: 'linear-gradient(90deg, transparent, var(--cyan), transparent)',
                  opacity: 0.35,
                }} />
              )}

              {/* Time + Title + Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                  <h2
                    className={`display-time ${isDisabled ? 'time-title' : ''}`}
                    style={{
                      fontSize: '2.3rem',
                      fontWeight: '800',
                      margin: 0,
                      letterSpacing: '-2px',
                      lineHeight: 1,
                      color: isDisabled ? 'var(--text-muted)' : 'var(--text)',
                    }}
                  >
                    {alarm.time}
                  </h2>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: isDisabled ? 'var(--text-muted)' : 'var(--text-sub)' }}>
                    {alarm.title}
                  </span>
                </div>
                <div onClick={e => e.stopPropagation()}>
                  <Toggle checked={alarm.isActive} onChange={() => toggleAlarm(alarm.id)} />
                </div>
              </div>

              {/* Days */}
              <p style={{
                fontSize: '12px',
                color: 'var(--text-muted)',
                margin: '0 0 12px 0',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontWeight: '500',
              }}>
                <FiCalendar size={11} color="var(--cyan)" />
                {formatDays(alarm.days)}
              </p>

              {/* Pills + Actions */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
                  <span style={{
                    fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px',
                    background: 'var(--elevated)', color: 'var(--text-sub)',
                    border: '1px solid var(--border)', padding: '4px 10px', borderRadius: '10px', fontWeight: '500',
                  }}>
                    <FiZap size={11} color="var(--coral)" />
                    {getChallengeLabel(alarm)}
                  </span>
                  <span style={{
                    fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px',
                    background: 'var(--violet-dim)', color: 'var(--violet)',
                    border: '1px solid rgba(139,92,246,0.2)', padding: '4px 10px', borderRadius: '10px', fontWeight: '500',
                  }}>
                    <FiMusic size={11} />
                    {alarm.sound}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '6px' }} onClick={e => e.stopPropagation()}>
                  <button
                    onClick={() => deleteAlarm(alarm.id)}
                    style={{
                      background: 'transparent', color: 'var(--danger)',
                      border: '1px solid rgba(248,113,113,0.2)', padding: '6px 10px',
                      borderRadius: '10px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <FiTrash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {alarms.length === 0 && (
          <div style={{ textAlign: 'center', padding: '56px 20px' }}>
            <div style={{
              background: 'var(--elevated)', width: '64px', height: '64px',
              borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px auto', border: '1px solid var(--border)',
            }}>
              <FiBell size={26} color="var(--cyan)" />
            </div>
            <h3 style={{ fontSize: '16px', marginBottom: '8px', fontWeight: '700', color: 'var(--text)' }}>
              Aucune alarme
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: '500', marginBottom: '20px' }}>
              Créez votre première alarme pour commencer.
            </p>
            <button
              onClick={() => router.push('/create')}
              style={{
                background: 'var(--coral)', color: 'white', border: 'none',
                padding: '12px 24px', borderRadius: '20px',
                fontWeight: '700', fontSize: '14px', cursor: 'pointer',
                boxShadow: 'var(--shadow-coral)',
              }}
            >
              Créer une alarme
            </button>
          </div>
        )}
      </div>

      <EditAlarmModal
        alarm={editingAlarm}
        isOpen={Boolean(editingAlarm)}
        onClose={() => setEditingAlarm(null)}
        onSave={(updated) => updateAlarm(updated.id, updated)}
        onDelete={(id) => deleteAlarm(id)}
      />
    </div>
  );
}
