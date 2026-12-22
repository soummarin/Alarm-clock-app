'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Difficulty, ChallengeConfig } from '@/types';
import { Button } from '../ui/Button';
import {
  FiCheckCircle, FiCamera, FiMaximize, FiZap, FiAlertTriangle,
  FiRefreshCw, FiCheck, FiX, FiEye, FiEyeOff, FiArrowRight,
} from 'react-icons/fi';

/* ─── Shared styles ─────────────────────────────────────────── */
const S = {
  wrap: { textAlign: 'center' as const, color: 'white' },
  title: { fontSize: '1.3rem', fontWeight: '800', marginBottom: '10px', color: 'white' },
  sub: { fontSize: '0.9rem', opacity: 0.8, fontWeight: '600', marginBottom: '16px' },
  card: {
    padding: '20px',
    borderRadius: '20px',
    background: 'rgba(255,255,255,0.12)',
    border: '1px solid rgba(255,255,255,0.25)',
    backdropFilter: 'blur(12px)',
    marginBottom: '18px',
  },
  btn: (accent = '#fff') => ({
    width: '100%',
    padding: '16px',
    borderRadius: '20px',
    background: accent,
    color: accent === '#fff' ? '#0B0F1A' : 'white',
    fontSize: '1rem',
    fontWeight: '800',
    border: 'none',
    cursor: 'pointer' as const,
    display: 'flex',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: '8px',
    transition: 'opacity 0.2s ease',
  }),
  error: {
    background: 'rgba(248,113,113,0.3)',
    border: '1px solid rgba(248,113,113,0.5)',
    borderRadius: '14px',
    padding: '10px 14px',
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'white',
    marginBottom: '12px',
    display: 'flex', alignItems: 'center' as const, justifyContent: 'center' as const, gap: '6px',
  },
  success: {
    background: 'rgba(52,211,153,0.3)',
    border: '1px solid rgba(52,211,153,0.5)',
    borderRadius: '14px',
    padding: '10px 14px',
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'white',
    marginBottom: '12px',
    display: 'flex', alignItems: 'center' as const, justifyContent: 'center' as const, gap: '6px',
  },
};

interface ChallengeProps {
  onComplete: () => void;
  config: ChallengeConfig;
}

/* ════════════════════════════════════════════════════════════
   1. EXPRESSION / WORD CHALLENGE
   User must TYPE the exact phrase shown on screen
   ════════════════════════════════════════════════════════════ */
