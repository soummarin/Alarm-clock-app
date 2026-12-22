'use client';
import React, { useState, useEffect } from 'react';
import { Alarm, ChallengeConfig, ChallengeType, Difficulty } from '@/types';
import { Toggle } from '@/components/ui/Toggle';
import { useSoundPreview } from '@/hooks/useAlarmSound';
import { 
  FiX, 
  FiCheck, 
  FiPlay, 
  FiSquare, 
  FiTrash2, 
  FiClock, 
  FiMusic, 
  FiZap, 
  FiVolume2, 
  FiImage, 
  FiEdit3, 
  FiChevronUp, 
  FiChevronDown, 
  FiHash, 
  FiSmile, 
  FiMove, 
  FiCamera, 
  FiMessageSquare, 
  FiMaximize 
} from 'react-icons/fi';
import { SOUND_TRACKS } from '@/app/sounds/page';
import { PhotoChallengeSetup } from '@/components/challenges';

interface EditAlarmModalProps {
  alarm: Alarm | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedAlarm: Alarm) => void;
  onDelete?: (id: string) => void;
}

const DAYS_NAMES = [
  { id: 1, label: 'L' },
  { id: 2, label: 'M' },
  { id: 3, label: 'M' },
  { id: 4, label: 'J' },
  { id: 5, label: 'V' },
  { id: 6, label: 'S' },
  { id: 0, label: 'D' },
];

const BACKGROUND_OPTIONS = [
  { id: 'sunrise', name: 'Sunrise', gradient: 'linear-gradient(135deg, #FF7A59, #FFB347)' },
  { id: 'nature', name: 'Nature', gradient: 'linear-gradient(135deg, #2ECC71, #1ABC9C)' },
  { id: 'night', name: 'Night', gradient: 'linear-gradient(135deg, #121420, #2C3E50)' },
  { id: 'aesthetic', name: 'Aesthetic', gradient: 'linear-gradient(135deg, #9B88ED, #FF7A59)' },
  { id: 'abstract', name: 'Abstract', gradient: 'linear-gradient(135deg, #3498DB, #8E44AD)' },
];

const CHALLENGES_CATALOG: { id: ChallengeType; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'math', label: 'Math', desc: 'Solve math equations', icon: <FiHash color="var(--primary)" size={18} /> },
  { id: 'emoji', label: 'Memory', desc: 'Remember sequence', icon: <FiSmile color="var(--secondary)" size={18} /> },
  { id: 'shake', label: 'Movement', desc: 'Shake phone repeatedly', icon: <FiMove color="var(--success)" size={18} /> },
  { id: 'photo', label: 'Photo', desc: 'Snap photo of sink/desk', icon: <FiCamera color="var(--accent)" size={18} /> },
  { id: 'expression', label: 'Word', desc: 'Type motivational text', icon: <FiMessageSquare color="var(--primary)" size={18} /> },
  { id: 'qr', label: 'QR Code', desc: 'Scan barcode in room', icon: <FiMaximize color="var(--primary)" size={18} /> },
];

