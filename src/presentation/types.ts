import type React from 'react';

export interface SlideDefinition {
  id: number;
  section: string;
  title: string;
  previewFormula?: string;
  steps: number;
  notes: string[];
  Component: React.FC<{ step: number }>;
}
