import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { FAST_AR_CEP } from '../utils/whatsapp';

interface AboutCoverageSectionProps {
  onSelectRegion: (region: string) => void;
}

const COVERAGE_REGIONS = [
  'Zona Leste (Mooca, Tatuapé, Vila Prudente)',
  'Zona Sul (Vila Mariana, Moema, Brooklin)',
  'Zona Oeste (Pinheiros, Perdizes, Lapa)',
  'Zona Norte (Santana, Tucuruvi)',
  'Região Central',
  'Grande São Paulo (ABC, Guarulhos, Osasco, Barueri)',
] as const;

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Entendimento da sua necessidade',
    description:
      'Nossa assistente comercial identifica o serviço desejado, o tipo de equipamento e as condições básicas do local.',
  },
  {
    step: '02',
    title: 'Avaliação técnica transparente',
    description:
      'Analisamos capacidade em BTUs, infraestrutura necessária ou sintomas do aparelho sem promessas genéricas.',
  },
  {
    step: '03',
    title: 'Continuidade direta com a equipe',
    description:
      'Com o resumo pronto, você segue diretamente pelo WhatsApp com nossa equipe para alinhamento técnico e atendimento.',
  },
] as const;

export function AboutCoverageSection({ onSelectRegion }: AboutCoverageSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <>
      {/* Sobre Section */}
      <section id="sobre" className="py-20 sm:py-28 bg-white">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-blue-700 mb-3">
                Sobre a Fast Ar Condicionado SP
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance mb-5">
                Critério técnico e acabamento limpo do início ao fim.
              </h2>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
                Atuamos em São Paulo e Grande São Paulo com foco em instalações bem
                executadas, manutenções assertivas e higienizações completas que respeitam o
                seu ambiente.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-200">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
                    Infraestrutura correta
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Verificação cuidadosa do posicionamento, drenagem e capacidade elétrica antes
                    de instalar o equipamento.
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900 mb-1.5">
                    Diagnóstico objetivo
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Atendimento claro para identificar quando o aparelho precisa de revisão,
                    reparo ou limpeza periódica.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                {!imgError ? (
                  <img
                    src="/src/assets/images/sobre_engenharia_ar_1796492244428.jpg"
                    alt="Ambiente corporativo climatizado em São Paulo"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 text-slate-500 text-sm px-6 text-center">
                    Climatização para residências, escritórios e espaços comerciais em São Paulo
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Atendimento Section */}
      <section
        id="atendimento"
        className="py-20 sm:py-28 bg-slate-50/70 border-t border-slate-200/70"
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-wide text-blue-700 mb-3">
                Como funciona o atendimento
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance mb-10">
                Atendimento ágil, organizado e sem etapas desnecessárias.
              </h2>

              <div className="space-y-8">
                {PROCESS_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="flex items-start gap-5 pt-6 border-t border-slate-200 first:border-t-0 first:pt-0"
                  >
                    <span className="font-mono tabular-nums text-sm font-medium text-blue-700 pt-1 shrink-0">
                      {item.step}.
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-slate-900 mb-1.5">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Area served selector */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8">
              <div className="flex items-center gap-2.5 text-blue-700 mb-3">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-xs font-medium">
                  São Paulo e Grande SP · CEP base {FAST_AR_CEP}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900 mb-2">
                Regiões de atendimento
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                Selecione sua região para iniciar o atendimento direto com nossa assistente
                virtual.
              </p>

              <div className="divide-y divide-slate-100 border-y border-slate-100">
                {COVERAGE_REGIONS.map((region) => (
                  <button
                    key={region}
                    type="button"
                    onClick={() => onSelectRegion(region)}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-700 hover:text-blue-700 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  >
                    <span>{region}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
