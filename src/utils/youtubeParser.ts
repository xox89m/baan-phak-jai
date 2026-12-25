export interface ParsedYoutubeTarget {
  embedUrl: string;
  label: string;
  kind: 'video' | 'playlist';
}

const VALID_ID = /^[A-Za-z0-9_-]{6,64}$/;

export function parseYoutubeUrl(rawUrl: string): ParsedYoutubeTarget | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsed = new URL(withProtocol);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const isYoutubeHost =
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtu.be' ||
    host === 'youtube-nocookie.com';

  if (!isYoutubeHost) return null;

  let videoId: string | null = null;
  const listId = parsed.searchParams.get('list');

  if (host === 'youtu.be') {
    videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (parsed.pathname.startsWith('/shorts/')) {
    videoId = parsed.pathname.split('/')[2] ?? null;
  } else if (parsed.pathname.startsWith('/embed/')) {
    videoId = parsed.pathname.split('/')[2] ?? null;
  } else if (parsed.pathname.startsWith('/live/')) {
    videoId = parsed.pathname.split('/')[2] ?? null;
  } else {
    videoId = parsed.searchParams.get('v');
  }

  const safeVideoId = videoId && VALID_ID.test(videoId) ? videoId : null;
  const safeListId = listId && VALID_ID.test(listId) ? listId : null;

  if (safeVideoId) {
    const params = new URLSearchParams({
      autoplay: '1',
      rel: '0',
      modestbranding: '1',
    });
    if (safeListId) {
      params.set('list', safeListId);
    }
    return {
      embedUrl: `https://www.youtube-nocookie.com/embed/${safeVideoId}?${params.toString()}`,
      label: safeListId ? 'เพลย์ลิสต์ YouTube' : 'เพลงจาก YouTube',
      kind: safeListId ? 'playlist' : 'video',
    };
  }

  if (safeListId) {
    const params = new URLSearchParams({
      listType: 'playlist',
      list: safeListId,
      autoplay: '1',
      rel: '0',
    });
    return {
      embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?${params.toString()}`,
      label: 'เพลย์ลิสต์ YouTube',
      kind: 'playlist',
    };
  }

  return null;
}
