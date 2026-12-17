'use client';

import { useEffect, useRef, useState } from 'react';
import { BookOpen, Zap, Brain, Link2, MessageSquare, FileText, Columns2 } from 'lucide-react';
import { useTheme, getColors } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';

type TabId = 'context' | 'text' | 'analysis' | 'etymology' | 'connections' | 'questions' | 'compare';

interface TabsProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs = [
  {
    id: 'context' as TabId,
    labelKey: 'tab.context',
    icon: BookOpen,
  },
  {
    id: 'text' as TabId,
    labelKey: 'tab.text',
    icon: FileText,
  },
  {
    id: 'analysis' as TabId,
    labelKey: 'tab.analysis',
    icon: Brain,
  },
  {
    id: 'etymology' as TabId,
    labelKey: 'tab.etymology',
    icon: Zap,
  },
  {
    id: 'connections' as TabId,
    labelKey: 'tab.connections',
    icon: Link2,
  },
  {
    id: 'questions' as TabId,
    labelKey: 'tab.reflection',
    icon: MessageSquare,
  },
  {
    id: 'compare' as TabId,
    labelKey: 'tab.compare',
    icon: Columns2,
  },
];

export function StudyTabs({ activeTab, onTabChange }: TabsProps) {
  const { mode } = useTheme();
  const { t } = useLanguage();
  const palette = getColors(mode);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [showRightFade, setShowRightFade] = useState(false);

  useEffect(() => {
    const container = tabsRef.current;
    if (!container) return;

    const updateFade = () => {
      const hasOverflow = container.scrollWidth > container.clientWidth;
      const atEnd = container.scrollLeft + container.clientWidth >= container.scrollWidth - 2;
      setShowRightFade(hasOverflow && !atEnd);
    };

    updateFade();
    container.addEventListener('scroll', updateFade);
    window.addEventListener('resize', updateFade);

    return () => {
      container.removeEventListener('scroll', updateFade);
      window.removeEventListener('resize', updateFade);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent, currentId: TabId) => {
    const ids = tabs.map((t) => t.id);
    const idx = ids.indexOf(currentId);
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      onTabChange(ids[(idx + 1) % ids.length]);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      onTabChange(ids[(idx - 1 + ids.length) % ids.length]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      onTabChange(ids[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      onTabChange(ids[ids.length - 1]);
    }
  };

  return (
    <div className="border-b sticky top-0 z-10" style={{ borderColor: palette.accent.primary, backgroundColor: palette.bg.secondary }}>
      <div className="container mx-auto px-4 relative">
        <div
          ref={tabsRef}
          role="tablist"
          aria-label="Secciones de estudio"
          className="flex overflow-x-auto gap-2 -mb-px scroll-smooth snap-x snap-mandatory"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`tabpanel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => onTabChange(tab.id)}
                onKeyDown={(e) => handleKeyDown(e, tab.id)}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-3 sm:py-4 min-h-11 text-xs sm:text-sm font-medium transition-all whitespace-nowrap border-b-2 snap-start"
                style={{
                  borderBottomColor: isActive ? palette.accent.primary : 'transparent',
                  color: isActive ? palette.text.secondary : palette.accent.secondary,
                  backgroundColor: isActive ? palette.bg.primary : 'transparent',
                }}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{t(tab.labelKey)}</span>
              </button>
            );
          })}
        </div>
        {showRightFade && (
          <div
            className="pointer-events-none absolute right-0 top-0 h-full w-10"
            style={{ background: `linear-gradient(to right, transparent, ${palette.bg.secondary})` }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
