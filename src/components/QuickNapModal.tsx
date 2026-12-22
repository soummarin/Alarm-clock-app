'use client';
import React from 'react';
import { useAlarms } from '@/context/AppProvider';
import { FiX, FiCoffee, FiZap, FiCheck } from 'react-icons/fi';

interface QuickNapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickNapModal: React.FC<QuickNapModalProps> = ({ isOpen, onClose }) => {
  const { addAlarm } = useAlarms();

  if (!isOpen) return null;

  const handleStartNap = (durationMinutes: number) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + durationMinutes);
    const hours = now.getHours().toString().padStart(2, '0');
    const mins = now.getMinutes().toString().padStart(2, '0');

    addAlarm({
      time: `${hours}:${mins}`,
      title: `Sieste Flash (${durationMinutes}m)`,
      days: [],
      isActive: true,
      sound: 'energy-burst',
      volume: 0.9,
      vibration: true,
      background: 'nature',
      snoozeDuration: 5,
      challenges: [{ type: 'math', difficulty: 'easy', count: 1 }]
    });

    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'var(--primary-light)', padding: '10px', borderRadius: '50%', color: 'var(--primary)' }}>
              <FiCoffee size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, letterSpacing: '-0.5px' }}>Mode Sieste Rapide</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, fontWeight: '600' }}>Rechargez vos batteries avec une micro-pause</p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'var(--card-secondary)',
              color: 'var(--text-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { mins: 10, label: '10 Minutes', desc: 'Pause express anti-coup de fatigue', icon: <FiZap color="var(--accent)" size={18} /> },
            { mins: 20, label: '20 Minutes (Recommandé)', desc: 'Sieste idéale pour la clarté mentale', icon: <FiCoffee color="var(--primary)" size={18} /> },
            { mins: 30, label: '30 Minutes', desc: 'Récupération profonde de l\'énergie', icon: <FiCheck color="var(--success)" size={18} /> },
          ].map((nap) => (
            <button
              key={nap.mins}
              onClick={() => handleStartNap(nap.mins)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                borderRadius: 'var(--radius-lg)',
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                cursor: 'pointer',
                textAlign: 'left',
                boxShadow: 'var(--shadow-sm)',
                transition: 'all 0.25s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ background: 'var(--card-secondary)', padding: '10px', borderRadius: '50%' }}>
                  {nap.icon}
                </div>
                <div>
                  <div style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-color)', marginBottom: '2px' }}>
                    {nap.label}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    {nap.desc}
                  </div>
                </div>
              </div>
              <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: '800', fontSize: '0.85rem', padding: '6px 14px', borderRadius: '20px' }}>
                Activer
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
