import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenAssistant: () => void;
}

const NAV_ITEMS = [
  { label: 'Serviços', href: '#servicos' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Atendimento', href: '#atendimento' },
  { label: 'Contato', href: '#contato' },
] as const;

export function Navbar({ onOpenAssistant }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none px-4 pt-3 sm:pt-5">
      <div className="max-w-5xl mx-auto flex flex-col items-center gap-2">
        {/* Two separated pill elements centered at top */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          {/* Pill 1: Brand + Navigation */}
          <nav
            aria-label="Navegação principal"
            className="pointer-events-auto flex items-center justify-between sm:justify-start gap-5 lg:gap-7 bg-white/92 backdrop-blur-md border border-white/60 rounded-full px-4 sm:px-5 py-2 shadow-[0_10px_32px_rgba(2,12,31,0.16)] w-full sm:w-auto"
          >
            <a
              href="#inicio"
              className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-full px-1"
              aria-label="Fast Ar Condicionado SP - Início"
            >
              <img
                src="/assets/aistudio/Logo_Fast_Ar_Condicionado_em_3D_bc651268.png"
                alt="Fast Ar Condicionado SP"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </a>

            <div className="hidden md:flex items-center gap-6">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors duration-150 whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-blue-700 hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-slate-700 hover:text-blue-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </nav>

          {/* Pill 2: Primary Action Pill */}
          <button
            type="button"
            onClick={onOpenAssistant}
            className="pointer-events-auto hidden sm:inline-flex items-center gap-2 bg-white/94 hover:bg-blue-700 text-slate-900 hover:text-white backdrop-blur-md border border-white/60 hover:border-blue-700 rounded-full px-5 py-2.5 text-sm font-medium shadow-[0_10px_32px_rgba(2,12,31,0.16)] transition-all duration-200 group whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <span>Solicitar atendimento</span>
            <ArrowRight className="w-4 h-4 text-blue-700 group-hover:text-white group-hover:translate-x-0.5 transition-transform duration-150" />
          </button>
        </div>

        {/* Mobile dropdown navigation */}
        {mobileMenuOpen && (
          <div className="pointer-events-auto md:hidden w-full bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3 shadow-lg">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:text-blue-700 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAssistant();
                }}
                className="mt-1 inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl px-4 py-2.5 text-sm font-medium transition-colors"
              >
                <span>Solicitar atendimento</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
