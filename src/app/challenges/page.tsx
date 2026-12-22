'use client';
import React, { useState } from 'react';
import { useSettings } from '@/context/AppProvider';
import { Card } from '@/components/ui/Card';
import { useRouter } from 'next/navigation';
import { 
  FiHash, 
  FiSmile, 
  FiCamera, 
  FiMessageSquare, 
  FiMove, 
  FiMaximize, 
  FiPlay, 
  FiZap, 
  FiCheck, 
  FiShield 
} from 'react-icons/fi';
import { getTranslation } from '@/i18n/translations';

export default function ChallengesTab() {
  const { settings } = useSettings();
  const router = useRouter();
  const t = getTranslation(settings.language);

  const [previewChallenge, setPreviewChallenge] = useState<string | null>(null);

  const challengesList = [
    { 
      type: 'math', 
      name: 'Math', 
      tagline: 'Wake up your brain', 
      desc: 'Solve mental math equations before turning off the alarm.', 
      difficulty: 'Normal',
      badgeColor: 'var(--primary)',
      icon: <FiHash size={24} color="var(--primary)" /> 
    },
    { 
      type: 'emoji', 
      name: 'Memory', 
      tagline: 'Remember the sequence', 
      desc: 'Identify matching emojis or remember sequences.', 
      difficulty: 'Gentle',
      badgeColor: 'var(--secondary)',
      icon: <FiSmile size={24} color="var(--secondary)" /> 
    },
    { 
      type: 'shake', 
      name: 'Movement', 
      tagline: 'Shake or walk to wake up', 
      desc: 'Shake your phone continuously 15 times to dismiss.', 
      difficulty: 'Beast',
      badgeColor: 'var(--danger)',
      icon: <FiMove size={24} color="var(--success)" /> 
    },
    { 
      type: 'photo', 
      name: 'Photo', 
      tagline: 'Take a photo of something', 
      desc: 'Snap a picture of your bathroom sink or desk.', 
      difficulty: 'Beast',
      badgeColor: 'var(--danger)',
      icon: <FiCamera size={24} color="var(--accent)" /> 
    },
    { 
      type: 'expression', 
      name: 'Word', 
      tagline: 'Learn a new word', 
      desc: 'Type your morning affirmation or unscramble a word.', 
      difficulty: 'Gentle',
      badgeColor: 'var(--secondary)',
      icon: <FiMessageSquare size={24} color="var(--primary)" /> 
    },
    { 
      type: 'qr', 
      name: 'QR Code', 
      tagline: 'Scan barcode to stop', 
      desc: 'Scan a physical QR code located in your kitchen or bathroom.', 
      difficulty: 'Beast',
      badgeColor: 'var(--danger)',
      icon: <FiMaximize size={24} color="var(--primary)" /> 
    },
  ];

  return (
    <div className="animate-fade-in" dir={settings.language === 'ar' ? 'rtl' : 'ltr'} style={{ paddingBottom: '30px' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '24px', marginTop: '16px' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: '800', margin: '0 0 6px 0', letterSpacing: '-1px' }}>
          Défis de Réveil
        </h1>
        <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: '600', margin: 0 }}>
          Assurez un réveil dynamique et complet dès la sonnerie.
        </p>
      </div>

      {/* Interactive Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {challengesList.map((item) => {
          const isPreviewing = previewChallenge === item.type;
          return (
            <Card
              key={item.type}
              style={{
                padding: '20px',
                border: '1px solid var(--card-border)',
                transition: 'all 0.25s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '14px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ background: 'var(--card-secondary)', width: '52px', height: '52px', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.icon}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: 'var(--text-color)' }}>
                        {item.name}
                      </h3>
                      <span style={{ fontSize: '11px', fontWeight: '800', background: 'var(--card-secondary)', color: item.badgeColor, padding: '3px 8px', borderRadius: '10px', border: '1px solid var(--card-border)' }}>
                        {item.difficulty}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '700', margin: '2px 0 0 0' }}>
                      "{item.tagline}"
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => router.push('/create')}
                  style={{
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    padding: '8px 14px',
                    borderRadius: '20px',
                    fontWeight: '800',
                    fontSize: '0.85rem',
                    border: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  Choisir
                </button>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 14px 0', fontWeight: '600', lineHeight: 1.4 }}>
                {item.desc}
              </p>

              {/* Demo Preview Accordion */}
              {isPreviewing && (
                <div className="animate-fade-in" style={{ background: 'var(--card-secondary)', padding: '12px 16px', borderRadius: 'var(--radius-md)', marginBottom: '12px', fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-color)' }}>
                  {item.type === 'math' && 'Aperçu: 14 + 29 = ?'}
                  {item.type === 'emoji' && 'Aperçu: Séquence de mémoire visuelle à reproduire'}
                  {item.type === 'shake' && 'Aperçu: Secouez le téléphone 0/15 fois'}
                  {item.type === 'photo' && 'Aperçu: Détection d\'objectif photo requise'}
                  {item.type === 'expression' && 'Aperçu: "Je suis prêt pour réussir ma journée"'}
                  {item.type === 'qr' && 'Aperçu: Scannez le QR Code de votre lavabo'}
                </div>
              )}

              <button
                onClick={() => setPreviewChallenge(isPreviewing ? null : item.type)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  fontWeight: '800',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <FiPlay size={12} color="var(--primary)" /> {isPreviewing ? 'Fermer aperçu' : 'Tester l\'aperçu du défi'}
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
