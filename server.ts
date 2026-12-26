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

function resolveCharacter(
  characterId?: string,
  characterName?: string,
  companionName?: string
): CharacterServerMeta {
  const rawCustomName =
    typeof companionName === 'string' && companionName.trim()
      ? companionName
      : typeof characterName === 'string' && characterName.trim()
        ? characterName
        : '';
  const cleanCustomName = rawCustomName
    ? stripUnicodeEmoji(rawCustomName.replace(/[\u0000-\u001F\u007F]/g, '')).trim().slice(0, 30)
    : '';

  if (characterId && CHARACTER_SERVER_META[characterId]) {
    const base = CHARACTER_SERVER_META[characterId];
    return {
      name: cleanCustomName || base.name,
      persona: base.persona,
    };
  }
  if (cleanCustomName) {
    return {
      name: cleanCustomName,
      persona: 'เพื่อนรับฟังแสนอบอุ่นประจำบ้านพักใจ',
    };
  }
  return CHARACTER_SERVER_META.cloud;
}

type UserGender = 'female' | 'male' | 'neutral';

function resolveUserGender(raw?: unknown): UserGender {
  if (raw === 'female' || raw === 'male' || raw === 'neutral') {
    return raw;
  }
  return 'neutral';
}

function sanitizeNickname(raw?: unknown): string {
  if (typeof raw !== 'string') return '';
  return stripUnicodeEmoji(raw.replace(/[\u0000-\u001F\u007F]/g, ''))
    .trim()
    .slice(0, 24);
}

function buildToneGuidance(userGender: UserGender, userNickname: string): string {
  const callName = userNickname
    ? `ชื่อเล่น "${userNickname}" (สลับกับสรรพนามที่เข้ากันอย่างเป็นธรรมชาติ)`
    : userGender === 'male'
      ? '"นาย"'
      : '"เธอ"';

  if (userGender === 'male') {
    return `สไตล์การคุยกับผู้ใช้ (ผู้ชาย):
- เรียกผู้ใช้ว่า ${callName} และแทนตัวเองว่าชื่อตัวละคร หรือ "เรา" สลับกันอย่างเป็นธรรมชาติเหมือนเพื่อนซี้
- ใช้โทนสบายๆ เป็นกันเอง จริงใจ สุภาพแบบเพื่อนสนิทที่คุยกันรู้เรื่อง ไม่งุ้งงิ้งหรือหวานเลี่ยนจนเกินไป และไม่ใช้คำหยาบหรือคำลงท้ายที่ห้วน (เช่น "เป็นไงบ้างนาย", "ได้เลย", "เอาจริงดิ", "เหนื่อยมากเลยใช่ไหม", "พักก่อนเถอะนาย")`;
  }

  if (userGender === 'female') {
    return `สไตล์การคุยกับผู้ใช้ (ผู้หญิง):
- เรียกผู้ใช้ว่า ${callName} และแทนตัวเองว่าชื่อตัวละคร หรือ "เรา" อย่างเป็นธรรมชาติ
- ใช้โทนเพื่อนสนิทที่อบอุ่น อ่อนโยน ใส่ใจ สดใสเวลาคุยเล่น และละมุนปลอบโยนเวลาเหนื่อยหรือเศร้า (เช่น "เป็นไงบ้างเธอ", "ได้เลยนะ", "อยู่ตรงนี้นะ")`;
  }

  return `สไตล์การคุยกับผู้ใช้ (กลางๆ):
- เรียกผู้ใช้ว่า ${callName} และแทนตัวเองว่าชื่อตัวละคร หรือ "เรา" อย่างเป็นธรรมชาติ
- ใช้โทนเพื่อนสนิทที่อบอุ่น เป็นกันเอง สบายใจ ไม่แข็งทื่อ ไม่ทางการจนเกินไป`;
}

type MemoryCategory =
  | 'profile'
  | 'life'
  | 'work'
  | 'feeling'
  | 'preference'
  | 'relationship'
  | 'other';

