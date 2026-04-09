'use client';
import React from 'react';

const colorMap = {
  primary: { bg: '#ECFEFF', icon: '#0891B2' },
  blue: { bg: '#EEF2FF', icon: '#6366F1' },
  orange: { bg: '#FFF7ED', icon: '#EA580C' },
  purple: { bg: '#F5F3FF', icon: '#7C3AED' },
  red: { bg: '#FEE2E2', icon: '#DC2626' },
};

const StatCard = ({ title, value, icon, trend, color = 'primary' }) => {
  const { bg, icon: iconColor } = colorMap[color] || colorMap.primary;

  return (
    <div className="card stat-card">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <p
            style={{
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: 'var(--color-text-muted)',
              margin: 0,
            }}
          >
            {title}
          </p>
          <h3
            style={{
              fontSize: '1.625rem',
              fontWeight: 800,
              color: 'var(--color-text-main)',
              margin: 0,
              lineHeight: 1.1,
            }}
          >
            {value}
          </h3>
          {trend && (
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                padding: '0.375rem 0.625rem',
                borderRadius: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                backgroundColor: trend.type === 'up' ? '#DCFCE7' : '#FEE2E2',
                color: trend.type === 'up' ? '#059669' : '#DC2626',
              }}
            >
              {trend.type === 'up' ? '↑' : '↓'} {trend.value}%
            </span>
          )}
        </div>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            backgroundColor: bg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <i className={`fa ${icon}`} style={{ fontSize: '1.25rem', color: iconColor }} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
