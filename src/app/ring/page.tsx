'use client';
import React, { useState, useEffect } from 'react';
import { useAlarms, useStats, useSettings } from '@/context/AppProvider';
import { useRouter } from 'next/navigation';
import { ExpressionChallenge, MathChallenge, ShakeChallenge, PhotoChallenge, QRChallenge, EmojiChallenge, TapChallenge, GenericChallenge } from '@/components/challenges';
import { FiClock, FiCheck, FiTrendingUp, FiAward, FiArrowRight, FiX } from 'react-icons/fi';
import { useAlarmSound } from '@/hooks/useAlarmSound';
import { getTranslation } from '@/i18n/translations';

export default function RingingScreen() {
  const { activeAlarm, setActiveAlarm } = useAlarms();
  const { recordCompletion, stats } = useStats();
  const { settings } = useSettings();
  const router = useRouter();
  const t = getTranslation(settings.language);
  
  const [currentChallengeIdx, setCurrentChallengeIdx] = useState(0);
  const [isSnoozed, setIsSnoozed] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [actualTime, setActualTime] = useState('');

  // Trigger Sound AudioContext
  useAlarmSound(!!activeAlarm && !completed, activeAlarm?.sound || 'morning-energy');

  useEffect(() => {
    if (!activeAlarm && !completed) {
      router.push('/');
    }
  }, [activeAlarm, completed, router]);

  useEffect(() => {
    if (!activeAlarm || completed) return;
    
    let interval: NodeJS.Timeout;
    if (activeAlarm.vibration && navigator.vibrate) {
       interval = setInterval(() => {
         navigator.vibrate([1000, 500]);
       }, 1500);
    }

    return () => {
      if (interval) clearInterval(interval);
      if (navigator.vibrate) navigator.vibrate(0);
    };
  }, [activeAlarm, completed]);

  if (!activeAlarm && !completed) return null;

  const handleChallengeComplete = () => {
    if (activeAlarm && currentChallengeIdx < activeAlarm.challenges.length - 1) {
      setCurrentChallengeIdx(prev => prev + 1);
    } else {
      const now = new Date();
      setActualTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setCompleted(true);
      recordCompletion(isSnoozed, activeAlarm ? activeAlarm.challenges.length : 1);
    }
  };

  const handleSnooze = () => {
    setIsSnoozed(true);
    setActiveAlarm(null);
    router.push('/');
  };

  const handleClose = () => {
    setActiveAlarm(null);
    router.push('/');
  };

  const handleGoToStats = () => {
    setActiveAlarm(null);
    router.push('/stats');
  };

  // CONCEPT B: PREMIUM GLASSMORPHISM WAKE-UP CONFIRMED SCREEN
  if (completed) {
    const confettiItems = Array.from({ length: 28 });
  const CONFETTI_COLORS = ['var(--cyan)', 'var(--coral)', 'var(--violet)', 'var(--success)', '#FFFFFF'];

    return (
      <div 
        className="animate-fade-in" 
        dir={settings.language === 'ar' ? 'rtl' : 'ltr'} 
        style={{ 
          position: 'fixed', 
          top: 0, left: 0, right: 0, bottom: 0, 
          background: 'var(--bg)', 
          zIndex: 1000, 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          padding: '24px',
          overflow: 'hidden'
        }}
      >
        {/* Ambient glow orbs */}
        <div style={{ position: 'absolute', top: '10%', left: '20%', width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,240,255,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '20%', right: '10%', width: '180px', height: '180px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,107,74,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Confetti */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          {confettiItems.map((_, i) => (
            <div 
              key={i} 
              className="confetti-particle"
              style={{ 
                left: `${(i / confettiItems.length) * 100 + Math.random() * 5}%`, 
                top: `${Math.random() * -15}%`, 
                background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                animationDelay: `${(i * 0.08).toFixed(2)}s`,
                animationDuration: `${2.2 + Math.random() * 1.2}s`,
                borderRadius: i % 3 === 0 ? '50%' : '2px',
              }} 
            />
          ))}
        </div>

        {/* Close button */}
        <button 
          onClick={handleClose}
          style={{
            position: 'absolute',
            top: '24px',
            right: '24px',
            background: 'var(--elevated)',
            border: '1px solid var(--border)',
            color: 'var(--text-sub)',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 10
          }}
        >
          <FiX size={18} />
        </button>

        {/* Main card */}
        <div 
          className="animate-scale-in"
          style={{
            width: '100%',
            maxWidth: '380px',
            background: 'var(--surface)',
            border: '1px solid rgba(0,240,255,0.2)',
            boxShadow: '0 0 40px rgba(0,240,255,0.10), 0 20px 48px rgba(0,0,0,0.5)',
            borderRadius: '32px',
            padding: '36px 24px',
            textAlign: 'center',
            position: 'relative',
            zIndex: 5,
            overflow: 'hidden',
          }}
        >
          {/* Top accent line */}
          <div style={{ position: 'absolute', top: 0, left: '40px', right: '40px', height: '2px', background: 'linear-gradient(90deg, transparent, var(--cyan), transparent)' }} />

          {/* Checkmark */}
          <div style={{ width: '72px', height: '72px', borderRadius: '24px', background: 'var(--cyan-dim)', border: '1px solid rgba(0,240,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto', boxShadow: 'var(--shadow-cyan)' }}>
            <FiCheck size={34} color="var(--cyan)" strokeWidth={2.5} />
          </div>

          <h1 className="text-gradient-cyan" style={{ fontSize: '2rem', fontWeight: '800', margin: '0 0 6px 0', letterSpacing: '-0.5px' }}>
            Levé !
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: '500', margin: '0 0 24px 0' }}>
            Challenge terminé avec succès.
          </p>

          {/* Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
            <div style={{ background: 'var(--elevated)', border: '1px solid var(--border)', padding: '14px', borderRadius: '16px', textAlign: 'left' }}>
              <p style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.2px', color: 'var(--text-muted)', fontWeight: '600', margin: '0 0 4px 0' }}>Alarme → Réel</p>
              <p style={{ fontSize: '1.1rem', fontWeight: '800', margin: 0, color: 'var(--text)' }}>{activeAlarm?.time} → {actualTime}</p>
            </div>
            <div style={{ background: 'var(--elevated)', border: '1px solid var(--border)', padding: '14px', borderRadius: '16px', textAlign: 'left' }}>
              <p style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1.2px', color: 'var(--text-muted)', fontWeight: '600', margin: '0 0 4px 0' }}>Série</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FiTrendingUp color="var(--success)" size={16} />
                <p style={{ fontSize: '1.1rem', fontWeight: '800', margin: 0, color: 'var(--success)' }}>{stats.currentStreak} jours</p>
              </div>
            </div>
          </div>

          {/* Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--cyan-dim)', border: '1px solid rgba(0,240,255,0.2)', padding: '12px 16px', borderRadius: '16px', marginBottom: '24px', textAlign: 'left' }}>
            <FiAward size={22} color="var(--cyan)" />
            <div>
              <p style={{ fontSize: '13px', fontWeight: '700', margin: 0, color: 'var(--text)' }}>Early Bird</p>
              <p style={{ fontSize: '11px', margin: 0, color: 'var(--text-muted)', fontWeight: '500' }}>Série de réveil maintenue</p>
            </div>
          </div>

          {/* Action */}
          <button
            onClick={handleGoToStats}
            style={{
              width: '100%',
              padding: '15px',
              borderRadius: '20px',
              background: 'var(--cyan)',
              color: '#0B0F1A',
              fontSize: '14px',
              fontWeight: '800',
              border: 'none',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-cyan)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              letterSpacing: '0.3px',
            }}
          >
            Voir ma progression <FiArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const challenges = activeAlarm!.challenges;
  const currentChallenge = challenges[currentChallengeIdx];

  const renderChallenge = () => {
    if (!currentChallenge) return null;
    switch(currentChallenge.type) {
      case 'expression': return <ExpressionChallenge onComplete={handleChallengeComplete} config={currentChallenge} />;
      case 'math': return <MathChallenge onComplete={handleChallengeComplete} config={currentChallenge} />;
      case 'shake': return <ShakeChallenge onComplete={handleChallengeComplete} config={currentChallenge} />;
      case 'photo': return <PhotoChallenge onComplete={handleChallengeComplete} config={currentChallenge} />;
      case 'qr': return <QRChallenge onComplete={handleChallengeComplete} config={currentChallenge} />;
      case 'emoji': return <EmojiChallenge onComplete={handleChallengeComplete} config={currentChallenge} />;
      case 'tap': return <TapChallenge onComplete={handleChallengeComplete} config={currentChallenge} />;
      default: return <GenericChallenge onComplete={handleChallengeComplete} config={currentChallenge} />;
    }
  };

  const bgStyles: Record<string, string> = {
    'sunrise':   'linear-gradient(160deg, #1A0D0A 0%, #0B0F1A 100%)',
    'ocean':     'linear-gradient(160deg, #071928 0%, #0B0F1A 100%)',
    'dark':      'linear-gradient(160deg, #070B14 0%, #0B0F1A 100%)',
    'abstract':  'linear-gradient(160deg, #150B28 0%, #0B0F1A 100%)',
    'nature':    'linear-gradient(160deg, #081A12 0%, #0B0F1A 100%)',
    'aesthetic': 'linear-gradient(160deg, #12091A 0%, #0B0F1A 100%)',
    'default':   'linear-gradient(160deg, #0B1420 0%, #0B0F1A 100%)'
  };
  
  const bg = activeAlarm?.customBgPhoto 
    ? `linear-gradient(rgba(0,0,0,0.55), rgba(11,15,26,0.85)), url(${activeAlarm.customBgPhoto}) center/cover no-repeat`
    : (bgStyles[activeAlarm!.background] || bgStyles['default']);

  return (
    <div dir={settings.language === 'ar' ? 'rtl' : 'ltr'} style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: bg,
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      color: 'white',
      overflow: 'hidden'
    }}>
      <div style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 60%)', animation: 'pulse-soft 4s infinite' }} />

      <div style={{ position: 'relative', flex: 1, padding: '36px 20px', display: 'flex', flexDirection: 'column', zIndex: 1, background: 'rgba(0,0,0,0.15)' }}>
        
        <header className="animate-slide-up" style={{ textAlign: 'center', marginBottom: '28px', marginTop: '16px' }}>
          <h1 className="display-time" style={{ fontSize: 'clamp(4.2rem, 15vw, 5.8rem)', fontWeight: '700', margin: '0', lineHeight: 1, letterSpacing: '-2px' }}>{activeAlarm!.time}</h1>
          <p style={{ fontSize: '1.4rem', fontWeight: '800', margin: '10px 0 0 0', opacity: 0.95 }}>{activeAlarm!.title}</p>
        </header>

        <div className="animate-fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', animationDelay: '0.2s' }}>
          <div style={{ background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', padding: '28px 20px', borderRadius: 'var(--radius-xl)', border: '1px solid rgba(255,255,255,0.25)', boxShadow: '0 24px 48px rgba(0,0,0,0.2)' }}>
            {challenges.length > 1 && (
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '800', background: 'rgba(255,255,255,0.25)', color: 'white', padding: '4px 14px', borderRadius: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  {settings.language === 'en' ? `Challenge ${currentChallengeIdx + 1} of ${challenges.length}` : `Défi ${currentChallengeIdx + 1} sur ${challenges.length}`}
                </span>
              </div>
            )}
            {renderChallenge()}
          </div>
        </div>

        <div className="animate-slide-up" style={{ marginTop: '28px', display: 'flex', justifyContent: 'center', paddingBottom: '16px', animationDelay: '0.4s' }}>
          {activeAlarm!.snoozeDuration > 0 && (
            <button 
              onClick={handleSnooze}
              style={{ background: 'rgba(255,255,255,0.25)', color: 'white', padding: '16px 36px', borderRadius: '30px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '800', backdropFilter: 'blur(8px)', cursor: 'pointer', transition: 'background 0.2s', border: '1px solid rgba(255,255,255,0.3)' }}
            >
              <FiClock size={18} /> Répéter {activeAlarm!.snoozeDuration} min
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
