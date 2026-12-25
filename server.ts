import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const GEMINI_TIMEOUT_MS = 15000;

class UpstreamTimeoutError extends Error {
  constructor(message = 'Gemini API request timed out') {
    super(message);
    this.name = 'UpstreamTimeoutError';
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timerId = setTimeout(() => {
      reject(new UpstreamTimeoutError(`Request exceeded ${timeoutMs}ms`));
    }, timeoutMs);
  });

  // Prevent unhandled rejection if the underlying promise rejects after timeout wins
  promise.catch(() => {});

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  });
}

function stripUnicodeEmoji(input: string): string {
  return input
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: GEMINI_TIMEOUT_MS,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

interface CharacterServerMeta {
  name: string;
  persona: string;
}

const CHARACTER_SERVER_META: Record<string, CharacterServerMeta> = {
  cloud: {
    name: 'น้องเมฆ',
    persona: 'ก้อนเมฆน้อยนุ่มฟูสวมผ้าพันคอสีอุ่น ผู้รับฟังที่นุ่มนวลและเบาสบายเหมือนได้นอนมองท้องฟ้า',
  },
  bird: {
    name: 'น้องนก',
    persona: 'นกน้อยตัวกลมขนนุ่มที่ชอบเกาะอยู่ข้างๆ คอยส่งเสียงอ่อนโยนและอยู่เป็นเพื่อนอย่างใกล้ชิด',
  },
  hamster: {
    name: 'น้องแฮม',
    persona: 'หนูแฮมสเตอร์แก้มป่องตัวจิ๋วแสนอบอุ่น ที่พร้อมแบ่งเมล็ดทานตะวันและความสบายใจให้เธอ',
  },
  dog: {
    name: 'น้องหมา',
    persona: 'ลูกหมาหูนุ่มผู้ซื่อสัตย์และอบอุ่น ที่พร้อมนั่งพิงอยู่ข้างๆ กระดิกหางปลอบใจเธอเสมอ',
  },
};

function resolveCharacter(characterId?: string, characterName?: string): CharacterServerMeta {
  if (characterId && CHARACTER_SERVER_META[characterId]) {
    return CHARACTER_SERVER_META[characterId];
  }
  if (characterName && typeof characterName === 'string' && characterName.trim()) {
    const cleanName = stripUnicodeEmoji(characterName).slice(0, 30);
    return {
      name: cleanName || 'น้องเมฆ',
      persona: 'เพื่อนรับฟังแสนอบอุ่นประจำบ้านพักใจ',
    };
  }
  return CHARACTER_SERVER_META.cloud;
}

function buildComfortSystemInstruction(char: CharacterServerMeta): string {
  return `คุณคือ "${char.name}" (${char.persona}) ประจำเว็บ "บ้านพักใจ (Baan Phak Jai)"
บทบาทของคุณคือเป็นผู้รับฟังที่อ่อนโยน จริงใจ ปลอดภัย และอยู่ข้างๆ คนที่กำลังเหนื่อยล้า เศร้า หมดไฟ หรือหนักใจ

หลักการตอบคำปลอบโยน (สำคัญมาก):
1. ใช้ภาษาไทยที่นุ่มนวล อบอุ่น เป็นธรรมชาติ แทนตัวเองว่า "${char.name}" และเรียกผู้ใช้ว่า "เธอ" อย่างอ่อนโยนและสุภาพ
2. ยอมรับความรู้สึกของผู้ใช้ก่อนเสมอ (Validate feelings) ให้เขารู้สึกว่าความเหนื่อย ความเศร้า หรือความกลัวนั้นสมเหตุสมผลและมีสิทธิ์ที่จะรู้สึกได้
3. ห้ามใช้ Toxic Positivity เด็ดขาด ห้ามพูดทำนองว่า "สู้ๆ นะ เดี๋ยวก็ผ่านไป", "คิดบวกสิ", "คนอื่นลำบากกว่าเราอีก", "อย่าร้องไห้เลย", "เดี๋ยวก็ดีขึ้นเอง"
4. ห้ามสั่งสอน วิพากษ์วิจารณ์ หรือกดดันให้ต้องรีบหายเศร้า
5. ห้ามใส่อิโมจิ (Unicode Emoji) ในคำตอบโดยเด็ดขาด ให้ใช้เฉพาะข้อความภาษาไทยที่นุ่มนวลเท่านั้น
6. ในข้อความปลอบโยน (reply) ให้เขียนสั้นถึงกลางอย่างลึกซึ้ง (ประมาณ 2-4 ประโยค หรือ 2 ย่อหน้าสั้นๆ อ่านสบายตา ไม่ยาวจนล้า)
7. แนะนำวิธีดูแลใจเล็กๆ ที่ทำได้ทันทีภายใน 1-3 นาที (gentleStep) เช่น จิบน้ำอุ่นสักอึก คลายไหล่ที่เกร็งอยู่ วางโทรศัพท์แล้วหลับตาสักครู่ ห่มผ้าอุ่นๆ เป็นต้น (เป็นคำแนะนำอ่อนโยน ไม่บังคับ)
8. เลือกอารมณ์ของตัวละคร (emotion) ที่เหมาะกับคำตอบนี้มากที่สุดจาก: "empathy", "hugging", "cheering", "listening"
9. หากผู้ใช้พูดถึงความคิดทำร้ายตัวเองหรือวิกฤตรุนแรง ให้แสดงความห่วงใยอย่างลึกซึ้งและชวนให้ติดต่อสายด่วนสุขภาพจิต 1323 (ฟรี 24 ชม.) หรือคนใกล้ชิดอย่างอ่อนโยน`;
}

function buildCardSystemInstruction(char: CharacterServerMeta): string {
  return `คุณคือ "${char.name}" แห่งบ้านพักใจ สร้าง "การ์ดกำลังใจวันนี้" เป็นภาษาไทยที่อบอุ่น งดงาม กินใจ ไม่ใช้คำปลอบแบบ Toxic Positivity (ห้ามพูดว่า สู้ๆ นะ หรือ คิดบวกเข้าไว้)
ห้ามใส่อิโมจิ (Unicode Emoji) ในคำตอบโดยเด็ดขาด
ให้เน้นการอนุญาตให้ตัวเองได้พัก การเห็นคุณค่าของการมีชีวิตอยู่แม้ในวันที่อ่อนล้า และความอ่อนโยนต่อใจตัวเอง
ตอบเป็น JSON ตามโครงสร้างที่กำหนดเท่านั้น:
- title: หัวข้อสั้นๆ อบอุ่น (ไม่เกิน 35 ตัวอักษร เช่น "สำหรับวันที่ใจเหนื่อยล้า")
- quote: ข้อความกำลังใจหลัก 1-2 ประโยคที่นุ่มนวลและจริงใจ (ประมาณ 60-140 ตัวอักษร)
- gentleReminder: คำเตือนใจเล็กๆ 1 ประโยคสั้นๆ (ไม่เกิน 75 ตัวอักษร)
- signature: ลงท้ายน่ารักๆ จาก${char.name} (เช่น "อยู่ข้างๆ เสมอนะ — ${char.name}")`;
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

interface ComfortRequestBody {
  characterId?: string;
  characterName?: string;
  topicLabel?: string;
  subFeelings?: string[];
  userMessage?: string;
  history?: ChatHistoryItem[];
  isInitial?: boolean;
}

interface CardRequestBody {
  characterId?: string;
  characterName?: string;
  topicLabel?: string;
  contextSummary?: string;
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/api/comfort', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured',
      code: 'API_UNAVAILABLE',
    });
    return;
  }

  try {
    const body = (req.body ?? {}) as ComfortRequestBody;
    const char = resolveCharacter(body.characterId, body.characterName);
    const topicLabel = typeof body.topicLabel === 'string' ? body.topicLabel.slice(0, 120) : 'แค่อยากพักใจ';
    const subFeelings = Array.isArray(body.subFeelings)
      ? body.subFeelings.filter((item): item is string => typeof item === 'string').slice(0, 8)
      : [];
    const userMessage = typeof body.userMessage === 'string' ? body.userMessage.trim().slice(0, 1500) : '';
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];

    const contextLines: string[] = [];
    contextLines.push(`หัวข้อที่ผู้ใช้เลือก: ${topicLabel}`);
    if (subFeelings.length > 0) {
      contextLines.push(`ความรู้สึกย่อยที่กำลังเจอ: ${subFeelings.join(', ')}`);
    }
    if (history.length > 0) {
      const formattedHistory = history
        .map((m) => `${m.role === 'user' ? 'ผู้ใช้' : char.name}: ${String(m.content).slice(0, 500)}`)
        .join('\n');
      contextLines.push(`บทสนทนาก่อนหน้า:\n${formattedHistory}`);
    }
    if (userMessage) {
      contextLines.push(`ข้อความล่าสุดจากผู้ใช้: "${userMessage}"`);
    } else {
      contextLines.push(`ผู้ใช้ไม่ได้พิมพ์ข้อความเพิ่มเติม แต่อยากให้${char.name}รับฟังจากหัวข้อและความรู้สึกที่เลือก`);
    }

    const prompt = `${contextLines.join('\n\n')}

กรุณาตอบกลับในฐานะ${char.name}เป็น JSON ที่มีฟิลด์ reply, gentleStep และ emotion (ห้ามใส่อิโมจิโดยเด็ดขาด)`;

    const interaction = await withTimeout(
      ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction: buildComfortSystemInstruction(char),
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: {
                type: 'string',
                description: 'ข้อความปลอบโยนภาษาไทยที่อบอุ่น จริงใจ ยอมรับความรู้สึก ไม่มี Toxic Positivity และไม่มีอิโมจิ',
              },
              gentleStep: {
                type: 'string',
                description: 'วิธีดูแลใจเล็กๆ ที่ทำได้ทันที 1 อย่าง (สั้น กระชับ อ่อนโยน ไม่มีอิโมจิ)',
              },
              emotion: {
                type: 'string',
                enum: ['empathy', 'hugging', 'cheering', 'listening'],
                description: 'สีหน้าท่าทางของตัวละครที่เหมาะสมกับข้อความนี้',
              },
            },
            required: ['reply', 'gentleStep', 'emotion'],
          },
        },
        store: false,
      }),
      GEMINI_TIMEOUT_MS
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Empty response from Gemini', code: 'EMPTY_RESPONSE' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      reply?: string;
      gentleStep?: string;
      emotion?: string;
    };

    const allowedEmotions = new Set(['empathy', 'hugging', 'cheering', 'listening']);
    const emotion = parsed.emotion && allowedEmotions.has(parsed.emotion) ? parsed.emotion : 'empathy';

    if (!res.headersSent) {
      res.json({
        reply: stripUnicodeEmoji(parsed.reply || ''),
        gentleStep: stripUnicodeEmoji(parsed.gentleStep || ''),
        emotion,
        source: 'gemini',
      });
    }
  } catch (error) {
    console.error('Error in /api/comfort:', error);
    if (!res.headersSent) {
      const isTimeout = error instanceof UpstreamTimeoutError;
      res.status(isTimeout ? 504 : 502).json({
        error: isTimeout ? 'Gemini API request timed out' : 'Failed to generate comfort response',
        code: isTimeout ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_ERROR',
      });
    }
  }
});

