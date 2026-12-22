'use client';
import React, { useState } from 'react';
import { useSettings } from '@/context/AppProvider';
import { FiPlay, FiSquare, FiCheck, FiMusic } from 'react-icons/fi';
import { useSoundPreview } from '@/hooks/useAlarmSound';
import { getTranslation } from '@/i18n/translations';

export interface SoundTrack {
  id: string;
  name: string;
  categoryTag: 'Énergie' | 'Calme' | 'Nature' | 'Fun';
  desc: string;
  color: string;
  bg: string;
}

export const SOUND_TRACKS: SoundTrack[] = [
  { id: 'morning-energy', name: 'Morning Energy', categoryTag: 'Énergie', desc: 'Énergique et motivant',  color: 'var(--coral)',   bg: 'var(--coral-dim)'   },
  { id: 'energy-burst',   name: 'Energy Burst',   categoryTag: 'Énergie', desc: 'Réveil immédiat',       color: 'var(--warning)', bg: 'rgba(251,191,36,0.12)' },
  { id: 'digital-retro',  name: 'Digital Retro',  categoryTag: 'Fun',     desc: 'Rétro et dynamique',    color: 'var(--violet)',  bg: 'var(--violet-dim)'  },
  { id: 'soft-piano',     name: 'Soft Piano',      categoryTag: 'Calme',   desc: 'Doux et relaxant',     color: 'var(--cyan)',    bg: 'var(--cyan-dim)'    },
  { id: 'birds-singing',  name: 'Birds Singing',   categoryTag: 'Nature',  desc: 'Nature et oiseaux',    color: 'var(--success)', bg: 'var(--success-dim)' },
  { id: 'ocean-waves',    name: 'Ocean Waves',     categoryTag: 'Nature',  desc: 'Bruit des vagues',     color: 'var(--cyan)',    bg: 'var(--cyan-dim)'    },
];

export default function SoundsScreen() {
  const { settings, updateSettings } = useSettings();
  const { playingId, playPreview, stopPreview } = useSoundPreview();
  const t = getTranslation(settings.language);

  const [activeCategory, setActiveCategory] = useState<string>('Tous');
  const categories = ['Tous', 'Énergie', 'Calme', 'Nature', 'Fun'];
  const selectedSoundId = settings.selectedDefaultSound || 'morning-energy';

  const filteredTracks = activeCategory === 'Tous'
    ? SOUND_TRACKS
    : SOUND_TRACKS.filter(s => s.categoryTag === activeCategory);

  const handleSelect = (id: string) => updateSettings({ selectedDefaultSound: id });

  return (
    <div
      className="animate-fade-in"
      dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
      style={{ paddingBottom: '30px' }}
    >
      {/* Header */}
      <div style={{ marginBottom: '20px', paddingTop: '16px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '0 0 2px 0', letterSpacing: '-0.5px', color: 'var(--text)' }}>
          Sons
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500', margin: 0 }}>
          Prévisualisez et choisissez votre sonnerie.
        </p>
      </div>

      {/* Category filter pills */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', marginBottom: '20px' }}>
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '8px 16px',
                borderRadius: '20px',
                fontWeight: '600',
                fontSize: '12px',
                whiteSpace: 'nowrap',
                border: `1px solid ${isActive ? 'var(--cyan)' : 'var(--border)'}`,
                cursor: 'pointer',
                background: isActive ? 'var(--cyan-dim)' : 'var(--surface)',
                color: isActive ? 'var(--cyan)' : 'var(--text-muted)',
                transition: 'all 0.2s ease',
                flexShrink: 0,
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Sound List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {filteredTracks.map((sound, idx) => {
          const isSelected = selectedSoundId === sound.id;
          const isPlaying = playingId === sound.id;

          return (
            <div
              key={sound.id}
              className="animate-fade-in"
              onClick={() => handleSelect(sound.id)}
              style={{
                background: 'var(--surface)',
                border: `1.5px solid ${isSelected ? sound.color : 'var(--border)'}`,
                borderRadius: '20px',
                padding: '14px 16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
                animationDelay: `${idx * 0.04}s`,
                boxShadow: isSelected ? `0 0 16px ${sound.color}20` : 'none',
              }}
            >
              {/* Left: icon + name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '14px',
                  background: isSelected ? sound.bg : 'var(--elevated)',
                  border: `1px solid ${isSelected ? sound.color + '40' : 'var(--border)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <FiMusic size={18} color={isSelected ? sound.color : 'var(--text-muted)'} />
                </div>
                <div>
                  <h3 style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    margin: '0 0 2px 0',
                    color: isSelected ? sound.color : 'var(--text)',
                  }}>
                    {sound.name}
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0, fontWeight: '500' }}>
                    {sound.categoryTag} · {sound.desc}
                  </p>
                </div>
              </div>

              {/* Right: waveform + play + check */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {isPlaying && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2px', height: '22px' }}>
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                    <span className="waveform-bar" />
                  </div>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    isPlaying ? stopPreview() : playPreview(sound.id);
                  }}
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    background: isPlaying ? 'var(--cyan)' : 'var(--elevated)',
                    color: isPlaying ? '#0B0F1A' : 'var(--text-sub)',
                    border: `1px solid ${isPlaying ? 'transparent' : 'var(--border)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: isPlaying ? 'var(--shadow-cyan)' : 'none',
                    transition: 'all 0.2s ease',
                    flexShrink: 0,
                  }}
                >
                  {isPlaying
                    ? <FiSquare size={14} />
                    : <FiPlay size={15} style={{ marginLeft: '2px' }} />
                  }
                </button>

                {isSelected && (
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: sound.color,
                    color: '#0B0F1A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: `0 0 8px ${sound.color}60`,
                  }}>
                    <FiCheck size={14} strokeWidth={3} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
