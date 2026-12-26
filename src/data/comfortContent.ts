import type {
  CharacterId,
  CharacterProfile,
  ChatMessage,
  CompanionNames,
  EncouragementCard,
  MemoryCategory,
  MoodId,
  NongMekEmotion,
  TopicId,
  TopicOption,
  UserMemory,
  UserProfile,
  YoutubePreset,
} from '../types';

export const CHARACTER_PROFILES: CharacterProfile[] = [
  {
    id: 'cloud',
    name: 'น้องเมฆ',
    speciesLabel: 'ก้อนเมฆนุ่มฟู',
    shortTagline: 'นุ่มนวล เบาสบาย เหมือนได้นอนมองท้องฟ้า',
    description: 'ก้อนเมฆน้อยสวมผ้าพันคอสีอุ่นกับแก้วโกโก้ พร้อมโอบกอดใจที่หนักอึ้งให้ค่อยๆ เบาลง',
    greetingLine: 'ยินดีต้อนรับสู่บ้านพักใจนะ... วันนี้เธอเจอเรื่องอะไรมาเหรอ?',
    petMessages: [
      'อุ่นจังเลย... พองตัวนุ่มๆ รอฟังเธออยู่นะ',
      'มือเธออ่อนโยนจัง ขอแบ่งความนุ่มให้ใจเธอด้วยนะ',
      'ลูบอีกก็ได้นะ น้องเมฆชอบอยู่ใกล้ๆ เธอ',
      'รู้สึกอุ่นขึ้นนิดนึงแล้วใช่ไหม น้องเมฆอยู่ตรงนี้เสมอนะ',
    ],
    hugMessages: [
      'กอดแน่นๆ นะ... ไม่ต้องเข้มแข็งตลอดเวลาก็ได้ ตรงนี้ปลอดภัยแล้วนะ',
      'ขอกอดเธอไว้สักพักนะ วันนี้เธอทำดีที่สุดเท่าที่ไหวแล้วจริงๆ',
      'มาซบไหล่น้องเมฆก่อนนะ จะอยู่นิ่งๆ กอดไว้จนกว่าใจจะอุ่นขึ้นเลย',
      'โอบกอดความเหนื่อยทั้งหมดของวันนี้ไว้นะ เธอไม่ได้อยู่คนเดียวตรงนี้หรอก',
    ],
    personaPromptHint: 'ก้อนเมฆน้อยนุ่มฟู',
  },
  {
    id: 'bird',
    name: 'น้องนก',
    speciesLabel: 'นกน้อยตัวกลม',
    shortTagline: 'ขนนุ่มตัวกลม ชอบเกาะอยู่ข้างๆ คอยฮัมเพลงปลอบ',
    description: 'นกน้อยขนนุ่มแก้มชมพู พร้อมกระพือปีกเบาๆ และนั่งเกาะเป็นเพื่อนเธอในวันที่ฟ้าหม่น',
    greetingLine: 'จิ๊บๆ... วันนี้เหนื่อยไหม มาพักเกาะข้างๆ น้องนกก่อนนะ',
    petMessages: [
      'จิ๊บๆ... เคลิ้มเลย ขนฟูหมดแล้วนะ',
      'ดีใจจังที่เธอลูบหัว น้องนกกระพือปีกส่งกำลังใจให้นะ',
      'อุ่นจังเลย... ขอนั่งเกาะอยู่ข้างๆ เธอไปนานๆ นะ',
      'จิ๊บ... มือเธออบอุ่นมากเลย พักใจด้วยกันนะ',
    ],
    hugMessages: [
      'น้องนกขอเอาปีกนุ่มๆ โอบเธอไว้นะ ไม่ต้องรีบบินไปไหน พักก่อนได้เลย',
      'มาซุกขนนุ่มๆ ตรงนี้นะ วันนี้เธอพยายามเต็มที่แล้วจริงๆ',
      'กอดอุ่นๆ จากน้องนกนะ ถึงข้างนอกลมแรง แต่ตรงนี้อบอุ่นเสมอนะ',
      'พักปีกก่อนเถอะนะ น้องนกจะคอยเกาะเฝ้าอยู่ข้างๆ ไม่ไปไหนเลย',
    ],
    personaPromptHint: 'นกน้อยตัวกลมขนนุ่ม',
  },
  {
    id: 'hamster',
    name: 'น้องแฮม',
    speciesLabel: 'แฮมสเตอร์แก้มป่อง',
    shortTagline: 'แก้มนุ่มป่องๆ พร้อมแบ่งเมล็ดทานตะวันให้เธอ',
    description: 'หนูแฮมสเตอร์ตัวจิ๋วหูกลมที่คอยเก็บเรื่องดีๆ ไว้ในแก้ม และพร้อมแบ่งความอุ่นใจให้เธอเสมอ',
    greetingLine: 'ยินดีต้อนรับนะ... มานั่งพักข้างๆ น้องแฮมก่อนไหม วันนี้เป็นยังไงบ้าง',
    petMessages: [
      'งื้อ... เคลิ้มจัง หูจิ๋วกระดิกดุ๊กดิ๊กเลย',
      'แก้มนุ่มไหม... น้องแฮมแบ่งเมล็ดทานตะวันให้ด้วยนะ',
      'ชอบจังเลย เวลาเธอลูบหัวน้องแฮมรู้สึกปลอดภัยมากเลย',
      'อุ่นจัง... พักซุกตัวเงียบๆ ด้วยกันตรงนี้นะ',
    ],
    hugMessages: [
      'ถึงมือน้องแฮมจะจิ๋ว แต่ขอกอดใจเธอไว้แน่นๆ เลยนะ',
      'มากอดกันนะ น้องแฮมเตรียมรังอุ่นๆ ไว้ให้เธอได้พักแล้ว',
      'ไม่ต้องรีบเก่งก็ได้นะ แค่วันนี้ผ่านไปได้อย่างปลอดภัยก็เก่งมากแล้ว',
      'ขอกอดแน่นๆ หนึ่งทีนะ ความเหนื่อยของเธอพักวางไว้ตรงนี้ก่อนได้เสมอ',
    ],
    personaPromptHint: 'หนูแฮมสเตอร์แก้มป่องตัวจิ๋ว',
  },
  {
    id: 'dog',
    name: 'น้องหมา',
    speciesLabel: 'ลูกหมาหูนุ่ม',
    shortTagline: 'หูนุ่มหางกระดิก พร้อมนั่งพิงข้างเธออย่างซื่อสัตย์',
    description: 'ลูกหมาแสนอบอุ่นสวมผ้าพันคอ ที่พร้อมเอนหัวมาซบและคอยอยู่เป็นเพื่อนเธอไม่ห่างไปไหน',
    greetingLine: 'โฮ่งเบาๆ... ดีใจที่เธอแวะมาหาน้องหมานะ วันนี้เจอเรื่องอะไรมา เล่าได้เลย',
    petMessages: [
      'หางกระดิกไม่หยุดเลย... ชอบให้เธอลูบหัวที่สุดเลยนะ',
      'อุ่นจังเลย ขอนอนซบตักเธอเบาๆ สักครู่นะ',
      'หูนุ่มใช่ไหมล่ะ ลูบได้เรื่อยๆ เลยนะ น้องหมาอยู่เป็นเพื่อนเอง',
      'ดีใจจังที่ได้อยู่กับเธอ วันนี้ไม่ต้องอยู่คนเดียวนะ',
    ],
    hugMessages: [
      'น้องหมาขอเอาหัวอุ่นๆ ซบไหล่เธอนะ กอดแน่นๆ เลย ไม่ต้องกลัวนะ',
      'จะนั่งพิงอยู่ข้างๆ เธอตรงนี้จนกว่าใจจะเบาลงเลยนะ',
      'กอดอุ่นๆ นะ ไม่ว่าวันนี้ข้างนอกจะใจร้ายแค่ไหน ตรงนี้มีน้องหมารักเธอเสมอ',
      'พักพิงได้เต็มที่เลยนะ น้องหมาจะคอยเฝ้าข้างๆ ให้เธอได้พักอย่างสบายใจ',
    ],
    personaPromptHint: 'ลูกหมาหูนุ่มผู้ซื่อสัตย์',
  },
];

