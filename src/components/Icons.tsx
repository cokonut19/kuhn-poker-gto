import React from 'react';

export interface IconProps {
  className?: string;
}

const BaseIcon: React.FC<IconProps & { children: React.ReactNode }> = ({
  className = 'w-4 h-4',
  children,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const ChevronLeft: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}><path d="m15 18-6-6 6-6" /></BaseIcon>
);

export const ChevronRight: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}><path d="m9 18 6-6-6-6" /></BaseIcon>
);

export const ChevronUp: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}><path d="m18 15-6-6-6 6" /></BaseIcon>
);

export const ChevronDown: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}><path d="m6 9 6 6 6-6" /></BaseIcon>
);

export const Maximize2: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" x2="14" y1="3" y2="10" />
    <line x1="3" x2="10" y1="21" y2="14" />
  </BaseIcon>
);

export const Minimize2: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <polyline points="4 14 10 14 10 20" />
    <polyline points="20 10 14 10 14 4" />
    <line x1="14" x2="21" y1="10" y2="3" />
    <line x1="3" x2="10" y1="21" y2="14" />
  </BaseIcon>
);

export const Spade: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M5 9c-1.5 1.5-3 3.2-3 5.5A5.5 5.5 0 0 0 7.5 20c1.8 0 3-.5 4.5-2 1.5 1.5 2.7 2 4.5 2a5.5 5.5 0 0 0 5.5-5.5c0-2.3-1.5-4-3-5.5l-7-7-7 7Z" />
    <path d="M12 18v4" />
  </BaseIcon>
);

export const BookOpen: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </BaseIcon>
);

export const Eye: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </BaseIcon>
);

export const HistoryIcon: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </BaseIcon>
);

export const RotateCcw: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </BaseIcon>
);

export const X: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </BaseIcon>
);

export const GitBranch: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <line x1="6" x2="6" y1="3" y2="15" />
    <circle cx="18" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M18 9a9 9 0 0 1-9 9" />
  </BaseIcon>
);

export const Layers: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
    <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
    <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
  </BaseIcon>
);

export const Sparkles: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
  </BaseIcon>
);

export const ArrowRight: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </BaseIcon>
);

export const CheckCircle2: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </BaseIcon>
);

export const Scale: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
    <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
    <path d="M7 21h10" />
    <path d="M12 3v18" />
    <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
  </BaseIcon>
);

export const Activity: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </BaseIcon>
);

export const Play: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <polygon points="6 3 20 12 6 21 6 3" />
  </BaseIcon>
);

export const Target: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </BaseIcon>
);

export const TrendingUp: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
    <polyline points="16 7 22 7 22 13" />
  </BaseIcon>
);

export const TrendingDown: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
    <polyline points="16 17 22 17 22 11" />
  </BaseIcon>
);

export const ArrowRightLeft: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="m16 3 4 4-4 4" />
    <path d="M20 7H4" />
    <path d="m8 21-4-4 4-4" />
    <path d="M4 17h16" />
  </BaseIcon>
);

export const Calculator: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <rect width="16" height="20" x="4" y="2" rx="2" />
    <line x1="8" x2="16" y1="6" y2="6" />
    <line x1="16" x2="16" y1="14" y2="18" />
    <path d="M16 10h.01" />
    <path d="M12 10h.01" />
    <path d="M8 10h.01" />
    <path d="M12 14h.01" />
    <path d="M8 14h.01" />
    <path d="M12 18h.01" />
    <path d="M8 18h.01" />
  </BaseIcon>
);

export const ShieldCheck: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="m9 12 2 2 4-4" />
  </BaseIcon>
);

export const Shield: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
  </BaseIcon>
);

export const AlertTriangle: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </BaseIcon>
);

export const Award: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </BaseIcon>
);

export const BarChart3: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M3 3v18h18" />
    <path d="M18 17V9" />
    <path d="M13 17V5" />
    <path d="M8 17v-3" />
  </BaseIcon>
);

export const Brain: React.FC<IconProps> = (p) => (
  <BaseIcon {...p}>
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
  </BaseIcon>
);
