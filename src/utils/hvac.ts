export type SunExposure = 'sombra' | 'sol_manha' | 'sol_tarde';

export interface BtuCalculationInput {
  areaSqm: number;
  peopleCount: number;
  electronicsCount: number;
  sunExposure: SunExposure;
}

export interface BtuCalculationResult {
  estimatedLoadBtu: number;
  recommendedNominalBtu: number;
  needsMultipleUnits: boolean;
  note: string;
}

const COMMERCIAL_SPLIT_CAPACITIES = [
  9000,
  12000,
  18000,
  24000,
  30000,
  36000,
  48000,
  60000,
] as const;

export function calculateRecommendedBtus(
  input: BtuCalculationInput,
): BtuCalculationResult {
  const safeArea = Math.max(4, Math.min(200, Math.round(input.areaSqm)));
  const safePeople = Math.max(1, Math.min(40, Math.round(input.peopleCount)));
  const safeElectronics = Math.max(0, Math.min(30, Math.round(input.electronicsCount)));

  const btuPerSqm = input.sunExposure === 'sol_tarde' ? 800 : 600;
  const additionalPeople = Math.max(0, safePeople - 1);
  const sunMorningFactor = input.sunExposure === 'sol_manha' ? 600 : 0;

  const estimatedLoadBtu =
    safeArea * btuPerSqm +
    additionalPeople * 600 +
    safeElectronics * 600 +
    sunMorningFactor;

  const matchedCapacity =
    COMMERCIAL_SPLIT_CAPACITIES.find((cap) => cap >= estimatedLoadBtu) ?? 60000;

  const needsMultipleUnits = estimatedLoadBtu > 60000;

  const note = needsMultipleUnits
    ? 'Para cargas acima de 60.000 BTUs, recomenda-se avaliação técnica para distribuir mais de uma evaporadora ou sistema multi-split.'
    : 'Estimativa inicial de referência. Pé-direito alto, grandes áreas envidraçadas ou infraestrutura elétrica podem exigir ajuste técnico.';

  return {
    estimatedLoadBtu,
    recommendedNominalBtu: matchedCapacity,
    needsMultipleUnits,
    note,
  };
}

export function formatBtuLabel(btus: number): string {
  return `${btus.toLocaleString('pt-BR')} BTUs`;
}