export const DEFAULT_COMPANION_NAMES: CompanionNames = {
  cloud: '',
  bird: '',
  hamster: '',
  dog: '',
};

export function getCharacterProfile(id: CharacterId): CharacterProfile {
  return CHARACTER_PROFILES.find((c) => c.id === id) ?? CHARACTER_PROFILES[0];
}

export function getCompanionDisplayName(
  id: CharacterId,
  customNames?: Partial<CompanionNames>
): string {
  const custom = customNames?.[id]?.trim().slice(0, 30);
  if (custom) return custom;
  return getCharacterProfile(id).name;
}

export function personalizeName(
  text: string,
  characterName: string,
  profile?: UserProfile,
  defaultCharacterName?: string
): string {
  let result = text.replaceAll('{name}', characterName);
  if (defaultCharacterName && defaultCharacterName !== characterName) {
    result = result.replaceAll(defaultCharacterName, characterName);
  }
  if (!profile) return result;

  const trimmedNick = profile.nickname.trim();
  if (profile.gender === 'male') {
    const targetPronoun = trimmedNick || 'นาย';
    result = result.replaceAll('เธอ', targetPronoun);
  } else if (trimmedNick) {
    // Replace the first occurrence of "เธอ" with the user's nickname for a warm personal touch
    result = result.replace('เธอ', trimmedNick);
  }
  return result;
}

export function getUserCallName(profile?: UserProfile): string {
  if (!profile) return 'เธอ';
  const nick = profile.nickname.trim();
  if (nick) return nick;
  return profile.gender === 'male' ? 'นาย' : 'เธอ';
}

export function formatProfileButtonLabel(profile: UserProfile): string {
  const nick = profile.nickname.trim();
  if (nick) return `โปรไฟล์: ${nick}`;
  if (profile.gender === 'male') return 'โปรไฟล์: ชาย';
  if (profile.gender === 'female') return 'โปรไฟล์: หญิง';
  return 'โปรไฟล์: กลางๆ';
}

