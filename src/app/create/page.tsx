'use client';
import React, { useState } from 'react';
import { useAlarms, useSettings } from '@/context/AppProvider';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { TimeWheelPicker } from '@/components/ui/TimeWheelPicker';
import { QRSetupModal } from '@/components/challenges/QRSetupModal';
import { 
  FiArrowLeft, 
  FiCheck, 
  FiMusic, 
  FiZap, 
  FiAlertTriangle, 
  FiHash, 
  FiMessageSquare, 
  FiMove, 
  FiMaximize, 
  FiSmile, 
  FiPlay, 
  FiSquare, 
  FiChevronRight,
  FiCamera,
  FiChevronUp,
  FiChevronDown
} from 'react-icons/fi';
import { ChallengeConfig, ChallengeType, Difficulty } from '@/types';
import { getTranslation } from '@/i18n/translations';
import { SOUND_TRACKS } from '@/app/sounds/page';
import { useSoundPreview } from '@/hooks/useAlarmSound';
import { PhotoChallengeSetup } from '@/components/challenges';

const CHALLENGES_CATALOG: { id: ChallengeType; label: string; desc: string; icon: React.ReactNode }[] = [
  { id: 'math', label: 'Math', desc: 'Solve math equations', icon: <FiHash color="var(--primary)" size={18} /> },
  { id: 'emoji', label: 'Memory', desc: 'Remember sequence', icon: <FiSmile color="var(--secondary)" size={18} /> },
  { id: 'shake', label: 'Movement', desc: 'Shake phone repeatedly', icon: <FiMove color="var(--success)" size={18} /> },
  { id: 'photo', label: 'Photo', desc: 'Snap photo of sink/desk', icon: <FiCamera color="var(--accent)" size={18} /> },
  { id: 'expression', label: 'Word', desc: 'Type motivational text', icon: <FiMessageSquare color="var(--primary)" size={18} /> },
  { id: 'qr', label: 'QR Code', desc: 'Scan barcode in room', icon: <FiMaximize color="var(--primary)" size={18} /> },
];

