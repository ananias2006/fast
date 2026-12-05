import { useState } from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import {
  calculateRecommendedBtus,
  formatBtuLabel,
  type SunExposure,
} from '../utils/hvac';

interface ServicesSectionProps {
  onSelectServiceContext: (contextNote: string, openingMessage?: string) => void;
}

const SERVICES = [
  {
    number: '01',
    title: 'Instalação de Split',
    summary:
      'Instalação técnica de equipamentos Split novos e inverter com dimensionamento adequado de BTUs, avaliação de infraestrutura frigorígena, drenagem e posicionamento para máximo rendimento.',
    actionLabel: 'Solicitar instalação',
    contextNote: 'O cliente clicou em Instalação de Ar-Condicionado Split.',
    openingHint: 'Olá! Gostaria de informações para instalação de um ar-condicionado Split.',
  },
  {
    number: '02',
    title: 'Manutenção Preventiva e Corretiva',
    summary:
      'Diagnóstico técnico para aparelhos que não gelam, vazamentos de água, ruídos incomuns e revisões periódicas para preservar a vida útil e eficiência do equipamento.',
    actionLabel: 'Solicitar manutenção',
    contextNote: 'O cliente clicou em Manutenção de Ar-Condicionado.',
    openingHint: 'Olá! Preciso de atendimento para manutenção de ar-condicionado.',
  },
  {
    number: '03',
    title: 'Higienização Completa',
    summary:
      'Limpeza técnica de filtros, serpentina e bandeja da evaporadora para remover acúmulo de sujeira, eliminar mau cheiro e melhorar a qualidade do ar no ambiente.',
    actionLabel: 'Solicitar higienização',
    contextNote: 'O cliente clicou em Higienização de Ar-Condicionado.',
    openingHint: 'Olá! Tenho interesse em fazer a higienização do meu ar-condicionado.',
  },
] as const;

export function ServicesSection({ onSelectServiceContext }: ServicesSectionProps) {
  const [areaSqm, setAreaSqm] = useState<number>(18);
  const [peopleCount, setPeopleCount] = useState<number>(2);
  const [electronicsCount, setElectronicsCount] = useState<number>(1);
  const [sunExposure, setSunExposure] = useState<SunExposure>('sol_manha');
  const [imgError, setImgError] = useState(false);

  const btuResult = calculateRecommendedBtus({
    areaSqm,
    peopleCount,
    electronicsCount,
    sunExposure,
  });

  const handleConsultBtu = () => {
    const exposureText =
      sunExposure === 'sombra'
        ? 'ambiente sem sol direto'
        : sunExposure === 'sol_manha'
          ? 'sol da manhã'
          : 'sol da tarde intenso';
    const context = `O visitante usou a calculadora de BTUs: ambiente de ${areaSqm}m², ${peopleCount} pessoa(s), ${electronicsCount} eletrônico(s), ${exposureText}. Carga estimada: ${formatBtuLabel(btuResult.estimatedLoadBtu)} (sugestão nominal: ${formatBtuLabel(btuResult.recommendedNominalBtu)}).`;
    onSelectServiceContext(
      context,
      `Calculei uma estimativa de ${formatBtuLabel(btuResult.recommendedNominalBtu)} para um ambiente de ${areaSqm}m² e gostaria de confirmar se essa capacidade é ideal.`,
    );
  };

  return (
    <section id="servicos" className="py-20 sm:py-28 bg-slate-50/70 border-t border-slate-200/70">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl mb-12 sm:mb-16">
          <p className="text-xs font-medium tracking-wide text-blue-700 mb-3">
            Especialidades Técnicas
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
            Soluções completas em climatização residencial e comercial.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left column: Editorial visual + BTU Estimator */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imgError ? (
                <img
                  src="/src/assets/images/servico_instalacao_split_1796492243473.jpg"
                  alt="Aparelho de ar-condicionado Split instalado em parede minimalista"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 text-slate-500 text-sm px-6 text-center">
                  Instalação limpa e alinhada de equipamentos Split em São Paulo
                </div>
              )}
            </div>

            {/* Interactive BTU Calculator */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Dimensionamento Rápido de BTUs
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Referência inicial para escolha do equipamento
                  </p>
                </div>
                <Calculator className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <label htmlFor="btu-area" className="font-medium text-slate-700">
                      Área do ambiente
                    </label>
                    <span className="font-mono tabular-nums text-sm font-medium text-blue-700">
                      {areaSqm} m²
                    </span>
                  </div>
                  <input
                    id="btu-area"
                    type="range"
                    min={8}
                    max={80}
                    step={1}
                    value={areaSqm}
                    onChange={(e) => setAreaSqm(Number(e.target.value))}
                    className="w-full accent-blue-700 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="btu-people"
                      className="block text-xs font-medium text-slate-600 mb-1"
                    >
                      Pessoas no local
                    </label>
                    <input
                      id="btu-people"
                      type="number"
                      min={1}
                      max={30}
                      value={peopleCount}
                      onChange={(e) => setPeopleCount(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="btu-electronics"
                      className="block text-xs font-medium text-slate-600 mb-1"
                    >
                      Eletrônicos / TVs
                    </label>
                    <input
                      id="btu-electronics"
                      type="number"
                      min={0}
                      max={20}
                      value={electronicsCount}
                      onChange={(e) =>
                        setElectronicsCount(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-600 mb-1.5">
                    Incidência solar
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
                    {(
                      [
                        { id: 'sombra', label: 'Sombra' },
                        { id: 'sol_manha', label: 'Sol manhã' },
                        { id: 'sol_tarde', label: 'Sol tarde' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSunExposure(opt.id)}
                        className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                          sunExposure === opt.id
                            ? 'bg-white text-blue-700 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">Capacidade sugerida</p>
                    <p
                      data-testid="btu-recommendation"
                      className="font-display text-2xl font-semibold text-slate-900 font-mono tabular-nums"
                    >
                      {formatBtuLabel(btuResult.recommendedNominalBtu)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleConsultBtu}
                    className="group inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-blue-700 text-white rounded-full px-4 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <span>Validar com a IA</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">{btuResult.note}</p>
              </div>
            </div>
          </div>

          {/* Right column: Numbered editorial services list */}
          <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
            {SERVICES.map((service) => (
              <article key={service.number} className="py-8 first:pt-2 sm:py-10">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-8">
                  <span className="font-mono tabular-nums text-sm font-medium text-blue-700 shrink-0 pt-1">
                    {service.number}.
                  </span>
                  <div className="flex-1">
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 mb-2.5">
                      {service.title}
                    </h3>
                    <p className="text-slate-600 leading-relaxed mb-5 max-w-2xl">
                      {service.summary}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectServiceContext(service.contextNote, service.openingHint)
                      }
                      className="group inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                    >
                      <span>{service.actionLabel}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