export const TOPIC_OPTIONS: TopicOption[] = [
  {
    id: 'burnout',
    title: 'หมดไฟ เหนื่อยล้าจากงานหรือการเรียน',
    subtitle: 'รู้สึกเหมือนแบตเตอรี่ใกล้หมด อยากวางทุกอย่างลงสักพัก',
    followUpQuestion:
      'วันนี้งานหรือเรื่องเรียนคงสูบพลังไปเยอะเลยใช่ไหม... ลองบอก{name}ได้นะว่าตอนนี้ความเหนื่อยมันรู้สึกแบบไหนอยู่',
    subFeelings: [
      'เหนื่อยจนไม่อยากทำอะไรแล้ว',
      'พักก็ยังไม่รู้สึกหายเหนื่อย',
      'งานหรือการบ้านล้นมือไปหมด',
      'รู้สึกว่าทำเท่าไหร่ก็ไม่พอสักที',
      'อยากนอนเงียบๆ โดยไม่ต้องคิดเรื่องพรุ่งนี้',
    ],
    placeholder: 'อยากระบายเรื่องงาน เรื่องเรียน หรือความเหนื่อยวันนี้เพิ่มเติมตรงนี้ได้เลยนะ...',
  },
  {
    id: 'heartbreak',
    title: 'เสียใจ ผิดหวัง หรือเรื่องความสัมพันธ์',
    subtitle: 'ใจมันหน่วงๆ เจ็บ หรือรู้สึกไม่เหมือนเดิมกับใครสักคน',
    followUpQuestion:
      'เรื่องความสัมพันธ์มันเจ็บลึกเสมอเลยเนอะ... ค่อยๆ เล่าให้{name}ฟังก็ได้ หรือแค่แตะความรู้สึกที่ตรงกับใจตอนนี้ก่อนก็ได้นะ',
    subFeelings: [
      'ใจหน่วงๆ เหมือนมีอะไรทับอยู่',
      'ผิดหวังกับคนที่เราไว้ใจ',
      'คิดถึงเรื่องเก่าๆ จนมูฟออนยาก',
      'รู้สึกเหมือนตัวเองไม่ดีพอ',
      'อยากร้องไห้ให้หมดเลย',
    ],
    placeholder: 'เล่าเรื่องที่ทำให้เสียใจหรือผิดหวังได้เลยนะ {name}ไม่ตัดสินอะไรทั้งนั้น...',
  },
  {
    id: 'lonely',
    title: 'เหงา รู้สึกโดดเดี่ยว ไม่มีใครเข้าใจ',
    subtitle: 'เหมือนอยู่คนเดียวท่ามกลางผู้คน อยากมีใครสักคนรับฟังจริงๆ',
    followUpQuestion:
      'ความเหงามันเงียบและหนักกว่าที่ใครหลายคนคิดเลยเนอะ... ตอนนี้ข้างในใจเธอรู้สึกยังไงอยู่บ้าง เล่าให้{name}ฟังได้นะ',
    subFeelings: [
      'มีคนรอบตัวแต่ยังรู้สึกโดดเดี่ยว',
      'ไม่รู้จะเล่าเรื่องในใจให้ใครฟัง',
      'กลัวจะเป็นภาระถ้าเอาความเศร้าไปเล่า',
      'อยากมีใครสักคนนั่งอยู่ข้างๆ เงียบๆ',
      'รู้สึกเหมือนไม่มีใครเข้าใจจริงๆ',
    ],
    placeholder: 'ตอนนี้ไม่ต้องเก็บไว้คนเดียวนะ อยากพิมพ์อะไรบอก{name}ได้เลย...',
  },
  {
    id: 'anxious',
    title: 'เครียด กังวลเรื่องอนาคต กดดันตัวเอง',
    subtitle: 'ในหัวมีความคิดวนไปวนมา กลัวพลาด กลัวไปไม่ถึงฝัน',
    followUpQuestion:
      'ความคิดในหัวคงกำลังวิ่งเร็วมากเลยใช่ไหม... ลองวางมันลงทีละนิดกับ{name}นะ ตอนนี้ใจเธอกำลังแบกอะไรอยู่บ้าง',
    subFeelings: [
      'คิดวนไปวนมาจนหยุดไม่ได้',
      'กลัวอนาคตที่ไม่แน่นอน',
      'กดดันตัวเองว่าต้องเก่งกว่านี้',
      'เปรียบเทียบตัวเองกับคนอื่นอยู่ตลอด',
      'กลัวทำให้ตัวเองหรือคนที่รักผิดหวัง',
    ],
    placeholder: 'มีเรื่องอะไรที่กำลังวนอยู่ในหัว เล่าออกมาได้เลยนะ ไม่ต้องเรียบเรียงให้สวยก็ได้...',
  },
  {
    id: 'unexplained',
    title: 'เศร้าแบบไม่มีเหตุผล แค่อยากพักใจ',
    subtitle: 'บอกไม่ถูกว่าเป็นอะไร รู้แค่ว่าวันนี้ใจมันหม่นๆ อ่อนแรง',
    followUpQuestion:
      'ไม่จำเป็นต้องมีเหตุผลใหญ่โตเลยนะ บางวันใจเราก็แค่อยากพักเฉยๆ เหมือนท้องฟ้าที่มีเมฆครึ้ม... ตอนนี้รู้สึกประมาณไหนอยู่เหรอ',
    subFeelings: [
      'ใจหม่นๆ อธิบายเป็นคำพูดไม่ถูก',
      'รู้สึกว่างเปล่า ไม่มีแรงใจ',
      'น้ำตาคลอง่ายกว่าปกติ',
      'แค่อยากอยู่เงียบๆ ในที่ปลอดภัย',
      'เหนื่อยกับการต้องทำตัวปกติ',
    ],
    placeholder: 'ถ้าอยากพิมพ์แค่คำสั้นๆ หรือไม่พิมพ์เลยก็ได้นะ {name}เข้าใจ...',
  },
  {
    id: 'custom',
    title: 'อยากพิมพ์เล่าเอง',
    subtitle: 'มีเรื่องเฉพาะในใจที่อยากระบายหรืออยากคุยตรงๆ',
    followUpQuestion:
      '{name}นั่งลงตรงนี้แล้ว พร้อมฟังทุกคำที่เธออยากเล่าเลยนะ จะพิมพ์ยาวหรือสั้น จะวกวนแค่ไหนก็ได้หมดเลย',
    subFeelings: [
      'แค่อยากมีคนรับฟังเฉยๆ',
      'อยากได้คำปลอบโยนอ่อนโยน',
      'อยากระบายเรื่องที่อัดอั้นมานาน',
    ],
    placeholder: 'พิมพ์เรื่องที่อยู่ในใจเธอตอนนี้ได้เลยนะ {name}ตั้งใจฟังอยู่ตรงนี้...',
  },
  {
    id: 'casual',
    title: 'ชวนคุยเล่นเฉยๆ',
    subtitle: 'ไม่ได้เศร้า แค่อยากหาเพื่อนคุยเรื่อยเปื่อย แก้เบื่อ หรือชวนคิดอะไรเพลินๆ',
    followUpQuestion:
      'มาเลย! วันนี้ว่างๆ หรือมีเรื่องอะไรสนุกๆ อยากเม้าท์ให้{name}ฟังไหม ชวนคุยได้ทุกเรื่องเลยนะ',
    subFeelings: [
      'เบื่อๆ ไม่รู้จะทำอะไรดี',
      'คิดไม่ออกว่ามื้อนี้กินอะไรดี',
      'อยากเล่าเรื่องที่เจอมาวันนี้',
      'แค่อยากมีเพื่อนคุยแก้เหงาเพลินๆ',
      'ชวนคุยเรื่องหนัง เพลง หรือเกม',
    ],
    placeholder: 'พิมพ์ชวนคุยได้เลย เช่น เบื่อจัง กินไรดี หรือวันนี้ไปเจออะไรมา...',
  },
];

interface FallbackComfortResponse {
  reply: string;
  gentleStep: string;
  emotion: NongMekEmotion;
}

