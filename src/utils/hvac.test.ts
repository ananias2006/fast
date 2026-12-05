import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateRecommendedBtus, formatBtuLabel } from './hvac';
import {
  buildWhatsappHandoffUrl,
  validateContactForm,
  buildContactFormWhatsappUrl,
  FAST_AR_BASE_WHATSAPP_URL,
} from './whatsapp';

test('calculateRecommendedBtus computes standard shaded room sizing accurately', () => {
  const result = calculateRecommendedBtus({
    areaSqm: 15,
    peopleCount: 1,
    electronicsCount: 0,
    sunExposure: 'sombra',
  });
  assert.equal(result.estimatedLoadBtu, 9000);
  assert.equal(result.recommendedNominalBtu, 9000);
  assert.equal(result.needsMultipleUnits, false);
});

test('calculateRecommendedBtus accounts for afternoon sun, extra people, and electronics', () => {
  const result = calculateRecommendedBtus({
    areaSqm: 20,
    peopleCount: 3,
    electronicsCount: 2,
    sunExposure: 'sol_tarde',
  });
  // 20*800 + (3-1)*600 + 2*600 = 16000 + 1200 + 1200 = 18400 -> rounds up to 24000 nominal
  assert.equal(result.estimatedLoadBtu, 18400);
  assert.equal(result.recommendedNominalBtu, 24000);
  assert.equal(result.needsMultipleUnits, false);
});

test('calculateRecommendedBtus flags large spaces needing multiple units', () => {
  const result = calculateRecommendedBtus({
    areaSqm: 90,
    peopleCount: 10,
    electronicsCount: 5,
    sunExposure: 'sol_tarde',
  });
  assert.equal(result.needsMultipleUnits, true);
  assert.equal(result.recommendedNominalBtu, 60000);
});

test('formatBtuLabel formats Brazilian Portuguese thousands separator', () => {
  assert.equal(formatBtuLabel(12000), '12.000 BTUs');
});

test('buildWhatsappHandoffUrl returns base URL when no lead info is present', () => {
  assert.equal(buildWhatsappHandoffUrl(null), FAST_AR_BASE_WHATSAPP_URL);
});

test('buildWhatsappHandoffUrl encodes structured lead summary into WhatsApp text param', () => {
  const url = buildWhatsappHandoffUrl({
    temperature: 'quente',
    serviceType: 'instalacao',
    equipmentType: 'Split Inverter',
    btus: '12.000 BTUs',
    quantity: '1 aparelho',
    location: 'Mooca, São Paulo',
    urgency: 'Próxima semana',
    problemSummary: 'Instalação em quarto residencial',
    readyForWhatsappHandoff: true,
  });
  assert.ok(url.startsWith(`${FAST_AR_BASE_WHATSAPP_URL}?text=`));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Instalação de ar-condicionado'));
  assert.ok(decoded.includes('Mooca, São Paulo'));
  assert.ok(decoded.includes('12.000 BTUs'));
});

test('validateContactForm catches invalid inputs and passes valid submission', () => {
  const invalid = validateContactForm({
    name: 'A',
    neighborhood: '',
    service: 'manutencao',
    details: 'curto',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.neighborhood);
  assert.ok(invalid.errors.details);

  const valid = validateContactForm({
    name: 'Mariana Silva',
    neighborhood: 'Vila Mariana, São Paulo',
    service: 'higienizacao',
    details: 'Limpeza completa de dois splits de 12.000 BTUs',
  });
  assert.equal(valid.valid, true);
  const waUrl = buildContactFormWhatsappUrl({
    name: 'Mariana Silva',
    neighborhood: 'Vila Mariana, São Paulo',
    service: 'higienizacao',
    details: 'Limpeza completa de dois splits de 12.000 BTUs',
  });
  assert.ok(decodeURIComponent(waUrl).includes('Mariana Silva'));
});
