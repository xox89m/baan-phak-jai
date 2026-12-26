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

/* ============================================================================
   YOUTUBE MUSIC SEARCH API (3-Tier Resilient Backend: InnerTube -> HTML -> Fallback)
   ============================================================================ */

const MUSIC_SEARCH_TIMEOUT_MS = 8000;
const VALID_YT_VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface MusicSearchResultItem {
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  thumbnail: string;
}

interface MusicSearchCacheEntry {
  results: MusicSearchResultItem[];
  source: 'innertube' | 'html' | 'fallback';
  expiresAt: number;
}

const musicSearchCache = new Map<string, MusicSearchCacheEntry>();
const MUSIC_CACHE_TTL_MS = 5 * 60 * 1000;
const MUSIC_CACHE_MAX_SIZE = 80;

const CURATED_EMBEDDABLE_FALLBACKS: Array<MusicSearchResultItem & { tags: string[] }> = [
  {
    videoId: 'jfKfPfyJRdk',
    title: 'lofi hip hop radio - beats to relax/study to',
    channel: 'Lofi Girl',
    duration: 'สด',
    thumbnail: 'https://i.ytimg.com/vi/jfKfPfyJRdk/mqdefault.jpg',
    tags: ['lofi', 'lo-fi', 'อ่านหนังสือ', 'chill', 'relax', 'study', 'ชิล', 'ไทย'],
  },
  {
    videoId: '28KRPhVzCus',
    title: 'lofi hip hop radio - beats to sleep/chill to',
    channel: 'Lofi Girl',
    duration: 'สด',
    thumbnail: 'https://i.ytimg.com/vi/28KRPhVzCus/mqdefault.jpg',
    tags: ['sleep', 'นอน', 'ก่อนนอน', 'lofi', 'lo-fi', 'chill', 'กลางคืน', 'ยามดึก'],
  },
  {
    videoId: 'lCOF9LN_Zxs',
    title: 'Peaceful Piano & Soft Rain — ดนตรีเปียโนคลอเสียงฝนผ่อนคลาย',
    channel: 'Soothing Relaxation',
    duration: '3:01:20',
    thumbnail: 'https://i.ytimg.com/vi/lCOF9LN_Zxs/mqdefault.jpg',
    tags: ['piano', 'เปียโน', 'rain', 'ฝน', 'เสียงฝน', 'ผ่อนคลาย', 'ก่อนนอน'],
  },
  {
    videoId: '77ZozI0rw7w',
    title: 'Relaxing Studio Piano Music — เปียโนบรรเลงอบอุ่นสบายใจ',
    channel: 'Soothing Relaxation',
    duration: '3:05:12',
    thumbnail: 'https://i.ytimg.com/vi/77ZozI0rw7w/mqdefault.jpg',
    tags: ['ghibli', 'studio', 'piano', 'เปียโน', 'ผ่อนคลาย', 'อบอุ่น'],
  },
  {
    videoId: '4xDzrJKXOOY',
    title: 'synthwave radio - beats to chill/game to',
    channel: 'Lofi Girl',
    duration: 'สด',
    thumbnail: 'https://i.ytimg.com/vi/4xDzrJKXOOY/mqdefault.jpg',
    tags: ['chill', 'night', 'ยามดึก', 'lofi', 'lo-fi', 'ฟังสบาย'],
  },
  {
    videoId: 'DWcJFNfaw9c',
    title: 'Quiet Rain & Soft Ambience — เสียงฝนเบาๆ สำหรับพักใจก่อนนอน',
    channel: 'Ambient Relaxation',
    duration: '2:00:00',
    thumbnail: 'https://i.ytimg.com/vi/DWcJFNfaw9c/mqdefault.jpg',
    tags: ['rain', 'ฝน', 'เสียงฝน', 'ก่อนนอน', 'sleep', 'ธรรมชาติ'],
  },
  {
    videoId: 'rUxyKA_-grg',
    title: 'Warm Acoustic Guitar & Coffee — กีตาร์โปร่งฟังสบายยามดึก',
    channel: 'Cozy Acoustic',
    duration: '1:42:15',
    thumbnail: 'https://i.ytimg.com/vi/rUxyKA_-grg/mqdefault.jpg',
    tags: ['acoustic', 'กีตาร์', 'ยามดึก', 'ฟังสบาย', 'เพลงไทย', 'สบาย'],
  },
  {
    videoId: '5yx6BWlEVcY',
    title: 'Chillhop Radio - jazzy & lofi hip hop beats',
    channel: 'Chillhop Music',
    duration: 'สด',
    thumbnail: 'https://i.ytimg.com/vi/5yx6BWlEVcY/mqdefault.jpg',
    tags: ['lofi', 'lo-fi', 'jazz', 'อ่านหนังสือ', 'chill', 'ฟังสบาย'],
  },
  {
    videoId: '1ZYbU82GVz4',
    title: 'Flying — Relaxing Sleep Music & Soft Strings',
    channel: 'Soothing Relaxation',
    duration: '3:08:50',
    thumbnail: 'https://i.ytimg.com/vi/1ZYbU82GVz4/mqdefault.jpg',
    tags: ['sleep', 'ผ่อนคลาย', 'ก่อนนอน', 'piano', 'เปียโน', 'พักใจ'],
  },
  {
    videoId: '36YnV9STBqc',
    title: 'The Good Life Radio — Soft Chill & Warm Acoustic Mix',
    channel: 'The Good Life Radio',
    duration: 'สด',
    thumbnail: 'https://i.ytimg.com/vi/36YnV9STBqc/mqdefault.jpg',
    tags: ['acoustic', 'chill', 'ฟังสบาย', 'เพลงไทย', 'relax', 'lofi'],
  },
];

