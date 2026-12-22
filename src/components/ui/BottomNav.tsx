'use client';
import React from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { FiHome, FiBell, FiGlobe, FiBarChart2, FiSettings } from 'react-icons/fi';
import { useSettings } from '@/context/AppProvider';
import styles from './ui.module.css';

export const BottomNav = () => {
  const pathname = usePathname();
  const { settings } = useSettings();

  const navItems = [
    { name: 'Accueil',  path: '/',        icon: FiHome      },
    { name: 'Alarmes',  path: '/alarms',  icon: FiBell      },
    { name: 'Outils',   path: '/tools',   icon: FiGlobe     },
    { name: 'Stats',    path: '/stats',   icon: FiBarChart2 },
    { name: 'Réglages', path: '/settings',icon: FiSettings  },
  ];

  // Don't show nav on ring / create screens
  if (pathname === '/ring' || pathname === '/create') return null;

  return (
    <nav className={styles.bottomNav}>
      {navItems.map((item) => {
        const isActive = pathname === item.path;
        const Icon = item.icon;
        return (
          <Link
            key={item.path}
            href={item.path}
            className={`${styles.navItem} ${isActive ? styles.active : ''}`}
          >
            <Icon
              size={20}
              strokeWidth={isActive ? 2.5 : 1.8}
              style={{
                transition: 'all 0.25s ease',
                transform: isActive ? 'translateY(-1px)' : 'none',
              }}
            />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
};

