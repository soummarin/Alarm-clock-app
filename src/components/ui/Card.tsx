import React from 'react';
import styles from './ui.module.css';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, glass, className = '', ...props }) => {
  return (
    <div 
      className={`${styles.card} ${glass ? 'glass' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