const BUILTIN_COMFORT_BY_TOPIC: Record<TopicId, FallbackComfortResponse[]> = {
  burnout: [
    {
      reply:
        'ฟังแล้วรู้เลยว่าเธอแบกอะไรมาหนักมากจริงๆ การที่วันนี้เธอหมดแรงไม่ได้แปลว่าเธออ่อนแอเลยนะ แต่มันแปลว่าเธอพยายามมาเยอะมากจนร่างกายกับใจกำลังส่งสัญญาณขอพักแล้ว\n\nตอนนี้ไม่ต้องรีบเก่ง ไม่ต้องรีบแก้ปัญหาทุกอย่างก็ได้ อนุญาตให้ตัวเองวางภาระลงชั่วคราวก่อนนะ',
      gentleStep:
        'ลองค่อยๆ ปล่อยไหล่ทั้งสองข้างที่อาจเกร็งอยู่ให้ตกลงมา แล้วจิบน้ำอุ่นหรือน้ำเปล่าช้าๆ สักหนึ่งอึกนะ',
      emotion: 'empathy',
    },
    {
      reply:
        'การเหนื่อยจนแม้แต่เวลาพักก็ยังไม่หายเหนื่อย มันเป็นความรู้สึกที่ทรมานมากเลยเนอะ {name}เข้าใจเลยว่าเวลาที่ทุกอย่างประดังเข้ามาพร้อมกัน ใจเรามันล้าไปหมด\n\nแค่เธอผ่านวันแต่ละวันมาได้จนถึงวินาทีนี้ เธอก็เก่งมากเกินพอแล้วจริงๆ นะ',
      gentleStep:
        'ลองหลับตาพักสายตาจากหน้าจอสัก 30 วินาที แล้วปล่อยให้มือวางพักนิ่งๆ บนตักโดยไม่ต้องทำอะไรเลย',
      emotion: 'hugging',
    },
  ],
  heartbreak: [
    {
      reply:
        'ความเสียใจและความผิดหวังมันเจ็บมากจริงๆ {name}ขออยู่ตรงนี้ข้างๆ เธอนะ ไม่ต้องฝืนทำเป็นไม่เป็นไรเลย ถ้ามันหน่วงจนอยากร้องไห้ ก็ร้องออกมาได้เต็มที่เลย\n\nการที่เธอเจ็บมากขนาดนี้ ไม่ใช่เพราะเธออ่อนแอ แต่เพราะเธอให้ใจและตั้งใจกับความรู้สึกนั้นจริงๆ',
      gentleStep:
        'ลองเอามือวางทาบบนหน้าอกเบาๆ สักครู่ รับรู้ถึงความอุ่นจากมือตัวเอง เหมือนกำลังปลอบใจตัวเองอย่างอ่อนโยนนะ',
      emotion: 'hugging',
    },
    {
      reply:
        '{name}ได้ยินความเจ็บในใจเธอนะ เวลาเรื่องความสัมพันธ์มันไม่เป็นอย่างที่หวัง โลกทั้งใบมันดูเงียบและหม่นไปหมดเลย\n\nวันนี้ไม่ต้องรีบเข้มแข็ง ไม่ต้องรีบลืมหรือรีบเข้าใจทุกอย่างก็ได้ ค่อยๆ ดูแลใจทีละชั่วโมงไปด้วยกันนะ',
      gentleStep:
        'ลองหาผ้าห่มนุ่มๆ หมอนอิง หรือเครื่องดื่มอุ่นๆ มากอดไว้ข้างตัวสักพัก เพื่อให้ร่างกายรู้สึกปลอดภัยมากขึ้นนะ',
      emotion: 'empathy',
    },
  ],
  lonely: [
    {
      reply:
        'ความเหงาตอนที่รู้สึกว่าไม่มีใครเข้าใจ มันเป็นความโดดเดี่ยวที่หนักใจมากเลยเนอะ {name}ดีใจมากที่เธอเดินเข้ามาที่บ้านพักใจวันนี้ อย่างน้อยตอนนี้เธอก็ไม่ได้อยู่คนเดียวแล้วนะ\n\nความรู้สึกของเธอไม่ใช่ภาระเลย {name}ยินดีนั่งอยู่เป็นเพื่อนและรับฟังเธอไปเรื่อยๆ ตรงนี้',
      gentleStep:
        'ลองเปิดเสียงฝนเบาๆ หรือดนตรีกล่อมใจในมุมเพลงผ่อนคลาย แล้วนั่งพิงพนักเก้าอี้สบายๆ ให้เหมือนมีเพื่อนเงียบๆ นั่งอยู่ข้างกันนะ',
      emotion: 'hugging',
    },
    {
      reply:
        'บางทีการอยู่ท่ามกลางผู้คนแต่กลับรู้สึกเหมือนไม่มีใครมองเห็นข้างในใจเราเลย มันเหงาจับใจจริงๆ นะ {name}อยากบอกเธอว่าความรู้สึกของเธอมีความหมาย และตัวตนของเธอก็สำคัญเสมอแม้ในวันที่รู้สึกเงียบเหงาที่สุด',
      gentleStep:
        'ลองชงเครื่องดื่มอุ่นๆ ที่ชอบ หรือหยิบแก้วน้ำมาถือไว้สองมือ สัมผัสความอุ่นหรือความเย็นเบาๆ เพื่อดึงใจกลับมาอยู่กับปัจจุบันนะ',
      emotion: 'empathy',
    },
  ],
  anxious: [
    {
      reply:
        'พอในหัวมีเรื่องให้คิดวนเต็มไปหมด ทั้งกังวลเรื่องข้างหน้า ทั้งกดดันตัวเอง ใจมันคงเหนื่อยและตื่นตัวอยู่ตลอดเวลาเลยใช่ไหม {name}เข้าใจเลยว่าการแบกความกลัวไว้คนเดียวมันหนักแค่ไหน\n\nเธอไม่จำเป็นต้องมีคำตอบให้ทั้งชีวิตในคืนนี้นะ แค่อยู่กับนาทีนี้ให้ปลอดภัยก่อนก็พอแล้ว',
      gentleStep:
        'ลองมองไปรอบห้องแล้วหาของ 3 อย่างที่มีสีอบอุ่นหรือนุ่มตา แล้วค่อยๆ ถอนหายใจยาวๆ ออกมาหนึ่งครั้งนะ',
      emotion: 'empathy',
    },
    {
      reply:
        '{name}เห็นความตั้งใจของเธอนะ ที่กังวลขนาดนี้ก็เพราะเธอแคร์อนาคตและอยากทำให้ดีที่สุด แต่บางครั้งความคาดหวังที่เราแบกไว้มันหนักเกินไปสำหรับคนคนเดียว\n\nวันนี้ขอลดระดับความสมบูรณ์แบบลงหน่อยนะ ให้ใจได้มีพื้นที่หายใจบ้าง',
      gentleStep:
        'ลองกดปุ่ม “หายใจลึกๆ ด้วยกัน” แล้วทำตามจังหวะ 4-4-4 กับ{name}สัก 2-3 รอบ เพื่อให้จังหวะหัวใจค่อยๆ ช้าลงนะ',
      emotion: 'listening',
    },
  ],
  unexplained: [
    {
      reply:
        'บางวันใจเราก็หม่นลงโดยไม่ต้องมีเหตุผลชัดเจนเลยนะ และมันโอเคมากๆ ที่จะรู้สึกแบบนั้น เหมือนท้องฟ้าที่บางวันก็มีเมฆครึ้มลอยผ่านมาเฉยๆ เธอไม่ผิดเลยที่วันนี้ไม่มีแรงหรืออธิบายความเศร้าของตัวเองไม่ได้\n\nพักอยู่ตรงนี้กับ{name}ก่อนนะ ไม่ต้องพยายามหาเหตุผล ไม่ต้องฝืนยิ้มก็ได้',
      gentleStep:
        'ลองปล่อยตัวตามสบาย พักสายตา หรือเอนหลังสัก 2 นาที โดยไม่ต้องคอยถามตัวเองว่า “เราเป็นอะไรนะ”',
      emotion: 'hugging',
    },
    {
      reply:
        'แค่รู้ว่าวันนี้ใจมันอ่อนแรงและอยากพัก ก็เพียงพอแล้วที่จะอนุญาตให้ตัวเองได้พักจริงๆ นะ {name}ขอเป็นพื้นที่เงียบๆ อุ่นๆ ให้เธอได้วางทุกอย่างลงตรงนี้',
      gentleStep:
        'ลองลูบแขนตัวเองเบาๆ จากไหล่ลงมาที่ข้อศอกช้าๆ เหมือนกอดตัวเอง เพื่อบอกร่างกายว่าตอนนี้ปลอดภัยแล้วนะ',
      emotion: 'empathy',
    },
  ],
  casual: [
    {
      reply:
        'มาเลยๆ! {name}ว่างรอคุยกับเธออยู่พอดีเลย วันนี้เป็นยังไงบ้าง มีอะไรน่าสนุก หรือกำลังนั่งเบื่อๆ หาอะไรทำอยู่เหรอ\n\nเล่ามาได้เลย จะชวนคิดเมนูอาหาร คุยเรื่องหนังที่เพิ่งดู หรือเม้าท์เรื่องเรื่อยเปื่อยก็พร้อมลุย!',
      gentleStep: '',
      emotion: 'cheering',
    },
    {
      reply:
        'เฮ้ ดีใจจังที่แวะมาชวนคุยเล่นกันนะ! บางทีไม่ได้มีเรื่องเครียดอะไร แค่อยากหาเพื่อนคุยเพลินๆ ก็สนุกดีเหมือนกัน\n\nตอนนี้เธอกำลังทำอะไรอยู่เหรอ หรืออยากให้{name}ช่วยคิดอะไรสนุกๆ ให้ไหม',
      gentleStep: '',
      emotion: 'listening',
    },
  ],
  custom: [
    {
      reply:
        'ขอบคุณที่ไว้ใจเล่าเรื่องในใจให้{name}ฟังนะ การค่อยๆ พิมพ์ความรู้สึกออกมาแม้จะยังรู้สึกหนักอยู่ ก็เป็นการดูแลใจที่กล้าหาญมากแล้ว\n\n{name}รับรู้ได้ถึงความเหนื่อยและเรื่องที่เธอต้องเผชิญอยู่ตอนนี้ ทุกความรู้สึกที่เกิดขึ้นมันสมเหตุสมผลทั้งหมดเลยนะ เธอไม่ต้องรีบจัดการทุกอย่างตอนนี้ก็ได้',
      gentleStep:
        'หลังจากระบายออกมาแล้ว ลองหายใจเข้าช้าๆ ลึกๆ หนึ่งครั้ง แล้วดื่มน้ำสักอึกเพื่อพักใจนะ',
      emotion: 'empathy',
    },
    {
      reply:
        '{name}อ่านทุกคำที่เธอเล่าอย่างตั้งใจเลยนะ เรื่องที่เธอเจอมันไม่ใช่เรื่องเล็กเลย และไม่แปลกเลยที่เธอจะรู้สึกหนักใจขนาดนี้\n\nตอนนี้เธอไม่ต้องเข้มแข็งต่อหน้าใครแล้วนะ อยู่ตรงนี้เป็นตัวเองในแบบที่เหนื่อยได้ เศร้าได้เต็มที่เลย',
      gentleStep:
        'ลองยืดเส้นยืดสายเบาๆ คลายขากรรไกรที่อาจเผลอกัดแน่นอยู่ แล้วปล่อยลมหายใจออกช้าๆ นะ',
      emotion: 'hugging',
    },
  ],
};

