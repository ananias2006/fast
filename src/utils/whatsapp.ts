export const FAST_AR_WHATSAPP_NUMBER = '5511970502017';
export const FAST_AR_WHATSAPP_DISPLAY = '+55 11 97050-2017';
export const FAST_AR_CEP = '03244-120';
export const FAST_AR_BASE_WHATSAPP_URL = `https://wa.me/${FAST_AR_WHATSAPP_NUMBER}`;

export const INITIAL_ASSISTANT_GREETING =
  'Olá! Seja bem-vindo à Fast Ar Condicionado SP. Sou a assistente virtual da empresa. Como posso ajudar você hoje? Está procurando instalação, manutenção ou higienização de ar-condicionado?';

export type LeadTemperature = 'frio' | 'morno' | 'quente';
export type ServiceCategory =
  | 'instalacao'
  | 'manutencao'
  | 'higienizacao'
  | 'outro'
  | 'indefinido';

export interface LeadQualification {
  temperature: LeadTemperature;
  serviceType: ServiceCategory;
  equipmentType: string;
  btus: string;
  quantity: string;
  location: string;
  urgency: string;
  problemSummary: string;
  readyForWhatsappHandoff: boolean;
}

const SERVICE_LABELS: Record<ServiceCategory, string> = {
  instalacao: 'Instalação de ar-condicionado',
  manutencao: 'Manutenção de ar-condicionado',
  higienizacao: 'Higienização / limpeza de ar-condicionado',
  outro: 'Atendimento técnico em climatização',
  indefinido: 'Atendimento em ar-condicionado',
};

export function buildWhatsappHandoffUrl(lead?: Partial<LeadQualification> | null): string {
  if (!lead) {
    return FAST_AR_BASE_WHATSAPP_URL;
  }

  const lines: string[] = [
    'Olá, equipe Fast Ar Condicionado SP! Vim pelo site e gostaria de dar continuidade ao meu atendimento.',
  ];

  const serviceLabel =
    lead.serviceType && lead.serviceType !== 'indefinido'
      ? SERVICE_LABELS[lead.serviceType]
      : '';

  if (serviceLabel) lines.push(`• Serviço: ${serviceLabel}`);
  if (lead.equipmentType?.trim()) lines.push(`• Equipamento: ${lead.equipmentType.trim()}`);
  if (lead.btus?.trim()) lines.push(`• Capacidade: ${lead.btus.trim()}`);
  if (lead.quantity?.trim()) lines.push(`• Quantidade: ${lead.quantity.trim()}`);
  if (lead.location?.trim()) lines.push(`• Região/Bairro: ${lead.location.trim()}`);
  if (lead.urgency?.trim()) lines.push(`• Prazo desejado: ${lead.urgency.trim()}`);
  if (lead.problemSummary?.trim()) lines.push(`• Detalhes: ${lead.problemSummary.trim()}`);

  if (lines.length === 1) {
    return FAST_AR_BASE_WHATSAPP_URL;
  }

  return `${FAST_AR_BASE_WHATSAPP_URL}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export interface ContactFormInput {
  name: string;
  neighborhood: string;
  service: 'instalacao' | 'manutencao' | 'higienizacao' | 'outro';
  details: string;
}

export function validateContactForm(input: ContactFormInput): {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
} {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Informe seu nome.';
  }
  if (input.neighborhood.trim().length < 2) {
    errors.neighborhood = 'Informe seu bairro ou cidade em São Paulo / Grande SP.';
  }
  if (input.details.trim().length < 8) {
    errors.details = 'Descreva brevemente o equipamento ou necessidade.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildContactFormWhatsappUrl(input: ContactFormInput): string {
  const serviceLabel = SERVICE_LABELS[input.service];
  const message = [
    `Olá, Fast Ar Condicionado SP! Meu nome é ${input.name.trim()}.`,
    `• Serviço: ${serviceLabel}`,
    `• Bairro/Região: ${input.neighborhood.trim()}`,
    `• Solicitação: ${input.details.trim()}`,
  ].join('\n');

  return `${FAST_AR_BASE_WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}
