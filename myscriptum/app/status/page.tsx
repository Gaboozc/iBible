'use client';

import Link from 'next/link';
import { getColors, useTheme } from '@/lib/contexts/ThemeContext';
import { useLanguage } from '@/lib/contexts/LanguageContext';

export default function StatusPage() {
  const { mode } = useTheme();
  const { language } = useLanguage();
  const palette = getColors(mode);
  const isEs = language === 'es';

  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: palette.bg.primary }}>
      <div className="max-w-2xl mx-auto">
        <div
          className="rounded-3xl p-8 space-y-6 shadow-[0_20px_60px_rgba(32,26,22,0.12)] border"
          style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderColor: palette.accent.primary }}
        >
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-2 text-green-600">
              ✅ {isEs ? 'Sistema en línea' : 'System Online'}
            </h1>
            <p className="text-lg" style={{ color: palette.text.primary }}>
              {isEs ? 'La aplicación iBible está funcionando' : 'iBible application is running'}
            </p>
          </div>

          <div className="rounded-2xl p-4 space-y-2" style={{ backgroundColor: palette.bg.primary }}>
            <h2 className="font-semibold" style={{ color: palette.text.secondary }}>
              {isEs ? 'Validaciones de estado:' : 'Status checks:'}
            </h2>
            <p className="text-green-700">✓ {isEs ? 'Renderizado frontend operativo' : 'Frontend rendering working'}</p>
            <p className="text-green-700">✓ {isEs ? 'Componentes React cargados' : 'React components loaded'}</p>
            <p className="text-green-700">✓ {isEs ? 'Ruteo de páginas funcional' : 'Page routing functional'}</p>
          </div>

          <div className="rounded-2xl p-4 space-y-2" style={{ backgroundColor: `${palette.accent.primary}22` }}>
            <h2 className="font-semibold" style={{ color: palette.text.secondary }}>
              {isEs ? 'Navegación:' : 'Navigation:'}
            </h2>
            <ul className="space-y-2" style={{ color: palette.accent.secondary }}>
              <li>
                <Link href="/home" className="hover:underline">→ {isEs ? 'Ir al inicio' : 'Go to Home'}</Link>
              </li>
              <li>
                <Link href="/api/health" className="hover:underline">→ {isEs ? 'Verificar salud de API' : 'Check API Health'}</Link>
              </li>
              <li>
                <Link href="/api/verse-of-day" className="hover:underline">→ {isEs ? 'Ver versículo del día' : 'Get Verse of Day'}</Link>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl p-4" style={{ backgroundColor: `${palette.accent.secondary}22` }}>
            <p className="text-sm" style={{ color: palette.text.primary }}>
              {isEs
                ? 'Si ves esta página, el despliegue está funcionando. Si otras rutas muestran 404, puede haber un problema de carga de datos.'
                : 'If you can see this page, deployment is working. If other pages show 404, there may be a data loading issue.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