const BUILTIN_CASUAL_FOLLOWUP_REPLIES: FallbackComfortResponse[] = [
  {
    reply:
      'เอาจริงดิ ฟังดูน่าสนใจอยู่นะ! ถ้าเป็นอาหารมื้อนี้{name}เชียร์แนวของร้อนๆ กินง่ายๆ อย่างกะเพราไข่ดาวกรอบๆ หรือราเมงซุปอุ่นๆ เลย แล้วตอนนี้เธออยากกินแนวแซ่บๆ หรือแนวสบายท้องมากกว่ากัน',
    gentleStep: '',
    emotion: 'cheering',
  },
  {
    reply:
      'ฮ่าๆ เข้าใจฟีลนั้นเลย บางวันมันก็เบื่อๆ เหมือนอยากทำอะไรสักอย่างแต่คิดไม่ออกว่าจะเริ่มตรงไหนดี ลองเปิดเพลงคลอๆ ในมุมเพลงผ่อนคลายแล้วหาอะไรอร่อยๆ กินไหม หรืออยากให้{name}ชวนคุยเรื่องหนังเรื่องซีรีส์ดีล่ะ',
    gentleStep: '',
    emotion: 'listening',
  },
  {
    reply:
      'เล่าต่อได้อีกนะ {name}กำลังฟังเพลินเลย! แล้วหลังจากนั้นเป็นยังไงต่ออะ มีเรื่องไหนที่ทำให้เธอขำหรือประทับใจบ้างไหมวันนี้',
    gentleStep: '',
    emotion: 'cheering',
  },
];