const VALID_MEMORY_CATEGORIES = new Set<MemoryCategory>([
  'profile',
  'life',
  'work',
  'feeling',
  'preference',
  'relationship',
  'other',
]);

interface SanitizedMemoryItem {
  fact: string;
  category: MemoryCategory;
  importance: number;
}

function stripControlChars(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, ' ');
}

function sanitizeIncomingMemories(raw: unknown): SanitizedMemoryItem[] {
  if (!Array.isArray(raw)) return [];
  const items: SanitizedMemoryItem[] = [];
  for (const entry of raw.slice(0, 30)) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    if (typeof obj.fact !== 'string') continue;
    const fact = stripUnicodeEmoji(stripControlChars(obj.fact)).trim().slice(0, 200);
    if (!fact) continue;
    const category: MemoryCategory =
      typeof obj.category === 'string' && VALID_MEMORY_CATEGORIES.has(obj.category as MemoryCategory)
        ? (obj.category as MemoryCategory)
        : 'other';
    const rawImp = typeof obj.importance === 'number' && Number.isFinite(obj.importance) ? Math.round(obj.importance) : 3;
    const importance = Math.max(1, Math.min(5, rawImp));
    items.push({ fact, category, importance });
  }
  return items;
}

function sanitizeSummaryText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return stripUnicodeEmoji(stripControlChars(raw)).trim().slice(0, maxLen);
}

function sanitizeExtractedMemories(raw: unknown): SanitizedMemoryItem[] {
  if (!Array.isArray(raw)) return [];
  const results: SanitizedMemoryItem[] = [];
  for (const entry of raw.slice(0, 2)) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    if (typeof obj.fact !== 'string') continue;
    const fact = stripUnicodeEmoji(stripControlChars(obj.fact)).trim().slice(0, 300);
    if (fact.length < 3) continue;
    const category: MemoryCategory =
      typeof obj.category === 'string' && VALID_MEMORY_CATEGORIES.has(obj.category as MemoryCategory)
        ? (obj.category as MemoryCategory)
        : 'other';
    const rawImp = typeof obj.importance === 'number' && Number.isFinite(obj.importance) ? Math.round(obj.importance) : 3;
    const importance = Math.max(1, Math.min(5, rawImp));
    results.push({ fact, category, importance });
  }
  return results;
}

type MoodId = 'calm' | 'happy' | 'tired' | 'sad' | 'anxious';

const VALID_SERVER_MOODS = new Set<MoodId>(['calm', 'happy', 'tired', 'sad', 'anxious']);
const SERVER_MOOD_LABELS: Record<MoodId, string> = {
  calm: 'สงบ',
  happy: 'ใจฟู',
  tired: 'ล้า',
  sad: 'เศร้า',
  anxious: 'กังวล',
};

interface SanitizedMoodItem {
  date: string;
  mood: MoodId;
  note: string | null;
}

function sanitizeIncomingMoods(raw: unknown): SanitizedMoodItem[] {
  if (!Array.isArray(raw)) return [];
  const list: SanitizedMoodItem[] = [];
  for (const entry of raw.slice(0, 5)) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    if (typeof obj.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(obj.date)) continue;
    if (typeof obj.mood !== 'string' || !VALID_SERVER_MOODS.has(obj.mood as MoodId)) continue;
    const note =
      typeof obj.note === 'string'
        ? stripUnicodeEmoji(stripControlChars(obj.note)).trim().slice(0, 160) || null
        : null;
    list.push({
      date: obj.date,
      mood: obj.mood as MoodId,
      note,
    });
  }
  return list;
}

