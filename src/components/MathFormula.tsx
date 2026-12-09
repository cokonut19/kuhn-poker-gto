import React from 'react';

interface FracProps {
  num: React.ReactNode;
  den: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Renders a genuine stacked mathematical fraction with crisp numerator,
 * vinculum bar, and denominator for Beamer readability.
 */
export const Frac: React.FC<FracProps> = ({
  num,
  den,
  className = '',
  size = 'md',
}) => {
  const sizeClass =
    size === 'lg'
      ? 'text-[1.05em] px-1'
      : size === 'sm'
      ? 'text-[0.82em] px-0.5'
      : 'text-[0.92em] px-0.5';

  return (
    <span
      className={`inline-flex flex-col items-center justify-center align-middle leading-none mx-0.5 math-font ${sizeClass} ${className}`}
    >
      <span className="px-1 pb-[2px] border-b border-current text-center whitespace-nowrap">
        {num}
      </span>
      <span className="px-1 pt-[2px] text-center whitespace-nowrap">{den}</span>
    </span>
  );
};

interface MathVarProps {
  children: React.ReactNode;
  sub?: React.ReactNode;
  sup?: React.ReactNode;
  className?: string;
  italic?: boolean;
}

/**
 * Renders a clean mathematical variable with optional subscript/superscript.
 */
export const MVar: React.FC<MathVarProps> = ({
  children,
  sub,
  sup,
  className = '',
  italic = true,
}) => (
  <span className={`math-font inline-flex items-baseline ${className}`}>
    <span className={italic ? 'italic' : ''}>{children}</span>
    {sub !== undefined && (
      <sub className="text-[0.72em] leading-none not-italic ml-[1px] -bottom-[0.2em]">
        {sub}
      </sub>
    )}
    {sup !== undefined && (
      <sup className="text-[0.72em] leading-none not-italic ml-[1px] -top-[0.45em]">
        {sup}
      </sup>
    )}
  </span>
);

interface BigSumProps {
  lower?: React.ReactNode;
  upper?: React.ReactNode;
  className?: string;
}

/**
 * Renders a crisp summation symbol Σ with optional lower/upper index.
 */
export const BigSum: React.FC<BigSumProps> = ({ lower, upper, className = '' }) => (
  <span
    className={`inline-flex flex-col items-center justify-center align-middle leading-none mx-1 math-font ${className}`}
  >
    {upper && <span className="text-[0.65em] mb-[1px]">{upper}</span>}
    <span className="text-[1.35em] leading-none font-normal">Σ</span>
    {lower && <span className="text-[0.65em] mt-[1px]">{lower}</span>}
  </span>
);

interface MathFormulaProps {
  children: React.ReactNode;
  className?: string;
}

export const MathLine: React.FC<MathFormulaProps> = ({
  children,
  className = '',
}) => (
  <div
    className={`math-font inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 tracking-normal ${className}`}
  >
    {children}
  </div>
);