export default function CreateAlarm() {
  const { addAlarm } = useAlarms();
  const { settings } = useSettings();
  const router = useRouter();
  const t = getTranslation(settings.language);
  const { playingId, playPreview, stopPreview } = useSoundPreview();

  // Form State
  const [time, setTime] = useState('07:30');
  const [title, setTitle] = useState('University');
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [modeType, setModeType] = useState<'simple' | 'puzzle'>('puzzle');
  const [sound, setSound] = useState('morning-energy');
  const [background, setBackground] = useState('sunrise');
  const [customBgPhoto, setCustomBgPhoto] = useState<string | undefined>(undefined);
  const [qrCodeValue, setQrCodeValue] = useState<string>('');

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
  
  // Multi-challenge state
  const [selectedChallenges, setSelectedChallenges] = useState<ChallengeConfig[]>([
    { type: 'math', difficulty: 'medium', count: 3 }
  ]);
  
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isPhotoSetupOpen, setIsPhotoSetupOpen] = useState(false);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  const isChallengeSelected = (type: ChallengeType) => {
    return selectedChallenges.some(c => c.type === type);
  };

  const toggleChallenge = (type: ChallengeType) => {
    if (isChallengeSelected(type)) {
      if (selectedChallenges.length > 1) {
        setSelectedChallenges(selectedChallenges.filter(c => c.type !== type));
      }
    } else {
      if (type === 'qr' && !qrCodeValue) {
        setIsQRModalOpen(true);
      }
      if (type === 'photo') {
        setIsPhotoSetupOpen(true);
        return; // don't add until photo captured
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

  const handleSave = () => {
    if (modeType === 'puzzle' && selectedChallenges.some(c => c.type === 'qr') && !qrCodeValue) {
      setErrorToast("Veuillez configurer un QR Code cible avant de sauvegarder.");
      setIsQRModalOpen(true);
      return;
    }

    addAlarm({
      time,
      title: title.trim() || 'Alarme',
      days,
      sound,
      volume: 1.0,
      background,
      customBgPhoto,
      challenges: modeType === 'puzzle'
        ? selectedChallenges.map(c => ({
            ...c,
            qrCodeValue: c.type === 'qr' ? qrCodeValue : c.qrCodeValue,
          }))
        : [],
      snoozeDuration: 5,
      vibration: true,
      isActive: true,
    });
    router.push('/');
  };

  return (
    <div dir={settings.language === 'ar' ? 'rtl' : 'ltr'} style={{ padding: '16px', display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg-color)' }}>
      
      {/* Header Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <Link href="/" style={{ padding: '8px', background: 'var(--card-bg)', borderRadius: '50%', boxShadow: 'var(--shadow-sm)', cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
          <FiArrowLeft size={20} color="var(--text-color)" />
        </Link>
        <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0 }}>Nouvelle Alarme</h2>
        <button onClick={handleSave} style={{ background: 'var(--primary)', color: 'white', padding: '8px 16px', borderRadius: '20px', fontWeight: '800', border: 'none', cursor: 'pointer' }}>
          Enregistrer
        </button>
      </div>

      {errorToast && (
        <div style={{ background: 'var(--danger)', color: 'white', padding: '12px 16px', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', fontWeight: '800', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiAlertTriangle size={18} /> {errorToast}
        </div>
      )}

      <div style={{ flex: 1, paddingBottom: '90px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* 1. NATIVE TIME WHEEL PICKER */}
        <Card style={{ padding: '20px 10px', textAlign: 'center' }}>
          <TimeWheelPicker value={time} onChange={setTime} />
        </Card>

        {/* 2. ALARM LABEL TEXT INPUT */}
        <Card style={{ padding: '16px 20px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Nom de l'alarme</label>
          <input 
            type="text" 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: University, Coding, Gym..."
            style={{ width: '100%', padding: '12px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--card-border)', background: 'var(--card-secondary)', fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-color)', outline: 'none' }}
          />
        </Card>

        {/* 3. REPEAT DAYS SELECTOR */}
        <Card style={{ padding: '16px 20px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '12px' }}>Répétition</label>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
            {['D','L','M','M','J','V','S'].map((d, i) => {
              const isSelected = days.includes(i);
              return (
                <button 
                  key={i}
                  onClick={() => setDays(isSelected ? days.filter(day => day !== i) : [...days, i])}
                  style={{ 
                    flex: 1, 
                    aspectRatio: '1', 
                    borderRadius: '50%', 
                    background: isSelected ? 'var(--primary)' : 'var(--card-secondary)', 
                    color: isSelected ? 'white' : 'var(--text-color)',
                    fontWeight: '800', 
                    fontSize: '0.9rem', 
                    border: 'none', 
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {d}
                </button>
              )
            })}
          </div>
        </Card>

        {/* 4. MODE & MULTI-CHALLENGE SELECTOR */}
        <Card style={{ padding: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '12px' }}>Mode de Réveil</label>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
            <button
              onClick={() => setModeType('simple')}
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-lg)',
                fontWeight: '800',
                fontSize: '1rem',
                border: 'none',
                cursor: 'pointer',
                background: modeType === 'simple' ? 'var(--primary)' : 'var(--card-secondary)',
                color: modeType === 'simple' ? 'white' : 'var(--text-color)',
                boxShadow: modeType === 'simple' ? '0 6px 18px var(--primary-light)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              Mode Simple
            </button>

            <button
              onClick={() => setModeType('puzzle')}
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-lg)',
                fontWeight: '800',
                fontSize: '1rem',
                border: 'none',
                cursor: 'pointer',
                background: modeType === 'puzzle' ? 'var(--primary)' : 'var(--card-secondary)',
                color: modeType === 'puzzle' ? 'white' : 'var(--text-color)',
                boxShadow: modeType === 'puzzle' ? '0 6px 18px var(--primary-light)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              Mode Challenge
            </button>
          </div>

          {modeType === 'puzzle' && (
            <div style={{ marginTop: '16px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '10px' }}>
                Sélectionnez les Défis (Multi-choix)
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
                {CHALLENGES_CATALOG.map(c => {
                  const selected = isChallengeSelected(c.id);
                  const selectedIdx = selectedChallenges.findIndex(sc => sc.type === c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => toggleChallenge(c.id)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: selected ? 'var(--primary-light)' : 'var(--card-secondary)',
                        border: selected ? '2px solid var(--primary)' : '1px solid var(--card-border)',
                        fontWeight: '800',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {c.icon}
                        <span style={{ color: selected ? 'var(--primary)' : 'var(--text-color)' }}>{c.label}</span>
                      </div>
                      {selected && (
                        <span style={{ width: '20px', height: '20px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '800' }}>
                          {selectedIdx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Order List */}
              {selectedChallenges.length > 1 && (
                <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '12px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                    Ordre de passage des défis
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {selectedChallenges.map((sc, idx) => {
                      const item = CHALLENGES_CATALOG.find(c => c.id === sc.type);
                      return (
                        <div key={sc.type} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--card-secondary)', padding: '8px 12px', borderRadius: 'var(--radius-md)' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-color)' }}>
                            {idx + 1}. {item?.label}
                          </span>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button disabled={idx === 0} onClick={() => moveChallengeOrder(idx, 'up')} style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: idx === 0 ? 0.3 : 1 }}>
                              <FiChevronUp size={14} color="var(--text-color)" />
                            </button>
                            <button disabled={idx === selectedChallenges.length - 1} onClick={() => moveChallengeOrder(idx, 'down')} style={{ background: 'none', border: 'none', cursor: idx === selectedChallenges.length - 1 ? 'default' : 'pointer', opacity: idx === selectedChallenges.length - 1 ? 0.3 : 1 }}>
                              <FiChevronDown size={14} color="var(--text-color)" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* 5. SOUND SELECTION LIST */}
        <Card style={{ padding: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-secondary)', marginBottom: '14px' }}>Sonnerie d'Alarme</label>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {SOUND_TRACKS.map(s => {
              const isSelected = sound === s.id;
              const isPlaying = playingId === s.id;

              return (
                <div 
                  key={s.id}
                  onClick={() => setSound(s.id)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: isSelected ? 'var(--primary-light)' : 'var(--card-secondary)',
                    border: isSelected ? '1px solid var(--primary)' : '1px solid transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FiMusic size={20} color={isSelected ? 'var(--primary)' : 'var(--text-secondary)'} />
                    <div>
                      <h4 style={{ fontSize: '1rem', fontWeight: '800', margin: '0 0 2px 0', color: isSelected ? 'var(--primary)' : 'var(--text-color)' }}>{s.name}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0, fontWeight: '600' }}>{s.desc}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isPlaying) stopPreview();
                        else playPreview(s.id);
                      }}
                      style={{ width: '36px', height: '36px', borderRadius: '50%', background: isPlaying ? 'var(--primary)' : 'var(--card-bg)', color: isPlaying ? 'white' : 'var(--primary)', border: '1px solid var(--card-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      {isPlaying ? <FiSquare size={14} /> : <FiPlay size={15} style={{ marginLeft: '2px' }} />}
                    </button>

                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: isSelected ? 'var(--primary)' : 'transparent', border: isSelected ? 'none' : '2px solid var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                      {isSelected && <FiCheck size={14} />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

      </div>

      <QRSetupModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        onConfirm={(code) => {
          setQrCodeValue(code);
          setErrorToast(null);
        }}
        initialValue={qrCodeValue}
      />

      {/* Photo Challenge Setup Modal */}
      {isPhotoSetupOpen && (
        <div className="modal-overlay" onClick={() => setIsPhotoSetupOpen(false)}>
          <div className="modal-sheet animate-slide-up" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: 'var(--text-color)' }}>
                Configuration Photo
              </h2>
              <button onClick={() => setIsPhotoSetupOpen(false)} style={{ background: 'var(--card-secondary)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FiArrowLeft size={16} color="var(--text-color)" />
              </button>
            </div>
            <PhotoChallengeSetup
              onCapture={(base64) => {
                setSelectedChallenges(prev => {
                  // Add photo challenge with reference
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
}
