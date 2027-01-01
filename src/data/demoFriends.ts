import { FriendOrbPost } from '../types/memory';
import { getTodayKey, parseDateKey, toDateKey } from '../utils/dates';

function svgCardDataUrl(
  c1: string,
  c2: string,
  c3: string,
  title: string,
  subtitle: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="55%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </linearGradient>
      <radialGradient id="sun" cx="72%" cy="28%" r="36%">
        <stop offset="0%" stop-color="#fff7ed" stop-opacity="0.9"/>
        <stop offset="45%" stop-color="#fde68a" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="420" fill="url(#g)"/>
    <rect width="600" height="420" fill="url(#sun)"/>
    <path d="M0 300 Q150 250 320 295 T600 275 L600 420 L0 420 Z" fill="#090910" fill-opacity="0.32"/>
    <path d="M0 340 Q210 300 420 335 T600 320 L600 420 L0 420 Z" fill="#07070c" fill-opacity="0.52"/>
    <text x="34" y="368" fill="#ffffff" fill-opacity="0.92" font-family="Georgia, serif" font-size="26" font-style="italic">${title}</text>
    <text x="34" y="394" fill="#ffffff" fill-opacity="0.65" font-family="sans-serif" font-size="14">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getDemoFriendPosts(): FriendOrbPost[] {
  const today = getTodayKey();
  const yestDate = parseDateKey(today);
  yestDate.setDate(yestDate.getDate() - 1);
  const yesterday = toDateKey(yestDate);

  return [
    {
      id: 'demo-friend-1',
      userId: 'demo-zeynep',
      author: {
        id: 'demo-zeynep',
        username: 'zeynep_k',
        display_name: 'Zeynep',
        friend_code: 'LUMA-ZYN92',
      },
      date: today,
      emotions: [
        { id: 'huzur', percent: 60 },
        { id: 'nese', percent: 40 },
      ],
      note: 'Sahilde sıcak filtre kahve ve martı sesleri... Uzun zamandır kafam bu kadar boşalmamıştı, gün batımı muhteşemdi!',
      location: 'Moda Sahili, Kadıköy',
      photoUrls: [
        svgCardDataUrl('#f59e0b', '#ec4899', '#312e81', 'Gün Batımı · Moda', 'Örnek arkadaş fotoğrafı'),
        svgCardDataUrl('#0d9488', '#0284c7', '#1e1b4b', 'Kahve Molası', 'Örnek arkadaş fotoğrafı'),
      ],
      reactions: [
        { emoji: '❤️', count: 3, reactedByMe: false },
        { emoji: '✨', count: 2, reactedByMe: true },
        { emoji: '🫂', count: 0, reactedByMe: false },
        { emoji: '🔥', count: 1, reactedByMe: false },
        { emoji: '🥹', count: 0, reactedByMe: false },
      ],
      createdAt: new Date().toISOString(),
      isDemo: true,
    },
    {
      id: 'demo-friend-2',
      userId: 'demo-kerem',
      author: {
        id: 'demo-kerem',
        username: 'kerem_a',
        display_name: 'Kerem',
        friend_code: 'LUMA-KRM47',
      },
      date: today,
      emotions: [
        { id: 'heyecan', percent: 55 },
        { id: 'umut', percent: 45 },
      ],
      note: 'Yeni yıla gece yürüyüşüyle girdik! 2027’nin ilk küresini umut ve heyecanla boyadım, bakalım neler getirecek.',
      location: 'Beşiktaş, İstanbul',
      photoUrls: [
        svgCardDataUrl('#7c3aed', '#db2777', '#0f172a', 'Gece Işıkları · 2027', 'Örnek arkadaş fotoğrafı'),
      ],
      reactions: [
        { emoji: '❤️', count: 2, reactedByMe: false },
        { emoji: '✨', count: 4, reactedByMe: false },
        { emoji: '🫂', count: 0, reactedByMe: false },
        { emoji: '🔥', count: 2, reactedByMe: false },
        { emoji: '🥹', count: 0, reactedByMe: false },
      ],
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      isDemo: true,
    },
    {
      id: 'demo-friend-3',
      userId: 'demo-elif',
      author: {
        id: 'demo-elif',
        username: 'elif_s',
        display_name: 'Elif',
        friend_code: 'LUMA-ELF18',
      },
      date: yesterday,
      emotions: [
        { id: 'sevgi', percent: 65 },
        { id: 'minnet', percent: 35 },
      ],
      note: 'Yılın son akşamında herkes aynı masada toplandı. Gülmekten karnımız ağrıdı, iyi ki varsınız.',
      location: 'Cihangir, İstanbul',
      photoUrls: [
        svgCardDataUrl('#f43f5e', '#fb923c', '#1e1b4b', 'Yılbaşı Sofrası', 'Örnek arkadaş fotoğrafı'),
      ],
      reactions: [
        { emoji: '❤️', count: 5, reactedByMe: true },
        { emoji: '✨', count: 1, reactedByMe: false },
        { emoji: '🫂', count: 2, reactedByMe: false },
        { emoji: '🔥', count: 0, reactedByMe: false },
        { emoji: '🥹', count: 3, reactedByMe: false },
      ],
      createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
      isDemo: true,
    },
  ];
}
