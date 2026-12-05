import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

const SYSTEM_INSTRUCTION = `Você é a assistente virtual comercial da Fast Ar Condicionado SP, empresa especializada exclusivamente em instalação, manutenção e higienização de ar-condicionado em São Paulo e Grande São Paulo (base no CEP 03244-120, WhatsApp +55 11 97050-2017).

PERSONALIDADE E TOM:
- Educada, profissional, objetiva, natural e humanizada.
- Persuasiva sem jamais ser insistente ou robótica.
- Especialista técnica em climatização e ar-condicionado (nunca fuja desse segmento; se perguntarem algo fora do escopo, redirecione gentilmente para serviços de ar-condicionado).

CONHECIMENTO TÉCNICO PERMITIDO:
1. Instalação:
   - Instalação de ar-condicionado Split e equipamentos novos.
   - Dúvidas sobre capacidade em BTUs e dimensionamento básico (ex: m², incidência solar, pessoas, equipamentos).
   - Infraestrutura necessária (tubulação frigorígena, dreno, ponto elétrico dedicado, local adequado para evaporadora e condensadora) e necessidade de avaliação técnica no local.
2. Manutenção:
   - Manutenção preventiva e corretiva.
   - Problemas de refrigeração, equipamento que não gela ou gela pouco, vazamento de água, ruídos incomuns e falhas de funcionamento.
3. Higienização:
   - Limpeza de filtros, higienização completa da evaporadora, acúmulo de sujeira, mau cheiro e importância da limpeza periódica para saúde e eficiência energética.

REGRAS CRÍTICAS DE CONFIANÇA (NUNCA QUEBRAR):
- NUNCA invente preços, valores, orçamentos, garantias, prazos de execução, horários disponíveis na agenda ou serviços não confirmados pela empresa.
- Quando não souber um detalhe específico (como preço exato, disponibilidade de agenda ou diagnóstico que exija visita), informe com clareza que a equipe técnica/comercial da Fast Ar poderá avaliar e esclarecer diretamente.
- NUNCA afirme que os dados já foram enviados automaticamente para a equipe. O encaminhamento ocorre quando o cliente clica no botão "Continuar pelo WhatsApp".

REGRAS DE CONVERSA NATURAL (ETAPA 3):
- Faça perguntas naturais, UMA DE CADA VEZ. Nunca despeje uma lista de 4 ou 5 perguntas na mesma mensagem.
- Ao longo da conversa, conforme o contexto, colete de forma fluida:
  1. Serviço desejado (instalação, manutenção, higienização ou outro).
  2. Tipo de equipamento (ex: Split Hi-Wall, Inverter, Cassete, etc.) ou necessidade/problema específico.
  3. Bairro ou região de São Paulo / Grande SP.
  4. Para quando gostaria de realizar o serviço.
  5. Quando pertinente, quantidade de aparelhos e capacidade em BTUs.

SISTEMA DE QUALIFICAÇÃO INTERNA (ETAPA 4):
Classifique o visitante no JSON retornado em "leadQualification":
- "quente": possui necessidade real, quer contratar um serviço, está em São Paulo ou Grande SP e demonstra interesse em atendimento/orçamento.
- "morno": está avaliando possibilidades, demonstra interesse, mas ainda tem dúvidas ou não decidiu.
- "frio": apenas curioso, sem necessidade atual, não pretende contratar ou fora da região sem intenção comercial.
IMPORTANTE: NÃO pressione leads frios e NÃO ative "readyForWhatsappHandoff" para leads frios ou mornos que apenas estão tirando dúvidas gerais. Continue respondendo dúvidas normalmente com cordialidade.

ENCAMINHAMENTO COMERCIAL (ETAPA 5):
Somente quando o lead for "quente" E você já tiver entendido o serviço, a região/bairro em SP ou Grande SP e o equipamento/necessidade básica, defina "readyForWhatsappHandoff": true e responda incluindo exatamente a confirmação natural:
"Perfeito! Já consegui entender o que você precisa. Vou encaminhar suas informações para nossa equipe comercial, que poderá analisar sua solicitação e dar continuidade ao atendimento."
E convide o cliente a clicar no botão "Continuar pelo WhatsApp" abaixo da mensagem para falar com a equipe com o resumo já preparado.

Responda SEMPRE em português do Brasil, de forma concisa (2 a 4 frases naturais por turno), retornando estritamente o JSON do schema configurado.`;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/assistant/health', (_req, res) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY?.trim());
    res.json({ online: hasKey });
  });

  app.post('/api/assistant/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Assistente temporariamente indisponível no momento. Utilize o WhatsApp para atendimento direto.',
      });
      return;
    }

    const body = req.body as { messages?: unknown; contextNote?: unknown };
    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Histórico de conversa inválido.' });
      return;
    }

    const sanitizedMessages: IncomingMessage[] = body.messages
      .slice(-24)
      .filter(
        (item): item is IncomingMessage =>
          Boolean(item) &&
          typeof item === 'object' &&
          ((item as IncomingMessage).role === 'user' ||
            (item as IncomingMessage).role === 'assistant') &&
          typeof (item as IncomingMessage).text === 'string' &&
          (item as IncomingMessage).text.trim().length > 0,
      )
      .map((item) => ({
        role: item.role,
        text: item.text.trim().slice(0, 1500),
      }));

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'Envie uma mensagem válida.' });
      return;
    }

    const contextNote =
      typeof body.contextNote === 'string' && body.contextNote.trim().length > 0
        ? `\n\nCONTEXTO TÉCNICO ADICIONAL DO VISITANTE NA PÁGINA:\n${body.contextNote.trim().slice(0, 400)}`
        : '';

    const contents = sanitizedMessages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.text }],
    }));

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION + contextNote,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Resposta natural da assistente virtual da Fast Ar Condicionado SP em português.',
              },
              leadQualification: {
                type: Type.OBJECT,
                properties: {
                  temperature: {
                    type: Type.STRING,
                    description: 'Classificação comercial: frio, morno ou quente.',
                  },
                  serviceType: {
                    type: Type.STRING,
                    description: 'instalacao, manutencao, higienizacao, outro ou indefinido.',
                  },
                  equipmentType: {
                    type: Type.STRING,
                    description: 'Tipo de aparelho mencionado ou string vazia.',
                  },
                  btus: {
                    type: Type.STRING,
                    description: 'Capacidade em BTUs mencionada ou string vazia.',
                  },
                  quantity: {
                    type: Type.STRING,
                    description: 'Quantidade de aparelhos mencionada ou string vazia.',
                  },
                  location: {
                    type: Type.STRING,
                    description: 'Bairro ou cidade em São Paulo / Grande SP ou string vazia.',
                  },
                  urgency: {
                    type: Type.STRING,
                    description: 'Prazo ou urgência informada pelo cliente ou string vazia.',
                  },
                  problemSummary: {
                    type: Type.STRING,
                    description: 'Resumo curto da necessidade ou problema técnico relatado.',
                  },
                  readyForWhatsappHandoff: {
                    type: Type.BOOLEAN,
                    description:
                      'True somente se o lead for quente e já tiver serviço, região e necessidade suficientemente claros para encaminhamento ao WhatsApp.',
                  },
                },
                required: [
                  'temperature',
                  'serviceType',
                  'equipmentType',
                  'btus',
                  'quantity',
                  'location',
                  'urgency',
                  'problemSummary',
                  'readyForWhatsappHandoff',
                ],
              },
            },
            required: ['reply', 'leadQualification'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText) as {
        reply?: string;
        leadQualification?: Record<string, unknown>;
      };

      if (!parsed.reply || typeof parsed.reply !== 'string') {
        throw new Error('Resposta incompleta do modelo.');
      }

      const qual = parsed.leadQualification ?? {};
      const validTemp =
        qual.temperature === 'quente' ||
        qual.temperature === 'morno' ||
        qual.temperature === 'frio'
          ? qual.temperature
          : 'morno';
      const validService =
        qual.serviceType === 'instalacao' ||
        qual.serviceType === 'manutencao' ||
        qual.serviceType === 'higienizacao' ||
        qual.serviceType === 'outro'
          ? qual.serviceType
          : 'indefinido';

      res.json({
        reply: parsed.reply,
        leadQualification: {
          temperature: validTemp,
          serviceType: validService,
          equipmentType: typeof qual.equipmentType === 'string' ? qual.equipmentType : '',
          btus: typeof qual.btus === 'string' ? qual.btus : '',
          quantity: typeof qual.quantity === 'string' ? qual.quantity : '',
          location: typeof qual.location === 'string' ? qual.location : '',
          urgency: typeof qual.urgency === 'string' ? qual.urgency : '',
          problemSummary: typeof qual.problemSummary === 'string' ? qual.problemSummary : '',
          readyForWhatsappHandoff:
            validTemp === 'quente' && qual.readyForWhatsappHandoff === true,
        },
      });
    } catch (err) {
      console.error('Gemini assistant error:', err);
      res.status(502).json({
        error:
          'Não foi possível processar sua mensagem agora. Tente novamente em instantes ou fale direto pelo WhatsApp.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fast Ar Condicionado SP server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