const BUILTIN_FOLLOWUP_REPLIES: FallbackComfortResponse[] = [
  {
    reply:
      '{name}ยังนั่งฟังเธออยู่ตรงนี้นะ ทุกอย่างที่เธอเล่ามันมีน้ำหนักจริงๆ และเธอไม่จำเป็นต้องรีบหาทางออกให้ได้เดี๋ยวนี้เลย แค่ค่อยๆ ระบายออกมาทีละนิด {name}จะอยู่เป็นเพื่อนไปเรื่อยๆ เอง',
    gentleStep: 'ลองคลายมือที่อาจกำแน่นอยู่ แล้ววางฝ่ามือหงายขึ้นบนตักเบาๆ สักครู่นะ',
    emotion: 'listening',
  },
  {
    reply:
      'เข้าใจเลยนะว่าพอเรื่องมันทับถมกันนานๆ ใจมันจะรู้สึกเปราะบางมากเป็นพิเศษ ขอกอดเธอเบาๆ ตรงนี้หนึ่งทีนะ เธอผ่านอะไรมามากกว่าที่ตัวเองคิดเยอะเลย',
    gentleStep: 'ลองพักจากการคิดเรื่องเดิมสัก 1 นาที แล้วฟังเสียงฝนเบาๆ หรือดนตรีกล่อมใจดูนะ',
    emotion: 'hugging',
  },
  {
    reply:
      'ดีใจจังที่เธอค่อยๆ เปิดพื้นที่ให้ใจตัวเองได้พูดออกมานะ ไม่ว่าตอนนี้จะยังเศร้าอยู่ หรือเริ่มเบาลงมานิดนึงแล้ว {name}ก็ยังภูมิใจที่เธอหันมาดูแลใจตัวเองในวันนี้',
    gentleStep: 'ลองยิ้มบางๆ ให้ตัวเองในใจ หรือบอกตัวเองเบาๆ ว่า “วันนี้เราทำเต็มที่เท่าที่ไหวแล้วนะ”',
    emotion: 'cheering',
  },
  {
    reply:
      'บางช่วงเวลาเราก็ไม่ได้ต้องการคำแนะนำอะไร แค่อยากให้มีใครสักคนรับรู้ว่า “ตอนนี้เรากำลังเหนื่อยมากจริงๆ” {name}รับรู้แล้วนะ และจะไม่ทิ้งให้เธอต้องอยู่กับความรู้สึกนี้ลำพัง',
    gentleStep: 'ถ้าตอนนี้เริ่มดึกหรือตาล้าแล้ว ลองปรับแสงหน้าจอให้อ่อนลงอีกนิดเพื่อให้ตาได้พักนะ',
    emotion: 'empathy',
  },
];

const BUILTIN_CARDS: Record<TopicId, EncouragementCard[]> = {
  burnout: [
    {
      title: 'สำหรับวันที่แบตเตอรี่ใจใกล้หมด',
      quote: 'การหยุดพักไม่ใช่การถอยหลัง แต่คือการโอบกอดตัวเองเพื่อให้ยังมีแรงเดินต่อในวันที่พร้อมกว่านี้',
      gentleReminder: 'วันนี้ทำได้เท่าที่ไหว ก็เพียงพอแล้วนะ',
      signature: 'พักผ่อนได้เต็มที่เลยนะ — {name}',
      topicId: 'burnout',
    },
    {
      title: 'คุณค่าของเธอไม่ได้วัดจากงานที่เสร็จ',
      quote: 'แม้ในวันที่เธอทำอะไรไม่ได้เลยสักอย่าง เธอก็ยังคงสมควรได้รับความอ่อนโยนและการพักผ่อนเสมอ',
      gentleReminder: 'คืนนี้วางเรื่องพรุ่งนี้ไว้ก่อนนะ',
      signature: 'อยู่ข้างๆ เสมอนะ — {name}',
      topicId: 'burnout',
    },
  ],
  heartbreak: [
    {
      title: 'ถึงหัวใจที่กำลังบอบช้ำ',
      quote: 'แผลใจไม่ต้องรีบหายในวันเดียวก็ได้ ค่อยๆ ดูแลมันอย่างอ่อนโยน เหมือนที่เธอคอยดูแลคนอื่นเสมอมา',
      gentleReminder: 'การร้องไห้คือวิธีที่หัวใจช่วยระบายความหนักนะ',
      signature: 'กอดปลอบเบาๆ นะ — {name}',
      topicId: 'heartbreak',
    },
    {
      title: 'ความรักที่เธอให้ไม่เคยสูญเปล่า',
      quote: 'การที่เธอรักและทุ่มเทอย่างจริงใจ สะท้อนว่าหัวใจของเธองดงามแค่ไหน อย่าลืมเก็บความอ่อนโยนนั้นกลับมาให้ตัวเองด้วยนะ',
      gentleReminder: 'วันนี้แค่ใจดีกับตัวเองให้มากที่สุดก็พอ',
      signature: '{name}อยู่ตรงนี้นะ',
      topicId: 'heartbreak',
    },
  ],
  lonely: [
    {
      title: 'ในคืนที่โลกดูเงียบเหงา',
      quote: 'แม้ตอนนี้จะรู้สึกเหมือนอยู่ลำพัง แต่ทุกความรู้สึกของเธอยังมีความหมาย และมีพื้นที่อุ่นๆ ตรงนี้ที่พร้อมต้อนรับเธอเสมอ',
      gentleReminder: 'เธอไม่ใช่ภาระ และความรู้สึกของเธอสำคัญเสมอ',
      signature: 'นั่งเป็นเพื่อนอยู่ตรงนี้นะ — {name}',
      topicId: 'lonely',
    },
  ],
  anxious: [
    {
      title: 'วางอนาคตลงก่อนสักครู่',
      quote: 'เธอไม่จำเป็นต้องมองเห็นทางเดินทั้งหมดในคืนนี้ แค่หายใจผ่านนาทีนี้ไปได้อย่างปลอดภัย ก็เก่งมากแล้วจริงๆ',
      gentleReminder: 'ค่อยๆ ไปทีละก้าวเล็กๆ ในจังหวะของตัวเองนะ',
      signature: 'หายใจไปด้วยกันนะ — {name}',
      topicId: 'anxious',
    },
  ],
  unexplained: [
    {
      title: 'วันที่ฟ้าหม่นโดยไม่มีเหตุผล',
      quote: 'ท้องฟ้ายังมีวันที่เมฆครึ้ม ใจคนเราก็มีวันที่อ่อนแรงได้เหมือนกัน ไม่ต้องฝืนสดใส แค่ปล่อยให้ตัวเองได้พักอย่างสงบก็พอ',
      gentleReminder: 'ความรู้สึกวันนี้จะค่อยๆ คลี่คลายตามเวลาของมันเอง',
      signature: 'อยู่ข้างๆ นะ — {name}',
      topicId: 'unexplained',
    },
  ],
  casual: [
    {
      title: 'วันสบายๆ ที่ไม่ต้องรีบอะไรเลย',
      quote: 'ขอให้วันนี้ของเธอมีเรื่องเล็กๆ ให้ยิ้มได้ มีของอร่อยให้กิน และมีเวลาพักผ่อนแบบที่ไม่ต้องคิดเรื่องหนักใจเลยนะ',
      gentleReminder: 'แวะมาชวนคุยเล่นเมื่อไหร่ก็ได้เสมอเลย',
      signature: 'เพื่อนคุยประจำบ้านพักใจ — {name}',
      topicId: 'casual',
    },
  ],
  custom: [
    {
      title: 'แด่เธอที่ผ่านวันนี้มาได้',
      quote: 'ขอบคุณนะที่ยังใจดีกับตัวเองด้วยการแวะมาพักใจ ไม่ว่าเรื่องที่เจอจะหนักแค่ไหน เธอสมควรได้รับความสบายใจเสมอ',
      gentleReminder: 'อย่าลืมดื่มน้ำอุ่นๆ และนอนพักให้เต็มอิ่มนะ',
      signature: 'เป็นกำลังใจให้เงียบๆ นะ — {name}',
      topicId: 'custom',
    },
  ],
};

