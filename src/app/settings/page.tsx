'use client';
import React from 'react';
import { useSettings } from '@/context/AppProvider';
import { Toggle } from '@/components/ui/Toggle';
import {
  FiMoon, FiGlobe, FiBell, FiZap, FiShield, FiClock,
  FiSun, FiChevronRight,
} from 'react-icons/fi';
import { getTranslation } from '@/i18n/translations';

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  checked: boolean;
  onChange: () => void;
  accent?: string;
}

const SettingRow = ({ icon, label, sublabel, checked, onChange, accent = 'var(--cyan)' }: SettingRowProps) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 0',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
      <div style={{
        width: '36px',
        height: '36px',
        borderRadius: '10px',
        background: 'var(--elevated)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px solid var(--border)',
      }}>
        {icon}
      </div>
      <div>
        <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text)', display: 'block' }}>{label}</span>
        {sublabel && (
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '400', display: 'block', marginTop: '1px' }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
    <Toggle checked={checked} onChange={onChange} />
  </div>
);

export default function SettingsScreen() {
  const { settings, updateSettings } = useSettings();
  const t = getTranslation(settings.language);

  const SectionTitle = ({ title }: { title: string }) => (
    <p style={{
      fontSize: '11px',
      fontWeight: '700',
      color: 'var(--text-muted)',
      textTransform: 'uppercase',
      letterSpacing: '1.2px',
      margin: '0 0 8px 0',
      paddingLeft: '4px',
    }}>
      {title}
    </p>
  );

  const Card = ({ children }: { children: React.ReactNode }) => (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: '20px',
      padding: '0 18px',
      marginBottom: '20px',
    }}>
      {children}
    </div>
  );

  const Divider = () => (
    <div style={{ height: '1px', background: 'var(--border)', margin: '0 -18px' }} />
  );

  const isDark = settings.theme === 'dark';

  return (
    <div
      className="animate-fade-in"
      dir={settings.language === 'ar' ? 'rtl' : 'ltr'}
      style={{ paddingBottom: '30px' }}
    >
      {/* Header */}
      <div style={{ marginBottom: '24px', paddingTop: '16px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '800', margin: '0 0 2px 0', letterSpacing: '-0.5px', color: 'var(--text)' }}>
          Réglages
        </h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500', margin: 0 }}>
          Personnalise ton expérience.
        </p>
      </div>

      {/* ── APPEARANCE ── */}
      <SectionTitle title="Apparence" />
      <Card>
        <SettingRow
          icon={isDark ? <FiMoon size={16} color="var(--violet)" /> : <FiSun size={16} color="var(--warning)" />}
          label={isDark ? 'Mode Sombre' : 'Mode Clair'}
          sublabel="Basculer le thème de l'app"
          checked={isDark}
          onChange={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
        />
      </Card>

      {/* ── SMART FEATURES ── */}
      <SectionTitle title="Fonctions Intelligentes" />
      <Card>
        <SettingRow
          icon={<FiShield size={16} color="var(--cyan)" />}
          label="Wake Focus Mode"
          sublabel="Silence les notifications au réveil"
          checked={!!settings.wakeFocusMode}
          onChange={() => updateSettings({ wakeFocusMode: !settings.wakeFocusMode })}
        />
        <Divider />
        <SettingRow
          icon={<FiClock size={16} color="var(--violet)" />}
          label="Cycle de Sommeil"
          sublabel="Fenêtre de ±20 minutes optimisée"
          checked={!!settings.smartCycleEnabled}
          onChange={() => updateSettings({ smartCycleEnabled: !settings.smartCycleEnabled })}
        />
      </Card>

      {/* ── GENERAL ── */}
      <SectionTitle title="Général" />
      <Card>
        <SettingRow
          icon={<FiBell size={16} color="var(--coral)" />}
          label="Notifications"
          sublabel="Autoriser les alertes"
          checked={true}
          onChange={() => {}}
        />
        <Divider />
        <SettingRow
          icon={<FiZap size={16} color="var(--warning)" />}
          label="Mode Étudiant"
          sublabel="Challenges renforcés le matin"
          checked={settings.studentMode}
          onChange={() => updateSettings({ studentMode: !settings.studentMode })}
        />
      </Card>

      {/* ── LANGUAGE ── */}
      <SectionTitle title="Langue" />
      <div style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        padding: '16px 18px',
        marginBottom: '20px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <FiGlobe size={16} color="var(--cyan)" />
          <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-sub)' }}>
            Langue de l'application
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
          {[
            { code: 'fr', name: 'Français', flag: '🇫🇷' },
            { code: 'en', name: 'English',  flag: '🇬🇧' },
            { code: 'ar', name: 'العربية',  flag: '🇸🇦' },
          ].map((lang) => {
            const isSelected = settings.language === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => updateSettings({ language: lang.code as 'en' | 'fr' | 'ar' })}
                style={{
                  padding: '12px 8px',
                  borderRadius: '14px',
                  border: `1.5px solid ${isSelected ? 'var(--cyan)' : 'var(--border)'}`,
                  background: isSelected ? 'var(--cyan-dim)' : 'var(--elevated)',
                  color: isSelected ? 'var(--cyan)' : 'var(--text-sub)',
                  fontWeight: '600',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span style={{ fontSize: '18px' }}>{lang.flag}</span>
                <span style={{ fontSize: '11px' }}>{lang.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Brand */}
      <div style={{ textAlign: 'center', paddingTop: '8px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'var(--elevated)',
          border: '1px solid var(--border)',
          padding: '8px 20px',
          borderRadius: '20px',
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--cyan)',
            boxShadow: '0 0 6px var(--cyan-glow)',
          }} />
          <p style={{ color: 'var(--text-sub)', fontWeight: '600', fontSize: '13px', margin: 0 }}>
            Rise <span style={{ color: 'var(--cyan)', fontWeight: '700' }}>Pro</span>
          </p>
          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>v1.2.0</span>
        </div>
      </div>
    </div>
  );
}
