import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/app/providers";
import { MobileNav } from "@/components/MobileNav";

export const metadata: Metadata = {
  title: "MyScriptum — Estudia la Biblia con Contexto Histórico",
  description: "Plataforma de formación bíblica seria con contexto histórico profundo, etimología hebrea/griega y conexiones intertextuales. 100% gratis.",
  keywords: "biblia, estudio bíblico, contexto histórico, etimología hebrea, formación bíblica",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased pb-safe">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-white focus:text-slate-900 focus:rounded-lg focus:shadow-lg focus:font-medium focus:text-sm"
        >
          Saltar al contenido
        </a>
        <Providers>
          {children}
          <MobileNav />
        </Providers>
      </body>
    </html>
  );
}