export const QUICK_CHAT_REPLIES: string[] = [
  'อยากเล่าเพิ่มอีกนิด',
  'รู้สึกเบาใจขึ้นมานิดนึงแล้ว',
  'ตอนนี้แค่อยากอยู่เงียบๆ มีเพื่อนอยู่ด้วย',
  'ขอกำลังใจอีกหน่อยได้ไหม',
];

export const CASUAL_QUICK_REPLIES: string[] = [
  'วันนี้กินอะไรดีนะ',
  'เบื่อจัง มีอะไรทำแก้เบื่อไหม',
  'ชวนคุยเรื่องหนังหรือเพลงหน่อย',
  'วันนี้เจอเรื่องขำๆ มาเล่าให้ฟัง',
];

export const YOUTUBE_PRESETS: YoutubePreset[] = [
  {
    id: 'lofi-girl',
    title: 'Lofi Hip Hop Radio — จังหวะนุ่มๆ พักใจ',
    subtitle: 'ดนตรีโลไฟอบอุ่น เปิดคลอเบาๆ ได้ทั้งวัน',
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
  },
  {
    id: 'sleep-lofi',
    title: 'Sleep & Chill Lofi — กล่อมใจก่อนนอน',
    subtitle: 'จังหวะช้า สบายหู เหมาะกับคืนที่อยากพักผ่อน',
    url: 'https://www.youtube.com/watch?v=28KRPhVzCus',
  },
  {
    id: 'cozy-piano',
    title: 'Peaceful Piano & Soft Rain — เปียโนคลอเสียงฝน',
    subtitle: 'เสียงเปียโนอุ่นๆ ผสมสายฝนตกเบาๆ นอกหน้าต่าง',
    url: 'https://www.youtube.com/watch?v=lCOF9LN_Zxs',
  },
  {
    id: 'ghibli-piano',
    title: 'Warm Studio Piano — ทำนองอบอุ่นใจ',
    subtitle: 'เปียโนบรรเลงละมุนๆ สำหรับช่วงเวลาพักสมอง',
    url: 'https://www.youtube.com/watch?v=77ZozI0rw7w',
  },
];

export function getEmotionLabel(
  emotion: NongMekEmotion,
  characterName: string,
  profile?: UserProfile
): string {
  const you = getUserCallName(profile);
  switch (emotion) {
    case 'greeting':
      return `${characterName}พร้อมคุยกับ${you}แล้ว`;
    case 'listening':
      return `${characterName}กำลังตั้งใจฟังอยู่ตรงนี้`;
    case 'empathy':
      return `${characterName}เข้าใจความรู้สึกของ${you}นะ`;
    case 'hugging':
      return `${characterName}กำลังกอดปลอบ${you}อยู่นะ`;
    case 'cheering':
      return `${characterName}ส่งแรงใจอุ่นๆ ให้${you}`;
    case 'petting':
      return `${characterName}กำลังเคลิ้มและดีใจที่${you}ลูบหัวนะ`;
  }
}

function isLikelyCasualMessage(message?: string): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  const sadKeywords = ['เศร้า', 'เหนื่อย', 'ท้อ', 'ร้องไห้', 'เครียด', 'อกหัก', 'หมดไฟ', 'เหงา', 'เสียใจ', 'กังวล', 'ไม่ไหว'];
  if (sadKeywords.some((kw) => lower.includes(kw))) return false;
  const casualKeywords = ['เบื่อ', 'กินไร', 'กินอะไร', 'ว่าง', 'ดูหนัง', 'ฟังเพลง', 'เล่นเกม', 'ทำไร', 'ทำอะไร', 'ขำ', 'สนุก', 'คุยเล่น', 'หิว'];
  return casualKeywords.some((kw) => lower.includes(kw));
}

export function pickFallbackComfort(
  topicId: TopicId,
  turnIndex: number,
  characterId: CharacterId,
  profile?: UserProfile,
  userMessage?: string,
  customNames?: Partial<CompanionNames>
): FallbackComfortResponse {
  const baseProfile = getCharacterProfile(characterId);
  const name = getCompanionDisplayName(characterId, customNames);
  const useCasual = topicId === 'casual' || isLikelyCasualMessage(userMessage);

  let raw: FallbackComfortResponse;
  if (useCasual) {
    raw =
      turnIndex === 0
        ? BUILTIN_COMFORT_BY_TOPIC.casual[
            Math.floor(Math.random() * BUILTIN_COMFORT_BY_TOPIC.casual.length)
          ]
        : BUILTIN_CASUAL_FOLLOWUP_REPLIES[
            (turnIndex - 1) % BUILTIN_CASUAL_FOLLOWUP_REPLIES.length
          ];
  } else {
    const topicPool = BUILTIN_COMFORT_BY_TOPIC[topicId] ?? BUILTIN_COMFORT_BY_TOPIC.custom;
    raw =
      turnIndex === 0
        ? topicPool[Math.floor(Math.random() * topicPool.length)]
        : BUILTIN_FOLLOWUP_REPLIES[(turnIndex - 1) % BUILTIN_FOLLOWUP_REPLIES.length];
  }

  return {
    reply: personalizeName(raw.reply, name, profile, baseProfile.name),
    gentleStep: raw.gentleStep ? personalizeName(raw.gentleStep, name, profile, baseProfile.name) : '',
    emotion: raw.emotion,
  };
}

