'use client';
import React from 'react';
import { FiX, FiShare2, FiTrendingUp, FiAward, FiCheckCircle } from 'react-icons/fi';

interface ShareStreakModalProps {
  streak: number;
  isOpen: boolean;
  onClose: () => void;
}

export const ShareStreakModal: React.FC<ShareStreakModalProps> = ({ streak, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="animate-fade-in" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div 
        className="animate-scale-in"
        style={{ 
          width: '100%', 
          maxWidth: '360px', 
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
          <h3 style={{ fontSize: '1.4rem', fontWeight: '800', margin: '0 0 4px 0' }}>Share Your Streak</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600', margin: 0 }}>LinkedIn & Instagram Story Card</p>
        </div>

        {/* Shareable Story Card Mockup */}
        <div style={{ background: 'linear-gradient(135deg, #161A25 0%, #1C2130 100%)', border: '1px solid rgba(255, 122, 89, 0.4)', borderRadius: '24px', padding: '28px 20px', textAlign: 'center', color: '#F7F7FA', marginBottom: '24px', boxShadow: '0 12px 32px rgba(255, 122, 89, 0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', opacity: 0.9, marginBottom: '16px' }}>
            <FiTrendingUp color="var(--primary)" size={18} />
            <span style={{ fontSize: '0.85rem', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--primary)' }}>RISEUP STREAK</span>
          </div>

          <h2 className="display-time" style={{ fontSize: '3.6rem', fontWeight: '700', margin: '0 0 4px 0', color: '#F7F7FA', lineHeight: 1 }}>
            {streak} DAYS
          </h2>
          <p style={{ fontSize: '1rem', fontWeight: '700', color: '#A6ADBD', margin: '0 0 20px 0' }}>
            No Snoozing • Woke Up On Time
          </p>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(125, 99, 255, 0.2)', border: '1px solid rgba(125, 99, 255, 0.4)', padding: '6px 14px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: '800', color: '#F7F7FA' }}>
            <FiAward color="var(--secondary)" size={16} /> Early Bird Verified
          </div>
        </div>

        <button 
          onClick={() => {
            alert('Streak Story Card copied to clipboard!');
            onClose();
          }}
          style={{ width: '100%', padding: '14px', borderRadius: '28px', background: 'var(--primary)', color: 'white', fontWeight: '800', fontSize: '1.05rem', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 6px 20px var(--primary-light)' }}
        >
          <FiShare2 size={18} /> Copy Share Card
        </button>
      </div>
    </div>
  );
};