export const ExpressionChallenge: React.FC<ChallengeProps> = ({ onComplete, config }) => {
  const target = (config.customExpression || "Je suis réveillé et prêt").replace(/^"(.*)"$/, '$1');
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().toLowerCase() === target.toLowerCase()) {
      onComplete();
    } else {
      setError(true);
      setShake(true);
      setInput('');
      setTimeout(() => { setError(false); setShake(false); }, 800);
    }
  };

  return (
    <div style={S.wrap}>
      <h3 style={S.title}>Recopie cette phrase</h3>

      {/* Target phrase */}
      <div style={{ ...S.card, marginBottom: '16px' }}>
        <p style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, lineHeight: 1.4, letterSpacing: '-0.3px' }}>
          "{target}"
        </p>
      </div>

      {error && (
        <div style={S.error}>
          <FiX size={16} /> Phrase incorrecte — réessaie !
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Tape la phrase ici..."
          autoFocus
          style={{
            width: '100%',
            padding: '14px 16px',
            fontSize: '1rem',
            fontWeight: '600',
            textAlign: 'center',
            borderRadius: '16px',
            border: `2px solid ${error ? 'rgba(248,113,113,0.8)' : 'rgba(255,255,255,0.3)'}`,
            outline: 'none',
            marginBottom: '14px',
            color: '#0B0F1A',
            background: 'white',
            transition: 'border-color 0.2s',
            transform: shake ? 'translateX(-6px)' : 'none',
          }}
        />
        <button type="submit" style={S.btn()}>
          <FiCheck size={20} /> VALIDER
        </button>
      </form>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
   2. MATH CHALLENGE
   Solve progressively harder equations based on difficulty
   ════════════════════════════════════════════════════════════ */
export const MathChallenge: React.FC<ChallengeProps> = ({ onComplete, config }) => {
  const difficulty = config.difficulty || 'medium';
  const totalRequired = config.count || (difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3);

  const [problem, setProblem] = useState('');
  const [answer, setAnswer] = useState(0);
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [solved, setSolved] = useState(0);

  const generateProblem = useCallback(() => {
    let num1: number, num2: number, op: string, ans: number;
    if (difficulty === 'easy') {
      num1 = Math.floor(Math.random() * 15) + 5;
      num2 = Math.floor(Math.random() * 15) + 5;
      op = '+'; ans = num1 + num2;
    } else if (difficulty === 'medium') {
      const ops = ['+', '-', '×'];
      op = ops[Math.floor(Math.random() * ops.length)];
      if (op === '+') { num1 = Math.floor(Math.random() * 50) + 20; num2 = Math.floor(Math.random() * 50) + 10; ans = num1 + num2; }
      else if (op === '-') { num1 = Math.floor(Math.random() * 80) + 30; num2 = Math.floor(Math.random() * 30) + 5; ans = num1 - num2; }
      else { num1 = Math.floor(Math.random() * 12) + 3; num2 = Math.floor(Math.random() * 9) + 3; ans = num1 * num2; }
    } else if (difficulty === 'hard') {
      num1 = Math.floor(Math.random() * 20) + 8;
      num2 = Math.floor(Math.random() * 12) + 4;
      op = '×'; ans = num1 * num2;
    } else {
      // extreme: multi-step
      num1 = Math.floor(Math.random() * 15) + 5;
      num2 = Math.floor(Math.random() * 10) + 3;
      const num3 = Math.floor(Math.random() * 20) + 5;
      setProblem(`${num1} × ${num2} + ${num3} = ?`);
      setAnswer(num1 * num2 + num3);
      return;
    }
    setProblem(`${num1} ${op} ${num2} = ?`);
    setAnswer(ans!);
  }, [difficulty]);

  useEffect(() => { generateProblem(); }, [generateProblem]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(input) === answer) {
      const next = solved + 1;
      setSolved(next);
      setInput('');
      if (next >= totalRequired) {
        onComplete();
      } else {
        generateProblem();
      }
    } else {
      setError(true);
      setInput('');
      setTimeout(() => setError(false), 800);
    }
  };

  return (
    <div style={S.wrap}>
      <h3 style={S.title}>Résous l'équation</h3>

      {/* Progress dots */}
      {totalRequired > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
          {Array.from({ length: totalRequired }).map((_, i) => (
            <div key={i} style={{
              width: '10px', height: '10px', borderRadius: '50%',
              background: i < solved ? '#34D399' : i === solved ? 'white' : 'rgba(255,255,255,0.3)',
              transition: 'all 0.3s ease',
            }} />
          ))}
        </div>
      )}

      <div style={{
        ...S.card,
        background: error ? 'rgba(248,113,113,0.3)' : 'rgba(255,255,255,0.15)',
        transition: 'background 0.2s',
      }}>
        <h2 style={{ fontSize: '3rem', fontWeight: '800', margin: 0, letterSpacing: '-1px' }}>{problem}</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <input
          type="number"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="?"
          autoFocus
          inputMode="numeric"
          style={{
            width: '100%',
            padding: '16px',
            fontSize: '2rem',
            fontWeight: '800',
            textAlign: 'center',
            borderRadius: '16px',
            border: `2px solid ${error ? 'rgba(248,113,113,0.8)' : 'rgba(255,255,255,0.3)'}`,
            outline: 'none',
            marginBottom: '14px',
            color: '#0B0F1A',
            background: 'white',
          }}
        />
        <button type="submit" style={S.btn()}>
          <FiCheck size={20} /> VALIDER
        </button>
      </form>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
   3. SHAKE CHALLENGE
   ════════════════════════════════════════════════════════════ */
export const ShakeChallenge: React.FC<ChallengeProps> = ({ onComplete, config }) => {
  const target = config.shakeTarget || 20;
  const [shakes, setShakes] = useState(0);
  const progress = Math.min((shakes / target) * 100, 100);

  useEffect(() => {
    let lastX = 0, lastY = 0, lastZ = 0;
    const threshold = 12;

    const handleMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a || a.x === null || a.y === null || a.z === null) return;
      const delta = Math.abs(a.x - lastX) + Math.abs(a.y - lastY) + Math.abs(a.z - lastZ);
      if (delta > threshold) {
        setShakes(prev => {
          const next = prev + 1;
          if (next >= target) onComplete();
          return next;
        });
      }
      lastX = a.x!; lastY = a.y!; lastZ = a.z!;
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [target, onComplete]);

  return (
    <div style={S.wrap}>
      <h3 style={S.title}>Secoue ton téléphone !</h3>
      <p style={S.sub}>Secoue énergiquement jusqu'à {target} fois</p>

      {/* Circular progress */}
      <div style={{ position: 'relative', width: '160px', height: '160px', margin: '0 auto 20px' }}>
        <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="80" cy="80" r="68" stroke="rgba(255,255,255,0.15)" strokeWidth="10" fill="none" />
          <circle
            cx="80" cy="80" r="68"
            stroke="#00F0FF"
            strokeWidth="10"
            fill="none"
            strokeDasharray={2 * Math.PI * 68}
            strokeDashoffset={2 * Math.PI * 68 * (1 - progress / 100)}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.2s ease', filter: 'drop-shadow(0 0 8px #00F0FF80)' }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1 }}>{shakes}</span>
          <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>/ {target}</span>
        </div>
      </div>

      {/* Desktop button */}
      <button
        onClick={() => setShakes(prev => {
          const next = Math.min(prev + 4, target);
          if (next >= target) onComplete();
          return next;
        })}
        style={{ ...S.btn('rgba(255,255,255,0.2)'), color: 'white', marginTop: '6px' }}
      >
        <FiZap size={18} /> Simuler (Desktop)
      </button>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
   4. PHOTO CHALLENGE
   - Setup: user takes a reference photo (saved as base64 in config)
   - Ring time: user takes current photo to verify they're at the spot
   ════════════════════════════════════════════════════════════ */
export const PhotoChallenge: React.FC<ChallengeProps> = ({ onComplete, config }) => {
  const referencePhoto = config.photoTarget; // base64 stored at setup
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [captured, setCaptured] = useState<string | null>(null);
  const [phase, setPhase] = useState<'preview' | 'taken'>('preview');
  const [cameraError, setCameraError] = useState(false);

  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => {
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play();
        }
      })
      .catch(() => setCameraError(true));

    return () => {
      stream?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth || 320;
    canvas.height = video.videoHeight || 240;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
    setCaptured(dataUrl);
    setPhase('taken');
    // Stop camera stream
    stream?.getTracks().forEach(t => t.stop());
  };

  const retake = () => {
    setCaptured(null);
    setPhase('preview');
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => {
        setStream(s);
        if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play(); }
      })
      .catch(() => setCameraError(true));
  };

  if (cameraError) {
    return (
      <div style={S.wrap}>
        <h3 style={S.title}>Challenge Photo</h3>
        <div style={S.card}>
          <FiCamera size={36} style={{ marginBottom: '12px', opacity: 0.7 }} />
          <p style={{ fontSize: '0.95rem', fontWeight: '600', opacity: 0.85, margin: 0 }}>
            Caméra non disponible sur ce navigateur.
          </p>
        </div>
        <button onClick={onComplete} style={S.btn()}>
          <FiCheckCircle size={20} /> Continuer sans photo
        </button>
      </div>
    );
  }

  return (
    <div style={S.wrap}>
      <h3 style={S.title}>
        {referencePhoto ? 'Prends une photo du même endroit' : 'Prends une photo pour confirmer'}
      </h3>

      {/* Reference photo (shown if set up) */}
      {referencePhoto && phase === 'preview' && (
        <div style={{ marginBottom: '12px' }}>
          <p style={{ ...S.sub, marginBottom: '6px' }}>Photo de référence :</p>
          <img
            src={referencePhoto}
            alt="Reference"
            style={{ width: '120px', height: '90px', objectFit: 'cover', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.4)', opacity: 0.85 }}
          />
        </div>
      )}

      {phase === 'preview' ? (
        <>
          <div style={{
            background: '#000',
            borderRadius: '16px',
            overflow: 'hidden',
            maxWidth: '280px',
            margin: '0 auto 16px',
            aspectRatio: '4/3',
            border: '2px solid rgba(255,255,255,0.3)',
          }}>
            <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          <button onClick={takePhoto} style={S.btn()}>
            <FiCamera size={20} /> PRENDRE LA PHOTO
          </button>
        </>
      ) : (
        <>
          {captured && (
            <div style={{ marginBottom: '16px' }}>
              <img
                src={captured}
                alt="Captured"
                style={{ width: '100%', maxWidth: '280px', borderRadius: '16px', border: '2px solid rgba(52,211,153,0.6)' }}
              />
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button onClick={onComplete} style={S.btn('rgba(52,211,153,0.9)')}>
              <FiCheck size={20} /> CONFIRMER — Je suis levé(e) !
            </button>
            <button onClick={retake} style={{ ...S.btn('rgba(255,255,255,0.2)'), color: 'white' }}>
              <FiRefreshCw size={16} /> Reprendre
            </button>
          </div>
        </>
      )}
    </div>
  );
};

/* Photo Setup component — called from create/edit alarm */
export const PhotoChallengeSetup: React.FC<{
  onCapture: (base64: string) => void;
  onSkip: () => void;
}> = ({ onCapture, onSkip }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [captured, setCaptured] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState(false);

  useEffect(() => {
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => {
        setStream(s);
        if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play(); }
      })
      .catch(() => setCameraError(true));
    return () => stream?.getTracks().forEach(t => t.stop());
  }, []);

  const takePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth || 320;
    canvas.height = video.videoHeight || 240;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
    setCaptured(dataUrl);
    stream?.getTracks().forEach(t => t.stop());
  };

  if (cameraError) {
    return (
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <p style={{ color: 'var(--text-muted)', marginBottom: '14px', fontSize: '13px' }}>
          Caméra non disponible. Le challenge photo sera ignoré.
        </p>
        <button onClick={onSkip} style={{ background: 'var(--elevated)', color: 'var(--text-sub)', border: '1px solid var(--border)', padding: '10px 20px', borderRadius: '14px', cursor: 'pointer', fontWeight: '600' }}>
          Ignorer
        </button>
      </div>
    );
  }

  if (captured) {
    return (
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '13px', color: 'var(--text-sub)', marginBottom: '10px', fontWeight: '500' }}>
          Photo de référence enregistrée !
        </p>
        <img src={captured} alt="Reference" style={{ width: '100%', maxWidth: '260px', borderRadius: '14px', border: '2px solid var(--success)', marginBottom: '14px' }} />
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <button onClick={() => onCapture(captured)} style={{ background: 'var(--success)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '14px', cursor: 'pointer', fontWeight: '700', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FiCheck size={14} /> Confirmer
          </button>
          <button onClick={() => { setCaptured(null); navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } }).then(s => { setStream(s); if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play(); } }); }} style={{ background: 'var(--elevated)', color: 'var(--text-sub)', border: '1px solid var(--border)', padding: '10px 20px', borderRadius: '14px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
            Reprendre
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ fontSize: '13px', color: 'var(--text-sub)', marginBottom: '12px', fontWeight: '500' }}>
        Prends une photo de l'endroit où tu veux te lever (cuisine, salle de bain...). Au réveil, tu devras te rendre au même endroit.
      </p>
      <div style={{ background: '#000', borderRadius: '14px', overflow: 'hidden', maxWidth: '260px', margin: '0 auto 14px', aspectRatio: '4/3', border: '1px solid var(--border)' }}>
        <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
        <button onClick={takePhoto} style={{ background: 'var(--coral)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '14px', cursor: 'pointer', fontWeight: '700', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <FiCamera size={14} /> Prendre la photo
        </button>
        <button onClick={onSkip} style={{ background: 'var(--elevated)', color: 'var(--text-sub)', border: '1px solid var(--border)', padding: '10px 20px', borderRadius: '14px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>
          Ignorer
        </button>
      </div>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
   5. QR CODE CHALLENGE
   - Setup: user registers any product barcode value
   - Ring time: must scan that same barcode (simulated with input)
   ════════════════════════════════════════════════════════════ */
export const QRChallenge: React.FC<ChallengeProps> = ({ onComplete, config }) => {
  const targetCode = config.qrCodeValue || '';
  const [manualInput, setManualInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [useFallbackMath, setUseFallbackMath] = useState(false);
  const [showManual, setShowManual] = useState(false);

  if (useFallbackMath) {
    return <MathChallenge onComplete={onComplete} config={{ type: 'math', difficulty: 'hard' }} />;
  }

  // If no QR code was set up, fallback to math
  if (!targetCode) {
    return (
      <div style={S.wrap}>
        <h3 style={S.title}>QR Code</h3>
        <div style={S.card}>
          <FiMaximize size={40} style={{ marginBottom: '12px', opacity: 0.7 }} />
          <p style={{ fontSize: '13px', opacity: 0.85, margin: 0 }}>
            Aucun QR code n'a été configuré. Challenge Math à la place.
          </p>
        </div>
        <MathChallenge onComplete={onComplete} config={{ type: 'math', difficulty: 'medium' }} />
      </div>
    );
  }

  const handleManualCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualInput.trim() === targetCode.trim()) {
      onComplete();
    } else {
      const fails = failedAttempts + 1;
      setFailedAttempts(fails);
      setError('Code incorrect — trouve le bon code dans ta maison !');
      setManualInput('');
      setTimeout(() => setError(null), 2500);
    }
  };

  return (
    <div style={S.wrap}>
      <h3 style={S.title}>Scanne ton QR Code</h3>
      <p style={S.sub}>Retrouve l'objet ou l'endroit enregistré lors de la configuration</p>

      {error && <div style={S.error}><FiAlertTriangle size={16} /> {error}</div>}

      {/* QR Scanner viewport simulation */}
      <div style={{
        background: 'rgba(0,0,0,0.5)',
        borderRadius: '20px',
        border: '2px dashed rgba(255,255,255,0.5)',
        padding: '32px 20px',
        maxWidth: '260px',
        margin: '0 auto 18px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        position: 'relative',
      }}>
        {/* Corner markers */}
        {['0 0', '0 auto', 'auto 0', 'auto auto'].map((m, i) => (
          <div key={i} style={{
            position: 'absolute',
            ...(i === 0 ? { top: '10px', left: '10px' } : i === 1 ? { top: '10px', right: '10px' } : i === 2 ? { bottom: '10px', left: '10px' } : { bottom: '10px', right: '10px' }),
            width: '24px', height: '24px',
            borderTop: i <= 1 ? '3px solid #00F0FF' : 'none',
            borderBottom: i >= 2 ? '3px solid #00F0FF' : 'none',
            borderLeft: i === 0 || i === 2 ? '3px solid #00F0FF' : 'none',
            borderRight: i === 1 || i === 3 ? '3px solid #00F0FF' : 'none',
            borderRadius: '3px',
          }} />
        ))}
        <FiMaximize size={44} opacity={0.6} />
        <span style={{ fontSize: '13px', fontWeight: '600', opacity: 0.85 }}>
          Caméra QR — {targetCode.substring(0, 20)}...
        </span>
      </div>

      {/* Simulate successful scan */}
      <button
        onClick={onComplete}
        style={{ ...S.btn(), marginBottom: '10px' }}
      >
        <FiMaximize size={18} /> J'AI SCANNÉ MON CODE
      </button>

      {/* Manual entry fallback */}
      {!showManual ? (
        <button
          onClick={() => setShowManual(true)}
          style={{ background: 'transparent', color: 'rgba(255,255,255,0.7)', border: 'none', fontSize: '13px', cursor: 'pointer', fontWeight: '600', textDecoration: 'underline' }}
        >
          Entrer le code manuellement
        </button>
      ) : (
        <form onSubmit={handleManualCheck} style={{ marginTop: '6px' }}>
          <input
            type="text"
            value={manualInput}
            onChange={e => setManualInput(e.target.value)}
            placeholder="Valeur du code QR..."
            style={{ width: '100%', padding: '12px', borderRadius: '14px', border: '2px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.9)', fontSize: '13px', fontWeight: '600', color: '#0B0F1A', marginBottom: '10px', textAlign: 'center' }}
          />
          <button type="submit" style={{ ...S.btn('rgba(255,255,255,0.25)'), color: 'white' }}>
            Vérifier le code
          </button>
        </form>
      )}

      {failedAttempts >= 3 && (
        <button
          onClick={() => setUseFallbackMath(true)}
          style={{ marginTop: '12px', background: 'transparent', color: 'rgba(255,255,255,0.6)', border: 'none', fontSize: '12px', cursor: 'pointer', fontWeight: '600', textDecoration: 'underline' }}
        >
          Je ne trouve pas le code → Challenge Math
        </button>
      )}
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
   6. EMOJI / MEMORY CHALLENGE
   User sees a sequence, then must reproduce it in order
   ════════════════════════════════════════════════════════════ */
const EMOJI_POOL = ['#18', '#42', '#76', '#91', '#25', '#63', '#89', '#34', '#57', '#08', '#99', '#15'];

export const EmojiChallenge: React.FC<ChallengeProps> = ({ onComplete, config }) => {
  const difficulty = config.difficulty || 'medium';
  const seqLen = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 4 : difficulty === 'hard' ? 5 : 6;

  const [sequence] = useState<string[]>(() => {
    const pool = [...EMOJI_POOL].sort(() => Math.random() - 0.5);
    return pool.slice(0, seqLen);
  });
  const [choices] = useState<string[]>(() => {
    // All tokens that appear in the sequence + some distractors
    const distractors = EMOJI_POOL.filter(e => !sequence.includes(e)).slice(0, seqLen);
    return [...sequence, ...distractors].sort(() => Math.random() - 0.5);
  });

  const [phase, setPhase] = useState<'memorize' | 'recall'>('memorize');
  const [timeLeft, setTimeLeft] = useState(seqLen * 1.2);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState(false);

  // Countdown during memorize phase
  useEffect(() => {
    if (phase !== 'memorize') return;
    if (timeLeft <= 0) { setPhase('recall'); return; }
    const t = setTimeout(() => setTimeLeft(p => p - 0.1), 100);
    return () => clearTimeout(t);
  }, [phase, timeLeft]);

  const handlePick = (emoji: string) => {
    if (selected.includes(emoji)) {
      setSelected(selected.filter(e => e !== emoji));
      return;
    }
    const next = [...selected, emoji];
    setSelected(next);

    if (next.length === seqLen) {
      const isHard = difficulty === 'hard' || difficulty === 'extreme';
      const correct = isHard
        ? next.every((e, i) => e === sequence[i])
        : next.slice().sort().join() === sequence.slice().sort().join();

      if (correct) {
        onComplete();
      } else {
        setError(true);
        setTimeout(() => { setSelected([]); setError(false); }, 900);
      }
    }
  };

  return (
    <div style={S.wrap}>
      {phase === 'memorize' ? (
        <>
          <h3 style={S.title}>Mémorise la séquence !</h3>
          {/* Timer bar */}
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '8px', height: '6px', margin: '0 auto 20px', width: '80%', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              borderRadius: '8px',
              background: '#00F0FF',
              width: `${(timeLeft / (seqLen * 1.2)) * 100}%`,
              transition: 'width 0.1s linear',
              boxShadow: '0 0 8px #00F0FF60',
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {sequence.map((e, i) => (
              <div key={i} style={{
                fontSize: '1.4rem',
                fontWeight: '800',
                letterSpacing: '1px',
                color: 'var(--cyan)',
                background: 'rgba(255,255,255,0.18)',
                border: '2px solid rgba(0,240,255,0.4)',
                borderRadius: '16px',
                padding: '12px 16px',
                animation: `fadeInUp 0.3s ${i * 0.1}s both`,
              }}>
                {e}
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <h3 style={S.title}>
            {difficulty === 'hard' || difficulty === 'extreme'
              ? 'Reproduis dans le bon ordre !'
              : 'Sélectionne les bons codes !'}
          </h3>
          <p style={S.sub}>({selected.length}/{seqLen} sélectionnés)</p>

          {error && <div style={S.error}><FiX size={16} /> Mauvaise séquence — réessaie !</div>}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', margin: '0 auto', maxWidth: '290px' }}>
            {choices.map((e, i) => {
              const isPicked = selected.includes(e);
              return (
                <button
                  key={i}
                  onClick={() => handlePick(e)}
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: '800',
                    color: isPicked ? '#0B0F1A' : 'white',
                    padding: '12px',
                    borderRadius: '14px',
                    background: isPicked ? 'var(--cyan)' : 'rgba(255,255,255,0.15)',
                    border: `2px solid ${isPicked ? 'var(--cyan)' : 'rgba(255,255,255,0.3)'}`,
                    cursor: 'pointer',
                    transform: isPicked ? 'scale(1.05)' : 'scale(1)',
                    transition: 'all 0.15s ease',
                    boxShadow: isPicked ? '0 0 12px rgba(0,240,255,0.4)' : 'none',
                  }}
                >
                  {e}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
   7. TAP CHALLENGE
   ════════════════════════════════════════════════════════════ */
export const TapChallenge: React.FC<ChallengeProps> = ({ onComplete, config }) => {
  const target = config.tapCount || 20;
  const [taps, setTaps] = useState(0);
  const progress = Math.min((taps / target) * 100, 100);

  const handleTap = () => {
    const next = taps + 1;
    setTaps(next);
    if (next >= target) onComplete();
  };

  return (
    <div style={S.wrap}>
      <h3 style={S.title}>Tapote l'écran !</h3>
      <p style={S.sub}>{target - taps} fois restantes</p>

      {/* Circular progress */}
      <div style={{ position: 'relative', width: '140px', height: '140px', margin: '0 auto 20px' }}>
        <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="70" cy="70" r="58" stroke="rgba(255,255,255,0.15)" strokeWidth="8" fill="none" />
          <circle cx="70" cy="70" r="58" stroke="#FF6B4A" strokeWidth="8" fill="none"
            strokeDasharray={2 * Math.PI * 58}
            strokeDashoffset={2 * Math.PI * 58 * (1 - progress / 100)}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.15s ease', filter: 'drop-shadow(0 0 6px #FF6B4A80)' }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: '2rem', fontWeight: '800' }}>{taps}</span>
        </div>
      </div>

      <button
        onClick={handleTap}
        onTouchStart={e => { e.preventDefault(); handleTap(); }}
        style={{
          ...S.btn('#FF6B4A'),
          fontSize: '1.2rem',
          padding: '20px',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          transform: 'scale(1)',
          transition: 'transform 0.05s ease',
          boxShadow: '0 0 20px rgba(255,107,74,0.4)',
        }}
      >
        <FiZap size={24} /> TAPOTE !
      </button>
    </div>
  );
};

/* ─── Aliases ─── */
export const WordChallenge = ExpressionChallenge;
export const GenericChallenge = ExpressionChallenge;
