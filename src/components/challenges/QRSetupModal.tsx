'use client';
import React, { useState, useRef, useEffect } from 'react';
import { FiX, FiCamera, FiMaximize, FiCheckCircle, FiPrinter, FiRefreshCw } from 'react-icons/fi';

interface QRSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (qrCodeValue: string) => void;
  initialValue?: string;
}

export const QRSetupModal: React.FC<QRSetupModalProps> = ({ isOpen, onClose, onConfirm, initialValue }) => {
  const [mode, setMode] = useState<'choose' | 'scan' | 'generate'>('choose');
  const [scannedCode, setScannedCode] = useState<string>(initialValue || '');
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    if (mode === 'scan') {
      navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
        .then(s => {
          setStream(s);
          if (videoRef.current) videoRef.current.srcObject = s;
        })
        .catch(() => {});
    } else {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
        setStream(null);
      }
    }
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, [mode]);

  const handleGenerate = () => {
    const code = `RISEUP-QR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    setGeneratedCode(code);
    setMode('generate');
  };

  const handleConfirmCode = (code: string) => {
    onConfirm(code);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="animate-fade-in" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(10px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div 
        className="animate-scale-in"
        style={{ 
          width: '100%', 
          maxWidth: '380px', 
          background: 'var(--card-bg)', 
          borderRadius: 'var(--radius-xl)', 
          padding: '28px 24px', 
          position: 'relative',
          border: '1px solid var(--card-border)',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        <button 
          onClick={onClose} 
          style={{ position: 'absolute', top: '16px', right: '16px', background: 'var(--card-secondary)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-color)' }}
        >
          <FiX size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <FiMaximize size={36} color="var(--primary)" style={{ marginBottom: '10px' }} />
          <h3 style={{ fontSize: '1.4rem', fontWeight: '800', margin: '0 0 4px 0' }}>Configuration QR Code</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600', margin: 0 }}>Associez un code QR pour désactiver l'alarme.</p>
        </div>

        {mode === 'choose' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <button
              onClick={() => setMode('scan')}
              style={{ padding: '18px 16px', borderRadius: 'var(--radius-lg)', background: 'var(--card-secondary)', border: '1px solid var(--card-border)', color: 'var(--text-color)', display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer', textAlign: 'left' }}
            >
              <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: '50%', color: 'var(--primary)' }}>
                <FiCamera size={22} />
              </div>
              <div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: '800', margin: '0 0 2px 0' }}>Scanner un QR existant</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, fontWeight: '600' }}>Scanner un code dans votre salle de bain/cuisine</p>
              </div>
            </button>

            <button
              onClick={handleGenerate}
              style={{ padding: '18px 16px', borderRadius: 'var(--radius-lg)', background: 'var(--card-secondary)', border: '1px solid var(--card-border)', color: 'var(--text-color)', display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer', textAlign: 'left' }}
            >
              <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: '50%', color: 'var(--primary)' }}>
                <FiPrinter size={22} />
              </div>
              <div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: '800', margin: '0 0 2px 0' }}>Générer un QR Code à imprimer</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, fontWeight: '600' }}>Créer un nouveau code unique pour cet alarme</p>
              </div>
            </button>
          </div>
        )}

        {mode === 'scan' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ background: '#000', borderRadius: 'var(--radius-lg)', overflow: 'hidden', margin: '0 auto 20px auto', aspectRatio: '4/3', width: '100%', position: 'relative' }}>
              {stream ? (
                <video ref={videoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'white', gap: '8px' }}>
                  <FiCamera size={36} />
                  <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>Viseur Caméra Actif</span>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                const dummyScan = `SCANNED-QR-${Math.floor(Math.random() * 9000 + 1000)}`;
                setScannedCode(dummyScan);
                handleConfirmCode(dummyScan);
              }}
              style={{ width: '100%', padding: '14px', borderRadius: '28px', background: 'var(--primary)', color: 'white', fontWeight: '800', border: 'none', cursor: 'pointer' }}
            >
              Confirmer le Code Scanné
            </button>
          </div>
        )}

        {mode === 'generate' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-lg)', margin: '0 auto 20px auto', display: 'inline-block', boxShadow: 'var(--shadow-md)', color: '#121620' }}>
              <FiMaximize size={90} color="#121620" />
              <p className="display-time" style={{ fontSize: '1.2rem', fontWeight: '700', margin: '12px 0 0 0', letterSpacing: '1px' }}>{generatedCode}</p>
            </div>

            <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiCheckCircle size={18} /> Code QR cible lié avec succès !
            </div>

            <button
              onClick={() => handleConfirmCode(generatedCode)}
              style={{ width: '100%', padding: '14px', borderRadius: '28px', background: 'var(--primary)', color: 'white', fontWeight: '800', border: 'none', cursor: 'pointer' }}
            >
              Valider ce QR Code
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