export const EditAlarmModal: React.FC<EditAlarmModalProps> = ({
  alarm,
  isOpen,
  onClose,
  onSave,
  onDelete,
}) => {
  const { playingId, playPreview, stopPreview } = useSoundPreview();

  const [time, setTime] = useState('07:30');
  const [title, setTitle] = useState('');
  const [days, setDays] = useState<number[]>([]);
  const [sound, setSound] = useState('morning-energy');
  const [volume, setVolume] = useState(0.8);
  const [vibration, setVibration] = useState(true);
  const [background, setBackground] = useState('sunrise');
  const [customBgPhoto, setCustomBgPhoto] = useState<string | undefined>(undefined);
  const [snoozeDuration, setSnoozeDuration] = useState(10);
  const [note, setNote] = useState('');
  
  // Multi-challenge state array
  const [selectedChallenges, setSelectedChallenges] = useState<ChallengeConfig[]>([]);
  const [isPhotoSetupOpen, setIsPhotoSetupOpen] = useState(false);

  useEffect(() => {
    if (alarm) {
      setTime(alarm.time || '07:30');
      setTitle(alarm.title || 'University');
      setDays(alarm.days || []);
      setSound(alarm.sound || 'morning-energy');
      setVolume(alarm.volume !== undefined ? alarm.volume : 0.8);
      setVibration(alarm.vibration !== undefined ? alarm.vibration : true);
      setBackground(alarm.background || 'sunrise');
      setCustomBgPhoto(alarm.customBgPhoto);
      setSnoozeDuration(alarm.snoozeDuration !== undefined ? alarm.snoozeDuration : 10);
      setSelectedChallenges(alarm.challenges && alarm.challenges.length > 0 ? alarm.challenges : [{ type: 'math', difficulty: 'medium', count: 3 }]);
      setNote(alarm.challenges?.[0]?.customExpression || '');
    }
  }, [alarm]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setCustomBgPhoto(ev.target.result as string);
          setBackground('custom');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen || !alarm) return null;

  const toggleDay = (dayId: number) => {
    if (days.includes(dayId)) {
      setDays(days.filter(d => d !== dayId));
    } else {
      setDays([...days, dayId].sort());
    }
  };

  const isChallengeSelected = (type: ChallengeType) => {
    return selectedChallenges.some(c => c.type === type);
  };

  const toggleChallenge = (type: ChallengeType) => {
    if (isChallengeSelected(type)) {
      // Prevent unselecting all challenges (must have at least 1)
      if (selectedChallenges.length > 1) {
        setSelectedChallenges(selectedChallenges.filter(c => c.type !== type));
      }
    } else {
      if (type === 'photo') {
        setIsPhotoSetupOpen(true);
        return;
      }
      setSelectedChallenges([
        ...selectedChallenges,
        { type, difficulty: 'medium', count: 3, shakeTarget: 15 }
      ]);
    }
  };

  const moveChallengeOrder = (index: number, direction: 'up' | 'down') => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= selectedChallenges.length) return;
    const arr = [...selectedChallenges];
    const temp = arr[index];
    arr[index] = arr[newIdx];
    arr[newIdx] = temp;
    setSelectedChallenges(arr);
  };

  const updateChallengeDifficulty = (type: ChallengeType, difficulty: Difficulty) => {
    setSelectedChallenges(selectedChallenges.map(c => c.type === type ? { ...c, difficulty } : c));
  };

  const handleSave = () => {
    const updatedAlarm: Alarm = {
      ...alarm,
      time,
      title: title.trim() || 'Alarm',
      days,
      sound,
      volume,
      vibration,
      background,
      customBgPhoto,
      snoozeDuration,
      challenges: selectedChallenges.map(c => ({
        ...c,
        customExpression: note ? note : c.customExpression
      }))
    };
    onSave(updatedAlarm);
    onClose();
  };

  const handleDelete = () => {
    if (onDelete && alarm) {
      onDelete(alarm.id);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet animate-slide-up" onClick={(e) => e.stopPropagation()}>
        
        {/* Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, letterSpacing: '-0.5px' }}>Modifier l'Alarme</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, fontWeight: '600' }}>Personnalisez vos réveils</p>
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* TIME SECTION */}
          <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <FiClock size={14} color="var(--primary)" /> Heure du réveil
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="display-time"
              style={{
                width: '100%',
                fontSize: '2.2rem',
                fontWeight: '700',
                color: 'var(--text-color)',
                textAlign: 'center',
                background: 'var(--card-secondary)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                border: '1px solid var(--card-border)'
              }}
            />
          </div>

          {/* TITLE INPUT */}
          <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
              <FiEdit3 size={14} color="var(--primary)" /> Nom de l'alarme
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="ex: University, Coding, Gym..."
              style={{
                width: '100%',
                fontSize: '1.05rem',
                fontWeight: '700',
                color: 'var(--text-color)',
                background: 'var(--card-secondary)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                border: '1px solid var(--card-border)'
              }}
            />
          </div>

          {/* REPEAT DAYS */}
          <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '12px' }}>
              Répétition
            </label>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
              {DAYS_NAMES.map((d) => {
                const isSelected = days.includes(d.id);
                return (
                  <button
                    key={d.id}
                    onClick={() => toggleDay(d.id)}
                    style={{
                      flex: 1,
                      height: '42px',
                      borderRadius: '50%',
                      fontWeight: '800',
                      fontSize: '0.95rem',
                      background: isSelected ? 'var(--primary)' : 'var(--card-secondary)',
                      color: isSelected ? 'white' : 'var(--text-color)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* MULTI-CHALLENGE SELECTION & ORDERING */}
          <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '6px', margin: 0 }}>
                <FiZap size={14} color="var(--primary)" /> Défis de Réveil (Multi-sélection)
              </label>
              <span style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--primary)', background: 'var(--primary-light)', padding: '3px 9px', borderRadius: '12px' }}>
                {selectedChallenges.length} sélectionné(s)
              </span>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '14px' }}>
              Sélectionnez et ordonnez les défis à valider pour éteindre l'alarme.
            </p>

            {/* Catalog Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
              {CHALLENGES_CATALOG.map((c) => {
                const selected = isChallengeSelected(c.id);
                const selectedIdx = selectedChallenges.findIndex(sc => sc.type === c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => toggleChallenge(c.id)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--radius-md)',
                      textAlign: 'left',
                      background: selected ? 'var(--primary-light)' : 'var(--card-secondary)',
                      border: selected ? '2px solid var(--primary)' : '1px solid var(--card-border)',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {c.icon}
                        <span style={{ fontWeight: '800', fontSize: '0.9rem', color: selected ? 'var(--primary)' : 'var(--text-color)' }}>
                          {c.label}
                        </span>
                      </div>

                      {selected && (
                        <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '800' }}>
                          {selectedIdx + 1}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                      {c.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* SELECTED CHALLENGES ORDER LIST */}
            {selectedChallenges.length > 0 && (
              <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '14px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '10px' }}>
                  Ordre & Difficulté des Défis
                </label>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {selectedChallenges.map((sc, idx) => {
                    const catItem = CHALLENGES_CATALOG.find(c => c.id === sc.type);
                    const labelMap: Record<Difficulty, string> = { easy: 'Gentle', medium: 'Normal', hard: 'Beast', extreme: 'Beast' };

                    return (
                      <div
                        key={sc.type}
                        style={{
                          background: 'var(--card-secondary)',
                          padding: '10px 14px',
                          borderRadius: 'var(--radius-md)',
                          border: '1px solid var(--card-border)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ background: 'var(--primary)', color: 'white', fontWeight: '800', fontSize: '0.8rem', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {idx + 1}
                          </span>
                          <div>
                            <span style={{ fontWeight: '800', fontSize: '0.9rem', color: 'var(--text-color)' }}>
                              {catItem?.label || sc.type}
                            </span>
                          </div>
                        </div>

                        {/* Difficulty Selector Pills */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => {
                            const isSel = (sc.difficulty || 'medium') === diff;
                            return (
                              <button
                                key={diff}
                                onClick={() => updateChallengeDifficulty(sc.type, diff)}
                                style={{
                                  padding: '4px 8px',
                                  borderRadius: '12px',
                                  fontSize: '0.75rem',
                                  fontWeight: '800',
                                  background: isSel ? 'var(--primary)' : 'var(--card-bg)',
                                  color: isSel ? 'white' : 'var(--text-secondary)',
                                  border: 'none',
                                  cursor: 'pointer'
                                }}
                              >
                                {labelMap[diff]}
                              </button>
                            );
                          })}

                          {/* Reordering Up / Down buttons */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginLeft: '6px' }}>
                            <button
                              disabled={idx === 0}
                              onClick={() => moveChallengeOrder(idx, 'up')}
                              style={{ background: 'none', border: 'none', cursor: idx === 0 ? 'default' : 'pointer', opacity: idx === 0 ? 0.3 : 1 }}
                            >
                              <FiChevronUp size={14} color="var(--text-color)" />
                            </button>
                            <button
                              disabled={idx === selectedChallenges.length - 1}
                              onClick={() => moveChallengeOrder(idx, 'down')}
                              style={{ background: 'none', border: 'none', cursor: idx === selectedChallenges.length - 1 ? 'default' : 'pointer', opacity: idx === selectedChallenges.length - 1 ? 0.3 : 1 }}
                            >
                              <FiChevronDown size={14} color="var(--text-color)" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* SOUND SELECTION */}
          <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
              <FiMusic size={14} color="var(--primary)" /> Sonnerie
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {SOUND_TRACKS.map((s) => {
                const isSelected = sound === s.id;
                const isPlaying = playingId === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => setSound(s.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      background: isSelected ? 'var(--primary-light)' : 'var(--card-secondary)',
                      border: isSelected ? '1px solid var(--primary)' : '1px solid transparent',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: '800', fontSize: '0.95rem', color: isSelected ? 'var(--primary)' : 'var(--text-color)' }}>
                        {s.name}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isPlaying) stopPreview();
                        else playPreview(s.id);
                      }}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: isPlaying ? 'var(--primary)' : 'var(--card-bg)',
                        color: isPlaying ? 'white' : 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {isPlaying ? <FiSquare size={12} /> : <FiPlay size={14} style={{ marginLeft: '2px' }} />}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Volume Slider */}
            <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <FiVolume2 size={18} color="var(--primary)" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                style={{ flex: 1, accentColor: 'var(--primary)' }}
              />
              <span style={{ fontSize: '0.85rem', fontWeight: '800', width: '36px', textAlign: 'right' }}>
                {Math.round(volume * 100)}%
              </span>
            </div>
          </div>

          {/* BACKGROUND VIBE */}
          <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
              <FiImage size={14} color="var(--primary)" /> Fond Visuel
            </label>
            <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px', alignItems: 'center' }}>
              {BACKGROUND_OPTIONS.map((bg) => {
                const isSel = background === bg.id;
                return (
                  <button
                    key={bg.id}
                    onClick={() => setBackground(bg.id)}
                    style={{
                      padding: '10px 16px',
                      borderRadius: 'var(--radius-md)',
                      background: bg.gradient,
                      color: 'white',
                      fontWeight: '800',
                      fontSize: '0.85rem',
                      border: isSel ? '3px solid white' : 'none',
                      boxShadow: isSel ? '0 0 0 2px var(--primary)' : 'none',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {bg.name}
                  </button>
                );
              })}

              <label style={{
                padding: '10px 16px',
                borderRadius: 'var(--radius-md)',
                background: background === 'custom' ? 'var(--primary)' : 'var(--card-secondary)',
                color: background === 'custom' ? 'white' : 'var(--text-color)',
                fontWeight: '800',
                fontSize: '0.85rem',
                border: background === 'custom' ? '3px solid white' : '1px solid var(--card-border)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}>
                <FiCamera size={14} /> {customBgPhoto ? 'Photo chargée' : 'Photo perso'}
                <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
              </label>
            </div>
          </div>

          {/* SNOOZE & VIBRATION */}
          <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-lg)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-color)' }}>Vibration</span>
              <Toggle checked={vibration} onChange={() => setVibration(!vibration)} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid var(--card-border)' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-color)' }}>Répétition (Snooze)</span>
              <select
                value={snoozeDuration}
                onChange={(e) => setSnoozeDuration(parseInt(e.target.value))}
                style={{
                  background: 'var(--card-secondary)',
                  color: 'var(--text-color)',
                  fontWeight: '800',
                  padding: '8px 14px',
                  borderRadius: '16px',
                  fontSize: '0.9rem'
                }}
              >
                <option value={0}>Désactivé</option>
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
              </select>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
            <button
              onClick={handleSave}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: 'var(--radius-xl)',
                background: 'var(--primary)',
                color: 'white',
                fontSize: '1.05rem',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 8px 24px var(--primary-light)',
                cursor: 'pointer'
              }}
            >
              <FiCheck size={20} /> Enregistrer l'alarme
            </button>

            {onDelete && (
              <button
                onClick={handleDelete}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 'var(--radius-xl)',
                  background: 'transparent',
                  color: 'var(--danger)',
                  border: '1px solid var(--danger)',
                  fontSize: '0.95rem',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: 'pointer'
                }}
              >
                <FiTrash2 size={18} /> Supprimer cette alarme
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Photo Challenge Setup Modal */}
      {isPhotoSetupOpen && (
        <div className="modal-overlay" onClick={() => setIsPhotoSetupOpen(false)}>
          <div className="modal-sheet animate-slide-up" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: 'var(--text-color)' }}>
                Configuration Photo
              </h2>
              <button onClick={() => setIsPhotoSetupOpen(false)} style={{ background: 'var(--card-secondary)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiX size={16} color="var(--text-color)" />
              </button>
            </div>
            <PhotoChallengeSetup
              onCapture={(base64) => {
                setSelectedChallenges(prev => {
                  if (prev.some(c => c.type === 'photo')) {
                    return prev.map(c => c.type === 'photo' ? { ...c, photoTarget: base64 } : c);
                  }
                  return [...prev, { type: 'photo', difficulty: 'medium', photoTarget: base64 }];
                });
                setIsPhotoSetupOpen(false);
              }}
              onSkip={() => {
                setSelectedChallenges(prev => {
                  if (prev.some(c => c.type === 'photo')) return prev;
                  return [...prev, { type: 'photo', difficulty: 'medium' }];
                });
                setIsPhotoSetupOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