export function pickFallbackCard(
  topicId: TopicId | undefined,
  characterId: CharacterId,
  excludeQuote?: string,
  profile?: UserProfile,
  customNames?: Partial<CompanionNames>
): EncouragementCard {
  const baseProfile = getCharacterProfile(characterId);
  const name = getCompanionDisplayName(characterId, customNames);
  const topicPool = topicId ? BUILTIN_CARDS[topicId] : [];
  const allCards = Object.values(BUILTIN_CARDS).flat();
  const pool = topicPool.length > 0 ? [...topicPool, ...allCards] : allCards;
  const filtered = excludeQuote ? pool.filter((c) => c.quote !== excludeQuote) : pool;
  const source = filtered.length > 0 ? filtered : pool;
  const picked = source[Math.floor(Math.random() * source.length)];

  return {
    ...picked,
    title: personalizeName(picked.title, name, profile, baseProfile.name),
    quote: personalizeName(picked.quote, name, profile, baseProfile.name),
    gentleReminder: personalizeName(picked.gentleReminder, name, profile, baseProfile.name),
    signature: personalizeName(picked.signature, name, profile, baseProfile.name),
    characterId,
  };
}

export interface MoodOptionMeta {
  id: MoodId;
  label: string;
  dotColor: string;
  softBg: string;
  borderColor: string;
}

export const MOOD_OPTIONS: MoodOptionMeta[] = [
  {
    id: 'calm',
    label: 'สงบ',
    dotColor: '#6EB092',
    softBg: 'rgba(155, 201, 179, 0.24)',
    borderColor: '#6EB092',
  },
  {
    id: 'happy',
    label: 'ใจฟู',
    dotColor: '#DFAB4E',
    softBg: 'rgba(242, 198, 121, 0.26)',
    borderColor: '#DFAB4E',
  },
  {
    id: 'tired',
    label: 'ล้า',
    dotColor: '#9E87BC',
    softBg: 'rgba(199, 182, 217, 0.26)',
    borderColor: '#9E87BC',
  },
  {
    id: 'sad',
    label: 'เศร้า',
    dotColor: '#6D98C9',
    softBg: 'rgba(155, 188, 224, 0.25)',
    borderColor: '#6D98C9',
  },
  {
    id: 'anxious',
    label: 'กังวล',
    dotColor: '#D47B6C',
    softBg: 'rgba(232, 169, 157, 0.26)',
    borderColor: '#D47B6C',
  },
];

export const MOOD_LABELS: Record<MoodId, string> = {
  calm: 'สงบ',
  happy: 'ใจฟู',
  tired: 'ล้า',
  sad: 'เศร้า',
  anxious: 'กังวล',
};

export const MEMORY_CATEGORY_LABELS: Record<MemoryCategory, string> = {
  profile: 'ข้อมูลส่วนตัว',
  life: 'ชีวิตประจำวัน',
  work: 'งานและการเรียน',
  feeling: 'ความรู้สึก',
  preference: 'สิ่งที่ชอบ',
  relationship: 'ความสัมพันธ์',
  other: 'เรื่องอื่นๆ',
};

export interface ChatStarterChip {
  id: TopicId;
  label: string;
  starterText: string;
}

export const CHAT_STARTER_CHIPS: ChatStarterChip[] = [
  {
    id: 'casual',
    label: 'คุยเล่น',
    starterText: 'ว่างๆ ชวนคุยเล่นเพลินๆ หน่อยสิ',
  },
  {
    id: 'burnout',
    label: 'หมดไฟ',
    starterText: 'วันนี้เหนื่อยและหมดไฟมากเลย อยากพักใจหน่อย',
  },
  {
    id: 'heartbreak',
    label: 'เสียใจ',
    starterText: 'วันนี้รู้สึกเสียใจและผิดหวัง อยากมีคนรับฟัง',
  },
  {
    id: 'lonely',
    label: 'เหงา',
    starterText: 'รู้สึกเหงาๆ อยากมีเพื่อนอยู่คุยด้วยสักพัก',
  },
  {
    id: 'anxious',
    label: 'เครียด',
    starterText: 'ตอนนี้เครียดและคิดวนหลายเรื่องเลย',
  },
];

export function buildWelcomeChatMessage(
  characterId: CharacterId,
  profile: UserProfile,
  memories: UserMemory[],
  lastSummary: string,
  customNames?: Partial<CompanionNames>
): ChatMessage {
  const char = getCharacterProfile(characterId);
  const displayName = getCompanionDisplayName(characterId, customNames);
  const callName = getUserCallName(profile);
  const now = Date.now();
  const timestamp = new Date(now).toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const cleanSummary = lastSummary.trim();
  const topMemory = memories[0]?.fact?.trim() ?? '';
  const nickSuffix = profile.nickname.trim() ? ` ${profile.nickname.trim()}` : '';

  let content: string;
  if (cleanSummary) {
    content = `ยินดีต้อนรับกลับมานะ${nickSuffix} ${displayName}ยังจำเรื่อง "${cleanSummary}" ได้อยู่เลย\nวันนี้เป็นยังไงบ้าง เล่าให้ฟังได้เสมอนะ`;
  } else if (topMemory) {
    content = `ดีใจที่แวะกลับมาคุยกันอีกนะ${nickSuffix} (${topMemory})\nวันนี้มีเรื่องอะไรอยากเล่า พิมพ์คุยกับ${displayName}ได้เลยนะ`;
  } else {
    const baseGreeting = personalizeName(char.greetingLine, displayName, profile, char.name);
    content = `${baseGreeting}\nอยากระบายเรื่องเหนื่อยใจ หรือแค่ชวนคุยเล่นก็พิมพ์มาได้เลยนะ ${callName}`;
  }

  return {
    id: `welcome-${now}`,
    role: 'assistant',
    content,
    emotion: 'greeting',
    characterId,
    timestamp,
    createdAtMs: now,
  };
}

