import React, { useMemo } from 'react';
import katex from 'katex';

interface LatexProps {
  tex: string;
  block?: boolean;
  className?: string;
}

/**
 * Renders static LaTeX math expressions via KaTeX in inline or display mode.
 */
export const Latex: React.FC<LatexProps> = ({
  tex,
  block = false,
  className = '',
}) => {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: block,
        throwOnError: false,
        output: 'htmlAndMathml',
        strict: false,
      }),
    [tex, block]
  );

  if (block) {
    return (
      <div
        className={`overflow-x-auto overflow-y-hidden py-1.5 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`inline-block align-baseline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
