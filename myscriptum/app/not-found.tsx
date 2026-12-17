import Link from 'next/link';
import { Compass, Home, BookOpen } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100">
          <Compass className="h-7 w-7 text-blue-600" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-slate-900">Página no encontrada</h1>
          <p className="text-sm text-slate-600">
            La página o el capítulo que buscas no existe o fue movido.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/home"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Home className="h-4 w-4" />
            Inicio
          </Link>
          <Link
            href="/library"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <BookOpen className="h-4 w-4" />
            Biblioteca
          </Link>
        </div>
      </div>
    </div>
  );
}