function getFallbackTracks(query: string): MusicSearchResultItem[] {
  const normalized = query.toLowerCase();
  const tokens = normalized.split(/\s+/).filter(Boolean);

  const scored = CURATED_EMBEDDABLE_FALLBACKS.map((item, idx) => {
    let score = 0;
    const haystack = `${item.title} ${item.channel} ${item.tags.join(' ')}`.toLowerCase();
    for (const token of tokens) {
      if (haystack.includes(token)) {
        score += 2;
      }
    }
    return { item, score, idx };
  });

  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
  return scored.slice(0, 10).map(({ item }) => ({
    videoId: item.videoId,
    title: stripUnicodeEmoji(item.title),
    channel: stripUnicodeEmoji(item.channel),
    duration: item.duration,
    thumbnail: item.thumbnail,
  }));
}

function readYtText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const obj = node as Record<string, unknown>;
  if (typeof obj.simpleText === 'string') {
    return obj.simpleText;
  }
  if (Array.isArray(obj.runs)) {
    return obj.runs
      .map((run) => (run && typeof run === 'object' && typeof (run as Record<string, unknown>).text === 'string'
        ? (run as Record<string, unknown>).text
        : ''))
      .join('');
  }
  if (typeof obj.content === 'string') {
    return obj.content;
  }
  return '';
}

function extractVideosFromYoutubeData(root: unknown, limit = 10): MusicSearchResultItem[] {
  const results: MusicSearchResultItem[] = [];
  const seenIds = new Set<string>();

  const pushVideo = (videoId: unknown, rawTitle: string, rawChannel: string, rawDuration: string) => {
    if (results.length >= limit) return;
    if (typeof videoId !== 'string' || !VALID_YT_VIDEO_ID.test(videoId)) return;
    if (seenIds.has(videoId)) return;

    const title = stripUnicodeEmoji(rawTitle).slice(0, 160);
    if (!title) return;

    seenIds.add(videoId);
    const channel = stripUnicodeEmoji(rawChannel).slice(0, 80) || 'YouTube';
    const duration = stripUnicodeEmoji(rawDuration).slice(0, 20) || 'เพลง';

    results.push({
      videoId,
      title,
      channel,
      duration,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
    });
  };

  // Iterative stack traversal with depth/node cap so malformed payloads never hang
  const stack: unknown[] = [root];
  let visited = 0;
  const MAX_VISITED = 15000;

  while (stack.length > 0 && results.length < limit && visited < MAX_VISITED) {
    visited += 1;
    const current = stack.pop();
    if (!current || typeof current !== 'object') continue;

    if (Array.isArray(current)) {
      for (let i = current.length - 1; i >= 0; i -= 1) {
        stack.push(current[i]);
      }
      continue;
    }

    const obj = current as Record<string, unknown>;

    if (obj.videoRenderer && typeof obj.videoRenderer === 'object') {
      const vr = obj.videoRenderer as Record<string, unknown>;
      const title = readYtText(vr.title);
      const channel =
        readYtText(vr.ownerText) ||
        readYtText(vr.longBylineText) ||
        readYtText(vr.shortBylineText);
      const duration =
        readYtText(vr.lengthText) ||
        (Array.isArray(vr.badges) &&
        vr.badges.some((b) =>
          JSON.stringify(b).toLowerCase().includes('live')
        )
          ? 'สด'
          : '');
      pushVideo(vr.videoId, title, channel, duration);
      continue;
    }

    // Newer YouTube lockupViewModel format support
    if (obj.lockupViewModel && typeof obj.lockupViewModel === 'object') {
      const lvm = obj.lockupViewModel as Record<string, unknown>;
      const contentId = lvm.contentId;
      const meta = (lvm.metadata as Record<string, unknown> | undefined)?.lockupMetadataViewModel as
        | Record<string, unknown>
        | undefined;
      const title = readYtText(meta?.title);
      if (typeof contentId === 'string' && title) {
        pushVideo(contentId, title, 'YouTube', '');
      }
      continue;
    }

    const keys = Object.keys(obj);
    for (let i = keys.length - 1; i >= 0; i -= 1) {
      const val = obj[keys[i]];
      if (val && typeof val === 'object') {
        stack.push(val);
      }
    }
  }

  return results;
}

