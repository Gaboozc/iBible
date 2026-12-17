'use client';

import { ProgressTracker } from '@/components/ProgressTracker';
import Link from 'next/link';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';

export default function ProgressPage() {
  const { mode } = useTheme();
  const palette = getColors(mode);

  return (
    <div className="min-h-screen py-12 px-4" style={{ backgroundColor: palette.bg.primary }}>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link
            href="/"
            className="font-medium mb-4 inline-block transition-colors"
            style={{ color: palette.accent.secondary }}
          >
            ← Volver al inicio
          </Link>
        </div>
        <ProgressTracker />
      </div>
    </div>
  );
}
