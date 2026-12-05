import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { FAST_AR_BASE_WHATSAPP_URL } from '../utils/whatsapp';

interface HeroSectionProps {
  onOpenAssistant: () => void;
}

const HERO_VIDEO_SRC = '/assets/aistudio/Animar_imagem_sem_zoom_855352a6_1f82a3bb.mp4';
const HERO_FALLBACK_IMAGE_SRC = '/src/assets/images/hero_climatizacao_fallback_1796492243383.jpg';

export function HeroSection({ onOpenAssistant }: HeroSectionProps) {
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <>
      {/* Full-bleed 100vh Hero Video — zero writing overlaid on the video */}
      <section
        id="inicio"
        aria-label="Apresentação Fast Ar Condicionado SP"
        className="relative w-full h-[100dvh] min-h-[560px] overflow-hidden bg-[#020c1f]"
      >
        {!videoFailed ? (
          <video
            src={HERO_VIDEO_SRC}
            poster={HERO_FALLBACK_IMAGE_SRC}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onError={() => setVideoFailed(true)}
            aria-label="Vídeo de apresentação Fast Ar Condicionado SP"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <img
            src={HERO_FALLBACK_IMAGE_SRC}
            alt="Ambiente residencial climatizado com ar-condicionado Split em São Paulo"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
      </section>

      {/* Clean white editorial introduction & primary conversion section */}
      <section className="w-full bg-white py-16 sm:py-24">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl flex flex-col items-start"
          >
            <button
              type="button"
              onClick={onOpenAssistant}
              className="group inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-blue-700 hover:text-blue-800 transition-colors mb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              <span>Climatização profissional em São Paulo</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <h1 className="font-display text-[clamp(2.15rem,3.6vw,3.35rem)] font-semibold tracking-[-0.025em] leading-[1.08] text-slate-900 text-balance mb-5">
              Seu conforto térmico começa com a{' '}
              <span className="text-blue-700">instalação</span> certa.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
              Instalação, manutenção e higienização de ar-condicionado com atendimento
              especializado em São Paulo e Grande SP.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={onOpenAssistant}
                className="group inline-flex items-center justify-center gap-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-full px-6 py-3.5 text-sm font-medium shadow-[0_10px_24px_rgba(29,78,216,0.22)] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <span>Solicitar atendimento</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
              </button>

              <a
                href={FAST_AR_BASE_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 hover:text-blue-700 border border-slate-200 hover:border-blue-600/40 rounded-full px-6 py-3.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <span>Falar pelo WhatsApp</span>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
