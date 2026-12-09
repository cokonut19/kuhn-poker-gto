import React, { useState } from 'react';
import { ChevronDown } from './Icons';

interface ExplainDropdownProps {
  /** Short, bold Beamer headline always visible on the slide */
  title: React.ReactNode;
  /** Optional compact formula or keyword shown on the right of the headline */
  badge?: React.ReactNode;
  /** Detailed, easy-to-understand explanation shown only when expanded */
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

export const ExplainDropdown: React.FC<ExplainDropdownProps> = ({
  title,
  badge,
  children,
  defaultOpen = false,
  className = '',
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={`border border-zinc-800 rounded-lg bg-[#0e1116]/70 overflow-hidden transition-colors ${
        open ? 'border-zinc-700' : 'hover:border-zinc-700'
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors hover:bg-zinc-800/30"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <ChevronDown
            className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180 text-zinc-200' : '-rotate-90'
            }`}
          />
          <span className="text-sm lg:text-base font-medium text-zinc-100 leading-snug">
            {title}
          </span>
        </div>
        {badge && (
          <span className="font-mono text-xs lg:text-sm text-emerald-400 shrink-0">
            {badge}
          </span>
        )}
      </button>

      {open && (
        <div className="px-4 pb-3.5 pt-2 border-t border-zinc-800/80 text-sm text-zinc-300 leading-relaxed space-y-2 animate-deal">
          {children}
        </div>
      )}
    </div>
  );
};
