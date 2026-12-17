'use client';

import { Eye, Lightbulb, Target, ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/lib/contexts/LanguageContext';

interface ReflectionQuestion {
  stage: string;
  question: string;
  guidance: string;
}

interface QuestionsTabProps {
  questions?: ReflectionQuestion[];
  answers?: Record<number, string>;
  onAnswerChange?: (index: number, value: string) => void;
}

const stageConfig = {
  observation: {
    icon: Eye,
    color: 'border-blue-500 bg-blue-50',
    badgeColor: 'bg-blue-100 text-blue-700',
    title: '1. Observación',
    subtitle: '¿Qué dice el texto?',
    description: 'Identifica personajes, lugares, palabras repetidas y verbos de acción. No supongas nada todavía.',
  },
  interpretation: {
    icon: Lightbulb,
    color: 'border-amber-500 bg-amber-50',
    badgeColor: 'bg-amber-100 text-amber-700',
    title: '2. Interpretación',
    subtitle: '¿Qué significa?',
    description: 'Investiga el contexto histórico y cultural. ¿A quién se le escribió? ¿Por qué?',
  },
  application: {
    icon: Target,
    color: 'border-green-500 bg-green-50',
    badgeColor: 'bg-green-100 text-green-700',
    title: '3. Aplicación',
    subtitle: '¿Qué significa para mí?',
    description: '¿Cómo cambia esto mi forma de pensar o actuar hoy?',
  },
};

type StageKey = keyof typeof stageConfig;

export function QuestionsTab({ questions = [], answers = {}, onAnswerChange }: QuestionsTabProps) {
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);
  const [draftAnswers, setDraftAnswers] = useState<Record<number, string>>(answers);
  const [savedIndicators, setSavedIndicators] = useState<Record<number, boolean>>({});
  const saveTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const hideTimersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const { language } = useLanguage();

  useEffect(() => {
    setDraftAnswers(answers);
  }, [answers]);

  useEffect(() => {
    const saveTimers = saveTimersRef.current;
    const hideTimers = hideTimersRef.current;
    return () => {
      saveTimers.forEach((timer) => clearTimeout(timer));
      hideTimers.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  if (!questions || questions.length === 0) {
    return (
      <div className="py-12 text-center text-slate-600 flex flex-col items-center gap-3">
        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center">
          <MessageSquare className="h-6 w-6 text-slate-600" />
        </div>
        <p className="text-lg font-semibold">
          {language === 'es' ? 'Preguntas de reflexión no disponibles' : 'Reflection questions are not available'}
        </p>
        <p className="text-sm mt-1">
          {language === 'es'
            ? 'No hay preguntas cargadas para este capítulo todavía.'
            : 'No questions have been loaded for this chapter yet.'}
        </p>
      </div>
    );
  }

  const questionsByStage = questions.reduce((acc, q, idx) => {
    if (!acc[q.stage]) acc[q.stage] = [];
    acc[q.stage].push({ ...q, originalIndex: idx });
    return acc;
  }, {} as Record<string, Array<ReflectionQuestion & { originalIndex: number }>>);

  const toggleQuestion = (idx: number) => {
    setExpandedQuestion(expandedQuestion === idx ? null : idx);
  };

  const handleQuestionTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleQuestion(idx);
    }
    if (event.key === 'Escape') {
      setExpandedQuestion(null);
    }
  };

  const scheduleAutosave = (idx: number, value: string) => {
    const existingSaveTimer = saveTimersRef.current.get(idx);
    if (existingSaveTimer) {
      clearTimeout(existingSaveTimer);
    }

    const timer = setTimeout(() => {
      onAnswerChange?.(idx, value);
      setSavedIndicators((prev) => ({ ...prev, [idx]: true }));

      const existingHideTimer = hideTimersRef.current.get(idx);
      if (existingHideTimer) {
        clearTimeout(existingHideTimer);
      }

      const hideTimer = setTimeout(() => {
        setSavedIndicators((prev) => ({ ...prev, [idx]: false }));
      }, 2000);

      hideTimersRef.current.set(idx, hideTimer);
    }, 800);

    saveTimersRef.current.set(idx, timer);
  };

  const updateAnswer = (idx: number, value: string) => {
    setDraftAnswers((prev) => ({ ...prev, [idx]: value }));
    scheduleAutosave(idx, value);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Metodología Inductiva Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg p-4 sm:p-6 space-y-2">
        <h2 className="text-xl sm:text-2xl font-bold">Método Inductivo de Estudio Bíblico</h2>
        <p className="text-xs sm:text-sm text-blue-50">
          La técnica &quot;reina&quot; que permite que el texto hable por sí mismo antes de sacar conclusiones personales.
        </p>
      </div>

      {/* Stages */}
      {(['observation', 'interpretation', 'application'] as StageKey[]).map((stageKey) => {
        const stage = stageConfig[stageKey];
        const Icon = stage.icon;
        const stageQuestions = questionsByStage[stageKey] || [];

        return (
          <div key={stageKey} className="space-y-3 sm:space-y-4">
            {/* Stage Header */}
            <div className={`border-l-4 ${stage.color} rounded-r-lg p-3 sm:p-4`}>
              <div className="flex items-center gap-3 mb-2">
                <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">{stage.title}</h3>
                <span className={`ml-auto px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold ${stage.badgeColor}`}>
                  {stageQuestions.length} preguntas
                </span>
              </div>
              <p className="text-base sm:text-lg font-semibold text-slate-800 mb-1">{stage.subtitle}</p>
              <p className="text-xs sm:text-sm text-slate-600">{stage.description}</p>
            </div>

            {/* Questions List */}
            <div className="space-y-3 sm:ml-4">
              {stageQuestions.map((q, localIdx) => {
                const idx = q.originalIndex;
                const isExpanded = expandedQuestion === idx;

                return (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                  >
                    {/* Question Header */}
                    <button
                      onClick={() => toggleQuestion(idx)}
                      onKeyDown={(event) => handleQuestionTriggerKeyDown(event, idx)}
                      className="w-full text-left p-3 sm:p-4 bg-white hover:bg-slate-50 transition-colors flex items-start justify-between gap-3"
                    >
                      <div className="flex-1">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium ${stage.badgeColor} mr-2`}>
                          Pregunta {localIdx + 1}
                        </span>
                        <p className="text-sm sm:text-base font-medium text-slate-900 mt-1">{q.question}</p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5 text-slate-400 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-slate-400 flex-shrink-0" />
                      )}
                    </button>

                    {/* Expanded Content */}
                    {isExpanded && (
                      <div className="border-t border-slate-200 bg-slate-50 p-3 sm:p-4 space-y-4">
                        {/* Guidance */}
                        <div className="bg-blue-50 border border-blue-200 rounded p-3">
                          <p className="text-[10px] sm:text-xs font-semibold text-blue-900 mb-1">💡 Guía para responder:</p>
                          <p className="text-xs sm:text-sm text-blue-800">{q.guidance}</p>
                        </div>

                        {/* Answer Textarea */}
                        <div>
                          <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                            Tu respuesta:
                          </label>
                          <textarea
                            value={draftAnswers[idx] || ''}
                            onChange={(e) => updateAnswer(idx, e.target.value)}
                            placeholder="Escribe tu reflexión aquí..."
                            className="w-full min-h-[100px] sm:min-h-[120px] p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y text-xs sm:text-sm"
                          />
                          <p
                            className={`text-[10px] sm:text-xs mt-1 transition-opacity ${savedIndicators[idx] ? 'opacity-100 text-emerald-700' : 'opacity-0 text-transparent'}`}
                            aria-live="polite"
                          >
                            {language === 'es' ? '✓ Guardado' : '✓ Saved'}
                          </p>
                          <p className="text-[10px] sm:text-xs text-slate-600 mt-1">
                            {draftAnswers[idx]?.length || 0} caracteres
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => updateAnswer(idx, '')}
                            className="w-full sm:w-auto px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors text-xs sm:text-sm font-medium"
                          >
                            Limpiar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Study Methodology Info */}
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-300 rounded-lg p-4 sm:p-6 space-y-4">
        <h3 className="text-base sm:text-lg font-bold text-slate-900">📚 Otras Metodologías de Estudio</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-3 sm:p-4 border border-slate-200">
            <h4 className="text-sm sm:text-base font-semibold text-slate-900 mb-2">Método Sintético</h4>
            <p className="text-xs sm:text-sm text-slate-600">
              Estudia el libro completo de una vez para entender el argumento general del autor.
            </p>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 border border-slate-200">
            <h4 className="text-sm sm:text-base font-semibold text-slate-900 mb-2">Método Biográfico</h4>
            <p className="text-xs sm:text-sm text-slate-600">
              Ideal para aprender de las virtudes y errores de personajes específicos.
            </p>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 border border-slate-200">
            <h4 className="text-sm sm:text-base font-semibold text-slate-900 mb-2">Lectio Divina</h4>
            <p className="text-xs sm:text-sm text-slate-600">
              Técnica contemplativa antigua enfocada en la meditación espiritual.
            </p>
          </div>
          <div className="bg-white rounded-lg p-3 sm:p-4 border border-slate-200">
            <h4 className="text-sm sm:text-base font-semibold text-slate-900 mb-2">Herramientas Esenciales</h4>
            <p className="text-xs sm:text-sm text-slate-600">
              Versiones múltiples, comentarios bíblicos y concordancias para profundizar.
            </p>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 sm:p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs sm:text-sm font-semibold text-slate-700">Progreso de respuestas</span>
          <span className="text-xs sm:text-sm text-slate-600">
            {Object.keys(answers).filter((k) => answers[parseInt(k, 10)]?.trim().length > 0).length} de {questions.length}
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2.5">
          <div
            className="bg-green-600 h-2.5 rounded-full transition-all"
            style={{
              width: `${(Object.keys(answers).filter((k) => answers[parseInt(k, 10)]?.trim().length > 0).length / questions.length) * 100}%`,
            }}
          ></div>
        </div>
      </div>
    </div>
  );
}