async function searchYoutubeInnerTube(query: string): Promise<MusicSearchResultItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MUSIC_SEARCH_TIMEOUT_MS);

  try {
    const response = await fetch('https://www.youtube.com/youtubei/v1/search?prettyPrint=false', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Accept-Language': 'th-TH,th;q=0.9,en-US;q=0.8,en;q=0.7',
        'User-Agent': YT_USER_AGENT,
        'Origin': 'https://www.youtube.com',
        'Referer': 'https://www.youtube.com/',
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'WEB',
            clientVersion: '2.20250120.01.00',
            hl: 'th',
            gl: 'TH',
          },
        },
        query,
        params: 'EgIQAQ%3D%3D',
      }),
    });

    if (!response.ok) {
      throw new Error(`InnerTube HTTP ${response.status}`);
    }

    const data = (await response.json()) as unknown;
    return extractVideosFromYoutubeData(data, 10);
  } finally {
    clearTimeout(timer);
  }
}

function extractJsonObjectFromHtml(html: string, marker: string): unknown | null {
  const markerIndex = html.indexOf(marker);
  if (markerIndex === -1) return null;

  const startIndex = html.indexOf('{', markerIndex + marker.length);
  if (startIndex === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = startIndex; i < html.length; i += 1) {
    const ch = html[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(startIndex, i + 1)) as unknown;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

async function searchYoutubeHtmlBackup(query: string): Promise<MusicSearchResultItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), MUSIC_SEARCH_TIMEOUT_MS);

  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIQAQ%253D%253D`;
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'th-TH,th;q=0.9,en-US;q=0.8,en;q=0.7',
        'User-Agent': YT_USER_AGENT,
        'Cookie': 'CONSENT=YES+cb; SOCS=CAI',
      },
    });

    if (!response.ok) {
      throw new Error(`YouTube HTML HTTP ${response.status}`);
    }

    const html = await response.text();
    const initialData =
      extractJsonObjectFromHtml(html, 'var ytInitialData =') ??
      extractJsonObjectFromHtml(html, 'window["ytInitialData"] =') ??
      extractJsonObjectFromHtml(html, 'ytInitialData =');

    if (!initialData) {
      return [];
    }

    return extractVideosFromYoutubeData(initialData, 10);
  } finally {
    clearTimeout(timer);
  }
}

app.get('/api/music/search', async (req, res) => {
  const rawQuery = typeof req.query.q === 'string' ? req.query.q : '';
  const cleanQuery = stripUnicodeEmoji(rawQuery)
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 120);

  if (!cleanQuery) {
    res.json({
      results: getFallbackTracks(''),
      source: 'fallback',
      query: '',
    });
    return;
  }

  const cacheKey = cleanQuery.toLowerCase();
  const cached = musicSearchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.json({
      results: cached.results,
      source: cached.source,
      query: cleanQuery,
    });
    return;
  }

  let results: MusicSearchResultItem[] = [];
  let source: 'innertube' | 'html' | 'fallback' = 'fallback';

  // Tier 1: YouTube InnerTube Search API
  try {
    const innerTubeResults = await searchYoutubeInnerTube(cleanQuery);
    if (innerTubeResults.length > 0) {
      results = innerTubeResults;
      source = 'innertube';
    }
  } catch (err) {
    console.warn('Music search Tier 1 (InnerTube) failed, trying Tier 2:', err instanceof Error ? err.message : err);
  }

  // Tier 2: YouTube HTML ytInitialData parser
  if (results.length === 0) {
    try {
      const htmlResults = await searchYoutubeHtmlBackup(cleanQuery);
      if (htmlResults.length > 0) {
        results = htmlResults;
        source = 'html';
      }
    } catch (err) {
      console.warn('Music search Tier 2 (HTML) failed, using Tier 3 fallback:', err instanceof Error ? err.message : err);
    }
  }

  // Tier 3: Verified embeddable relaxing tracks fallback
  if (results.length === 0) {
    results = getFallbackTracks(cleanQuery);
    source = 'fallback';
  }

  // Store in small bounded TTL cache
  if (musicSearchCache.size >= MUSIC_CACHE_MAX_SIZE) {
    const oldestKey = musicSearchCache.keys().next().value;
    if (oldestKey !== undefined) {
      musicSearchCache.delete(oldestKey);
    }
  }
  musicSearchCache.set(cacheKey, {
    results,
    source,
    expiresAt: Date.now() + MUSIC_CACHE_TTL_MS,
  });

  res.json({
    results,
    source,
    query: cleanQuery,
  });
});

async function startServer() {
  const publicThemesDir = path.resolve(__dirname, 'public', 'themes');
  if (fs.existsSync(publicThemesDir)) {
    app.use('/themes', express.static(publicThemesDir, { maxAge: '7d' }));
  }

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