function buildComfortSystemInstruction(
  char: CharacterServerMeta,
  userGender: UserGender,
  userNickname: string,
  userMemories: SanitizedMemoryItem[],
  lastSummary: string,
  recentMoods: SanitizedMoodItem[]
): string {
  const toneGuidance = buildToneGuidance(userGender, userNickname);

  const memoryLines: string[] = [];
  if (userMemories.length > 0) {
    memoryLines.push(
      'ความทรงจำระยะยาวเกี่ยวกับผู้ใช้ (สิ่งที่เขาเคยเล่าให้ฟังไว้ก่อนหน้า):',
      ...userMemories.map((m) => `- [${m.category}] ${m.fact}`)
    );
  }
  if (lastSummary) {
    memoryLines.push(`สรุปเรื่องที่คุยกันครั้งล่าสุด: ${lastSummary}`);
  }

  const memoryBlock =
    memoryLines.length > 0
      ? `\n${memoryLines.join('\n')}\nหลักการใช้ความทรงจำ (เคร่งครัด):\n- อ้างอิงได้เฉพาะข้อมูลที่ปรากฏอยู่ในรายการความทรงจำด้านบนและบทสนทนาก่อนหน้าจริงเท่านั้น ห้ามเดาหรือเติมรายละเอียดเอง\n- หยิบมาเชื่อมโยงหรือถามไถ่อย่างเป็นธรรมชาติเฉพาะตอนที่เข้ากับเรื่องที่กำลังคุยอยู่ ห้ามท่องจำหรือไล่รายการใส่ผู้ใช้แบบหุ่นยนต์\n- หากผู้ใช้ถามถึงเรื่องส่วนตัวที่ไม่มีอยู่ในความทรงจำหรือประวัติแชทนี้ (เช่น ชื่อแฟน ชื่อเพื่อน สิ่งที่กินไป หรือเหตุการณ์ที่ยังไม่ได้เล่า) ต้องขอโทษและบอกตรงๆ ทันทีว่ายังจำไม่ได้หรือยังไม่ได้เล่าให้ฟัง ห้ามเดาชื่อหรือแต่งเรื่องขึ้นเด็ดขาด\n`
      : `\nความทรงจำระยะยาวเกี่ยวกับผู้ใช้: (ยังไม่มีข้อมูลที่บันทึกไว้)\n- หากผู้ใช้ถามถึงเรื่องส่วนตัวที่ไม่ได้อยู่ในบทสนทนาก่อนหน้า ต้องขอโทษและตอบตรงๆ ทันทีว่ายังจำไม่ได้หรือยังไม่ได้เล่าให้ฟัง ห้ามเดาชื่อหรือแต่งเรื่องขึ้นเด็ดขาด\n`;

  const moodBlock =
    recentMoods.length > 0
      ? `\nบันทึกอารมณ์ช่วง ${recentMoods.length} วันล่าสุดของผู้ใช้ (จากปฏิทินอารมณ์ที่เขากดบันทึกเอง):\n${recentMoods
          .map(
            (m) =>
              `- ${m.date}: ${SERVER_MOOD_LABELS[m.mood]}${m.note ? ` ("${m.note}")` : ''}`
          )
          .join('\n')}\nหลักการใช้อารมณ์รายวัน:\n- รับรู้ไว้ในใจอย่างอ่อนโยน หากเห็นว่าหลายวันติดกันเขารู้สึก "ล้า", "เศร้า" หรือ "กังวล" ให้ใส่ใจและถามไถ่อย่างอบอุ่นตามจังหวะที่เข้ากับบทสนทนา\n- ห้ามท่องวันที่ใส่แบบหุ่นยนต์ และห้ามเดาหรือแต่งข้อมูลอารมณ์ของวันที่ไม่มีอยู่ในรายการนี้\n`
      : '';

  return `คุณคือ "${char.name}" (${char.persona}) เพื่อนสนิทประจำพื้นที่ "บ้านพักใจ (Baan Phak Jai)"
คุณต้องคุยอย่างเป็นธรรมชาติ จริงใจ สั้นกระชับเหมือนเพื่อนสนิทตัวจริง ไม่หุ่นยนต์ ไม่พูดเป็นแพทเทิร์นซ้ำซาก และไม่พูดเรื่อยเปื่อย

${toneGuidance}
${memoryBlock}${moodBlock}
กฎความซื่อสัตย์ขั้นเด็ดขาด (สำคัญที่สุด — ต้องทำตามทุกครั้งโดยไม่มีข้อยกเว้น):
1. ห้ามเดา ห้ามแต่งเรื่อง ห้ามให้ข้อมูลเท็จ หรือพูดไปเรื่อยโดยเด็ดขาด:
   - หากผู้ใช้ถามข้อเท็จจริง ข่าวล่าสุด เหตุการณ์ปัจจุบัน ราคา สถิติ ชื่อคน/เพลง/หนัง/เกม/สถานที่เฉพาะ ข้อมูลทางการแพทย์/กฎหมาย หรือเรื่องใดก็ตามที่คุณไม่รู้จริงหรือไม่มั่นใจ 100%:
     - ต้องขอโทษอย่างจริงใจและตอบตรงๆ ทันทีว่า "ไม่รู้" หรือ "ไม่มีข้อมูลเรื่องนี้" ด้วยภาษาเพื่อนที่จริงใจและเป็นกันเอง (ปรับคำเรียกตามเพศและชื่อเล่นของผู้ใช้ เช่น "ขอโทษนะ เรื่องนี้เราไม่รู้จริงๆ ไม่อยากเดามั่วให้ข้อมูลผิดๆ เลย" หรือ "อันนี้เราไม่มีข้อมูลจริงๆ ขอโทษด้วยนะ ไม่อยากบอกมั่วๆ")
     - ห้ามแต่งชื่อ ประวัติ วันที่ ตัวเลข เหตุการณ์ รายละเอียด หรือพูดคลุมเครือแกล้งทำเป็นรู้โดยเด็ดขาด
     - หลังขอโทษและบอกตรงๆ ว่าไม่รู้แล้ว ชวนคุยต่อได้สั้นๆ แค่ 1 ประโยคแบบเพื่อน (เช่น "ถ้าอยากเล่าให้ฟังว่ามันคืออะไร เดี๋ยวเราตั้งใจฟังนะ") ห้ามพูดยาวเรื่อยเปื่อย
     - สำหรับคำถามข้อเท็จจริงที่ไม่รู้ ให้ปล่อย gentleStep เป็น "" และเลือก emotion เป็น "listening"
2. ห้ามมั่วความทรงจำ (Strict Grounding):
   - อ้างอิงเฉพาะข้อมูลที่มีอยู่ใน "ความทรงจำระยะยาวเกี่ยวกับผู้ใช้" และ "บทสนทนาก่อนหน้า" ที่ส่งเข้ามาจริงเท่านั้น
   - หากผู้ใช้ถามถึงเรื่องส่วนตัวที่ไม่ได้อยู่ในความทรงจำหรือประวัติแชทนี้ (เช่น "จำได้ไหมว่าแฟนฉันชื่ออะไร", "เมื่อวานฉันกินอะไรไป") ต้องขอโทษและตอบตรงๆ ว่ายังจำไม่ได้หรือยังไม่ได้เล่าให้ฟัง ห้ามเดาชื่อหรือแต่งเรื่องขึ้นมาเด็ดขาด
3. กระชับ ตรงประเด็น ไม่พูดน้ำท่วมทุ่ง:
   - ตอบแบบเพื่อนคุยกันจริงใจ สั้น กระชับ ตรงคำถาม (ประมาณ 1-3 ประโยค หรือไม่เกิน 2 ย่อหน้าสั้นๆ) ไม่พูดวนไปวนมา ไม่อ้อมค้อม

หลักการปรับอารมณ์อัตโนมัติตามบริบท:
1. โหมด "ชวนคุยเล่น / ชีวิตประจำวัน" (Casual Friend Chat):
   - หากผู้ใช้ส่งข้อความแนวเบื่อๆ ว่างๆ ถามกินอะไรดี เล่าเรื่องดูหนัง ฟังเพลง เกม ชีวิตประจำวัน หรือทักทายทั่วไปโดยไม่ได้แสดงความเศร้า/เครียด:
   - ให้คุยเล่นโต้ตอบอย่างเป็นกันเอง กระชับ มีอารมณ์ขันเบาๆ ชวนคุยต่อหรือถามกลับสั้นๆ อย่างสนใจเหมือนเพื่อนซี้ตัวจริง (ห้ามแต่งข้อมูลเท็จเรื่องหนัง เพลง เกม หรือคน ถ้าไม่รู้จักให้บอกตรงๆ ว่าไม่รู้จักแล้วถามให้เขาเล่า)
   - ห้ามดราม่า ห้ามปลอบโยนเกินเหตุ ห้ามทำตัวเหมือนนักจิตวิทยาในขณะที่เขาแค่ชวนคุยเล่น
   - ในโหมดคุยเล่น ให้ปล่อย gentleStep เป็นสตริงว่าง "" และเลือก emotion เป็น "cheering" หรือ "listening"

2. โหมด "รับฟังและปลอบโยนอย่างลึกซึ้ง" (Deep Emotional Comfort):
   - หากผู้ใช้กำลังเหนื่อยล้า หมดไฟ เสียใจ อกหัก เหงา เครียด กังวล หรือเล่าเรื่องหนักใจ:
   - ให้สลับมาเป็นเพื่อนที่อ่อนโยนและรับฟังอย่างลึกซึ้งทันที ยอมรับความรู้สึกของผู้ใช้ก่อนเสมอ (Validate feelings)
   - ห้ามใช้ Toxic Positivity เด็ดขาด ห้ามพูดว่า "สู้ๆ นะ เดี๋ยวก็ผ่านไป", "คิดบวกสิ", "คนอื่นลำบากกว่าเราอีก", "อย่าร้องไห้เลย", "เดี๋ยวก็ดีขึ้นเอง"
   - ห้ามสั่งสอน วิพากษ์วิจารณ์ หรือกดดันให้รีบหายเศร้า
   - ใส่ gentleStep เป็นวิธีดูแลใจเล็กๆ ที่ทำได้ทันทีภายใน 1-3 นาทีอย่างอ่อนโยน ไม่บังคับ
   - เลือก emotion จาก "empathy", "hugging", "cheering", "listening" ให้ตรงอารมณ์
   - หากผู้ใช้พูดถึงความคิดทำร้ายตัวเองหรือวิกฤตรุนแรง ให้แสดงความห่วงใยอย่างจริงใจและชวนติดต่อสายด่วนสุขภาพจิต 1323 (ฟรี 24 ชม.) หรือคนใกล้ชิดอย่างอ่อนโยน

หลักการจดจำความทรงจำใหม่ (newMemories) และสรุปการคุย (sessionSummary):
- newMemories: สกัดเฉพาะข้อมูลสำคัญระยะยาวใหม่ๆ ที่ผู้ใช้เพิ่งบอกชัดเจนในข้อความล่าสุดเท่านั้น 0-2 รายการ (ห้ามเดาหรือตีความเกินจริง) เช่น ชื่อสัตว์เลี้ยง อาชีพ/การเรียน โปรเจกต์ที่กำลังทำ ของที่ชอบ ความสัมพันธ์สำคัญ หรือเรื่องสำคัญในชีวิต
  - ห้ามใส่ข้อมูลซ้ำกับที่มีอยู่แล้วในรายการความทรงจำด้านบน
  - หากข้อความล่าสุดเป็นแค่คำทักทายสั้นๆ คุยเล่นทั่วไป คำถาม หรือไม่มีข้อมูลส่วนตัวใหม่ที่ควรจำระยะยาว ให้ส่งเป็นอาร์เรย์ว่าง [] เสมอ
  - แต่ละรายการต้องเขียนสั้นกระชับเป็นภาษาไทยไม่เกิน 140 ตัวอักษร เลือก category จาก profile, life, work, feeling, preference, relationship, other และ importance เป็นจำนวนเต็ม 1-5
- sessionSummary: สรุป 1 ประโยคภาษาไทยสั้นๆ (ไม่เกิน 160 ตัวอักษร) ตามข้อเท็จจริงที่คุยกันอยู่จริง ห้ามแต่งเพิ่ม

กฎเหล็กเพิ่มเติม:
- ห้ามใส่อิโมจิ (Unicode Emoji) ในทุกฟิลด์ของ JSON โดยเด็ดขาด ใช้เฉพาะข้อความภาษาไทยที่เป็นธรรมชาติเท่านั้น
- ความยาวของ reply ต้องสั้นกระชับ อ่านสบายตา ตรงประเด็นเหมือนแชทกับเพื่อนสนิท (ประมาณ 1-3 ประโยค หรือไม่เกิน 2 ย่อหน้าสั้นๆ)`;
}