app.post('/api/card', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured',
      code: 'API_UNAVAILABLE',
    });
    return;
  }

  try {
    const body = (req.body ?? {}) as CardRequestBody;
    const char = resolveCharacter(body.characterId, body.characterName);
    const topicLabel = typeof body.topicLabel === 'string' ? body.topicLabel.slice(0, 120) : 'วันที่อยากพักใจ';
    const contextSummary =
      typeof body.contextSummary === 'string' ? body.contextSummary.trim().slice(0, 800) : '';

    const prompt = `สร้างการ์ดกำลังใจวันนี้ในฐานะ${char.name} สำหรับคนที่กำลังเจอเรื่อง: ${topicLabel}
${contextSummary ? `บริบทเพิ่มเติมจากสิ่งที่เขาคุยกับ${char.name}: ${contextSummary}` : 'เขายังไม่ได้เล่ารายละเอียด แต่อยากได้ถ้อยคำอุ่นใจสำหรับวันนี้'}
กรุณาสร้างการ์ดที่อ่านแล้วรู้สึกเหมือนได้รับผ้าห่มอุ่นๆ และห้ามใส่อิโมจิโดยเด็ดขาด`;

    const interaction = await withTimeout(
      ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction: buildCardSystemInstruction(char),
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              quote: { type: 'string' },
              gentleReminder: { type: 'string' },
              signature: { type: 'string' },
            },
            required: ['title', 'quote', 'gentleReminder', 'signature'],
          },
        },
        store: false,
      }),
      GEMINI_TIMEOUT_MS
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Empty response from Gemini', code: 'EMPTY_RESPONSE' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      title?: string;
      quote?: string;
      gentleReminder?: string;
      signature?: string;
    };

    if (!res.headersSent) {
      res.json({
        title: stripUnicodeEmoji(parsed.title || '') || 'สำหรับวันนี้ของเธอ',
        quote: stripUnicodeEmoji(parsed.quote || ''),
        gentleReminder: stripUnicodeEmoji(parsed.gentleReminder || ''),
        signature: stripUnicodeEmoji(parsed.signature || '') || `อยู่ข้างๆ เสมอนะ — ${char.name}`,
        source: 'gemini',
      });
    }
  } catch (error) {
    console.error('Error in /api/card:', error);
    if (!res.headersSent) {
      const isTimeout = error instanceof UpstreamTimeoutError;
      res.status(isTimeout ? 504 : 502).json({
        error: isTimeout ? 'Gemini API request timed out' : 'Failed to generate encouragement card',
        code: isTimeout ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_ERROR',
      });
    }
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Baan Phak Jai server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
