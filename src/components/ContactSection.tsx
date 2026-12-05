import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, MapPin, MessageSquare } from 'lucide-react';
import {
  buildContactFormWhatsappUrl,
  FAST_AR_BASE_WHATSAPP_URL,
  FAST_AR_CEP,
  FAST_AR_WHATSAPP_DISPLAY,
  validateContactForm,
  type ContactFormInput,
} from '../utils/whatsapp';

interface ContactSectionProps {
  onOpenAssistant: () => void;
}

export function ContactSection({ onOpenAssistant }: ContactSectionProps) {
  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    neighborhood: '',
    service: 'instalacao',
    details: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [preparedUrl, setPreparedUrl] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      setPreparedUrl(null);
      return;
    }
    setErrors({});
    setPreparedUrl(buildContactFormWhatsappUrl(form));
  };

  return (
    <>
      <section id="contato" className="py-20 sm:py-28 bg-white border-t border-slate-200/70">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wide text-blue-700 mb-3">Contato</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance mb-5">
                Fale com a equipe da Fast Ar Condicionado SP.
              </h2>
              <p className="text-base text-slate-600 leading-relaxed mb-8">
                Prefere agilizar pelo nosso atendimento inteligente ou enviar sua solicitação
                diretamente para o WhatsApp? Escolha o canal mais prático para você.
              </p>

              <div className="space-y-4 pt-6 border-t border-slate-200 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-slate-900">Área de atendimento</p>
                    <p className="text-slate-600">
                      São Paulo e Grande São Paulo · CEP{' '}
                      <span className="font-mono tabular-nums">{FAST_AR_CEP}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageSquare
                    className="w-4 h-4 text-blue-700 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-slate-900">WhatsApp comercial</p>
                    <a
                      href={FAST_AR_BASE_WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 hover:text-blue-800 font-mono tabular-nums transition-colors"
                    >
                      {FAST_AR_WHATSAPP_DISPLAY}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={onOpenAssistant}
                  className="group inline-flex items-center gap-2.5 bg-slate-900 hover:bg-blue-700 text-white rounded-full px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <span>Conversar com a assistente IA</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-slate-50/70 rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Nome completo
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Seu nome"
                      className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-neighborhood"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Bairro ou cidade
                    </label>
                    <input
                      id="contact-neighborhood"
                      type="text"
                      value={form.neighborhood}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, neighborhood: e.target.value }))
                      }
                      placeholder="Ex: Mooca, Vila Mariana, Santo André"
                      className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    {errors.neighborhood && (
                      <p className="mt-1 text-xs text-red-600">{errors.neighborhood}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-service"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    Serviço desejado
                  </label>
                  <select
                    id="contact-service"
                    value={form.service}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        service: e.target.value as ContactFormInput['service'],
                      }))
                    }
                    className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="instalacao">Instalação de ar-condicionado</option>
                    <option value="manutencao">Manutenção preventiva ou corretiva</option>
                    <option value="higienizacao">Higienização e limpeza de filtros</option>
                    <option value="outro">Outro atendimento técnico</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-details"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    Detalhes do equipamento ou necessidade
                  </label>
                  <textarea
                    id="contact-details"
                    rows={3}
                    value={form.details}
                    onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))}
                    placeholder="Informe o tipo de aparelho, capacidade em BTUs (se souber) ou o que está acontecendo."
                    className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {errors.details && (
                    <p className="mt-1 text-xs text-red-600">{errors.details}</p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    className="group inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white rounded-full px-6 py-3 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <span>Preparar solicitação no WhatsApp</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                {preparedUrl && (
                  <div className="mt-4 p-4 rounded-xl bg-white border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="w-5 h-5 text-blue-700 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          Mensagem pronta para atendimento
                        </p>
                        <p className="text-xs text-slate-600">
                          Clique no botão ao lado para abrir o WhatsApp com os dados preenchidos.
                        </p>
                      </div>
                    </div>
                    <a
                      href={preparedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white rounded-full px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Continuar pelo WhatsApp</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-50 border-t border-slate-200 py-10">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Logo_Fast_Ar_Condicionado_em_3D_bc651268.png"
              alt="Fast Ar Condicionado SP"
              className="h-7 w-auto object-contain"
            />
            <div>
              <p className="font-display text-sm font-semibold text-slate-900">
                Fast Ar Condicionado SP
              </p>
              <p className="text-xs text-slate-500">
                São Paulo e Grande São Paulo · CEP {FAST_AR_CEP}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
            <a href="#servicos" className="hover:text-blue-700 transition-colors">
              Serviços
            </a>
            <a href="#sobre" className="hover:text-blue-700 transition-colors">
              Sobre
            </a>
            <a href="#atendimento" className="hover:text-blue-700 transition-colors">
              Atendimento
            </a>
            <a
              href={FAST_AR_BASE_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-700 transition-colors font-mono tabular-nums"
            >
              {FAST_AR_WHATSAPP_DISPLAY}
            </a>
            <span className="text-slate-400">
              © {new Date().getFullYear()} Fast Ar Condicionado SP
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