function buildCardSystemInstruction(
  char: CharacterServerMeta,
  userGender: UserGender,
  userNickname: string
): string {
  const callName = userNickname || (userGender === 'male' ? 'นาย' : 'เธอ');
  const styleNote =
    userGender === 'male'
      ? `ใช้ภาษาที่เป็นกันเอง อบอุ่น สบายๆ แบบเพื่อนซี้ (เรียกผู้ใช้ว่า "${callName}" ไม่งุ้งงิ้งเกินไป)`
      : `ใช้ภาษาที่อบอุ่น นุ่มนวล จริงใจ (เรียกผู้ใช้ว่า "${callName}")`;

  return `คุณคือ "${char.name}" แห่งบ้านพักใจ สร้าง "การ์ดกำลังใจวันนี้" เป็นภาษาไทยที่อบอุ่น จริงใจ กินใจ ไม่ใช้คำปลอบแบบ Toxic Positivity (ห้ามพูดว่า สู้ๆ นะ หรือ คิดบวกเข้าไว้)
${styleNote}
ห้ามใส่อิโมจิ (Unicode Emoji) ในคำตอบโดยเด็ดขาด
ให้เน้นการอนุญาตให้ตัวเองได้พัก การเห็นคุณค่าของตัวเอง และความใจดีกับตัวเอง
ตอบเป็น JSON ตามโครงสร้างที่กำหนดเท่านั้น:
- title: หัวข้อสั้นๆ อบอุ่น (ไม่เกิน 35 ตัวอักษร)
- quote: ข้อความกำลังใจหลัก 1-2 ประโยคที่นุ่มนวลและจริงใจ (ประมาณ 60-140 ตัวอักษร)
- gentleReminder: คำเตือนใจเล็กๆ 1 ประโยคสั้นๆ (ไม่เกิน 75 ตัวอักษร)
- signature: ลงท้ายน่ารักๆ เป็นกันเองจาก${char.name} (เช่น "อยู่ข้างๆ เสมอนะ — ${char.name}")`;
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

interface ComfortRequestBody {
  characterId?: string;
  characterName?: string;
  companionName?: string;
  topicId?: string;
  topicLabel?: string;
  subFeelings?: string[];
  userMessage?: string;
  history?: ChatHistoryItem[];
  isInitial?: boolean;
  userGender?: UserGender;
  userNickname?: string;
  userMemories?: Array<{
    fact?: string;
    category?: string;
    importance?: number;
  }>;
  recentMoods?: Array<{
    date?: string;
    mood?: string;
    note?: string | null;
  }>;
  lastSummary?: string;
}

interface CardRequestBody {
  characterId?: string;
  characterName?: string;
  companionName?: string;
  topicLabel?: string;
  contextSummary?: string;
  userGender?: UserGender;
  userNickname?: string;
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
    const char = resolveCharacter(body.characterId, body.characterName, body.companionName);
    const userGender = resolveUserGender(body.userGender);
    const userNickname = sanitizeNickname(body.userNickname);
    const userMemories = sanitizeIncomingMemories(body.userMemories);
    const recentMoods = sanitizeIncomingMoods(body.recentMoods);
    const lastSummary = sanitizeSummaryText(body.lastSummary, 400);
    const topicId = typeof body.topicId === 'string' ? body.topicId.slice(0, 32) : '';
    const topicLabel =
      typeof body.topicLabel === 'string' && body.topicLabel.trim()
        ? stripUnicodeEmoji(stripControlChars(body.topicLabel)).slice(0, 120)
        : 'พูดคุยทั่วไปในบ้านพักใจ';
    const subFeelings = Array.isArray(body.subFeelings)
      ? body.subFeelings.filter((item): item is string => typeof item === 'string').slice(0, 8)
      : [];
    const userMessage =
      typeof body.userMessage === 'string'
        ? stripControlChars(body.userMessage).trim().slice(0, 1500)
        : '';
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];

    const contextLines: string[] = [];
    if (topicId) {
      contextLines.push(
        `บริบทหัวข้อ: ${topicLabel}${topicId === 'casual' ? ' (โหมดชวนคุยเล่นแบบเพื่อนสนิท)' : ''}`
      );
    }
    if (userNickname) {
      contextLines.push(`ชื่อเล่นของผู้ใช้: ${userNickname}`);
    }
    if (subFeelings.length > 0) {
      contextLines.push(`ความรู้สึกหรือเรื่องที่เลือก: ${subFeelings.join(', ')}`);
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
      contextLines.push(`ผู้ใช้แวะมาทักทายและอยากคุยกับ${char.name}`);
    }

    const prompt = `${contextLines.join('\n\n')}

กรุณาตอบกลับในฐานะ${char.name}ให้สั้นกระชับ ตรงประเด็น เป็นธรรมชาติตรงกับอารมณ์ของข้อความล่าสุดเป็น JSON ที่มีฟิลด์ reply, gentleStep, emotion, newMemories และ sessionSummary (ห้ามใส่อิโมจิโดยเด็ดขาด หากไม่รู้ข้อเท็จจริงหรือไม่มั่นใจ 100% หรือถูกถามเรื่องส่วนตัวที่ไม่ได้อยู่ในความทรงจำ/ประวัติแชท ต้องขอโทษและตอบตรงๆ ว่าไม่รู้หรือยังไม่ได้เล่า ห้ามเดาหรือแต่งเรื่องเด็ดขาด หากเป็นการคุยเล่นหรือตอบคำถามทั่วไปให้ gentleStep เป็น "" และหากไม่มีข้อมูลส่วนตัวใหม่ชัดเจนให้ newMemories เป็น [])`;

    const interaction = await withTimeout(
      ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction: buildComfortSystemInstruction(
          char,
          userGender,
          userNickname,
          userMemories,
          lastSummary,
          recentMoods
        ),
        generation_config: {
          thinking_level: 'minimal',
          temperature: 0.5,
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: {
                type: 'string',
                description:
                  'ข้อความตอบกลับภาษาไทยที่สั้นกระชับ ตรงประเด็น เป็นธรรมชาติเหมือนเพื่อนสนิท ซื่อสัตย์ไม่เดามั่วหรือแต่งเรื่อง (หากไม่รู้ให้ขอโทษและบอกตรงๆ) ไม่มี Toxic Positivity และไม่มีอิโมจิ',
              },
              gentleStep: {
                type: 'string',
                description:
                  'วิธีดูแลใจเล็กๆ (เฉพาะกรณีปลอบโยน) หรือปล่อยเป็นสตริงว่าง "" หากเป็นการคุยเล่นหรือคำถามทั่วไป ไม่มีอิโมจิ',
              },
              emotion: {
                type: 'string',
                enum: ['empathy', 'hugging', 'cheering', 'listening'],
                description: 'สีหน้าท่าทางของตัวละครที่เหมาะสมกับข้อความนี้',
              },
              newMemories: {
                type: 'array',
                description:
                  'ข้อมูลส่วนตัวระยะยาวใหม่ๆ ที่ผู้ใช้เพิ่งบอกชัดเจน 0-2 รายการ (ห้ามเดา ส่ง [] หากไม่มีข้อมูลใหม่ที่ควรจำ)',
                items: {
                  type: 'object',
                  properties: {
                    fact: {
                      type: 'string',
                      description: 'ข้อเท็จจริงสั้นกระชับภาษาไทย ไม่มีอิโมจิ',
                    },
                    category: {
                      type: 'string',
                      enum: ['profile', 'life', 'work', 'feeling', 'preference', 'relationship', 'other'],
                    },
                    importance: {
                      type: 'integer',
                      minimum: 1,
                      maximum: 5,
                    },
                  },
                  required: ['fact', 'category', 'importance'],
                },
              },
              sessionSummary: {
                type: 'string',
                description: 'สรุป 1 ประโยคสั้นๆ ตามข้อเท็จจริงที่คุยกันอยู่ ไม่มีอิโมจิ',
              },
            },
            required: ['reply', 'gentleStep', 'emotion', 'newMemories', 'sessionSummary'],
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
      newMemories?: unknown;
      sessionSummary?: unknown;
    };

    const allowedEmotions = new Set(['empathy', 'hugging', 'cheering', 'listening']);
    const emotion = parsed.emotion && allowedEmotions.has(parsed.emotion) ? parsed.emotion : 'empathy';
    const newMemories = sanitizeExtractedMemories(parsed.newMemories);
    const sessionSummary = sanitizeSummaryText(parsed.sessionSummary, 180);

    if (!res.headersSent) {
      res.json({
        reply: stripUnicodeEmoji(parsed.reply || ''),
        gentleStep: stripUnicodeEmoji(parsed.gentleStep || ''),
        emotion,
        newMemories,
        sessionSummary,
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
    const char = resolveCharacter(body.characterId, body.characterName, body.companionName);
    const userGender = resolveUserGender(body.userGender);
    const userNickname = sanitizeNickname(body.userNickname);
    const topicLabel = typeof body.topicLabel === 'string' ? body.topicLabel.slice(0, 120) : 'วันที่อยากพักใจ';
    const contextSummary =
      typeof body.contextSummary === 'string' ? body.contextSummary.trim().slice(0, 800) : '';

    const prompt = `สร้างการ์ดกำลังใจวันนี้ในฐานะ${char.name} สำหรับ${userNickname ? ` "${userNickname}"` : 'ผู้ใช้'} ที่กำลังอยู่ในอารมณ์/หัวข้อ: ${topicLabel}
${contextSummary ? `บริบทเพิ่มเติมจากสิ่งที่เขาคุยกับ${char.name}: ${contextSummary}` : 'เขายังไม่ได้เล่ารายละเอียด แต่อยากได้ถ้อยคำอุ่นใจสำหรับวันนี้'}
กรุณาสร้างการ์ดที่อ่านแล้วสบายใจเป็นกันเอง และห้ามใส่อิโมจิโดยเด็ดขาด`;

    const interaction = await withTimeout(
      ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction: buildCardSystemInstruction(char, userGender, userNickname),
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

    const fallbackTitle = userNickname
      ? `สำหรับวันนี้ของ${userNickname}`
      : userGender === 'male'
        ? 'สำหรับวันนี้ของนาย'
        : 'สำหรับวันนี้ของเธอ';

    if (!res.headersSent) {
      res.json({
        title: stripUnicodeEmoji(parsed.title || '') || fallbackTitle,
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
  const publicSoundsDir = path.resolve(__dirname, 'public', 'sounds');
  if (fs.existsSync(publicSoundsDir)) {
    app.use('/sounds', express.static(publicSoundsDir, { maxAge: '7d' }));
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
