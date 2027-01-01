import { EmotionDef, EmotionId, EmotionWeight } from '../types/memory';

export const EMOTIONS: EmotionDef[] = [
  {
    id: 'asik',
    label: 'Sana Aşık',
    color: '#FF2E93',
    secondaryColor: '#FDA4AF',
    glow: 'rgba(255, 46, 147, 0.6)',
    whisper: 'Vrak! Kalbim bugün ekstra hızlı atıyor.',
    keywords: ['aşık', 'aşkım', 'ruveyda', 'sevgilim', 'öp', 'kalbim', 'seni seviyorum', 'bayılıyorum', 'bitanem', 'güzelim'],
    romantic: true,
  },
  {
    id: 'seninle_huzurlu',
    label: 'Seninle Huzurlu',
    color: '#34D399',
    secondaryColor: '#FDE68A',
    glow: 'rgba(52, 211, 153, 0.56)',
    whisper: 'Yanındayken zaman duruyor gibi, vrak.',
    keywords: ['seninle', 'yanında', 'sarıl', 'buluştuk', 'birlikte', 'el ele', 'biz', 'ikimiz', 'omzunda'],
    romantic: true,
  },
  {
    id: 'cok_ozledim',
    label: 'Çok Özledim',
    color: '#60A5FA',
    secondaryColor: '#C084FC',
    glow: 'rgba(96, 165, 250, 0.56)',
    whisper: 'Gözümü kapatınca bile aklımdasın.',
    keywords: ['çok özledim', 'özledim', 'görmek istiyorum', 'kokunu', 'sesini', 'hasret', 'keşke yanımda'],
    romantic: true,
  },
  {
    id: 'nese',
    label: 'Neşe',
    color: '#FACC15',
    secondaryColor: '#FB923C',
    glow: 'rgba(250, 204, 21, 0.55)',
    whisper: 'Bugünün ışıltısı küreye sığmıyor, vrak!',
    keywords: ['mutlu', 'harika', 'güzel', 'neşeli', 'gül', 'kahkaha', 'keyif', 'eğlen', 'süper', 'müthiş', 'şahane', 'sevindim'],
  },
  {
    id: 'sevgi',
    label: 'Sevgi',
    color: '#F43F5E',
    secondaryColor: '#FB7185',
    glow: 'rgba(244, 63, 94, 0.55)',
    whisper: 'Aklımdan hiç çıkmıyor.',
    keywords: ['sevgi', 'aşk', 'seviyorum', 'kalp', 'canım', 'dost', 'arkadaş', 'aile', 'anne', 'baba', 'sıcak'],
  },
  {
    id: 'huzur',
    label: 'Huzur',
    color: '#10B981',
    secondaryColor: '#5EEAD4',
    glow: 'rgba(16, 185, 129, 0.52)',
    whisper: 'Sessiz, dingin ve tam olması gerektiği gibi.',
    keywords: ['huzur', 'sakin', 'rahat', 'dingin', 'kahve', 'çay', 'yürüyüş', 'deniz', 'müzik', 'kitap', 'nefes', 'dinlen', 'ferah'],
  },
  {
    id: 'ozlem',
    label: 'Özlem',
    color: '#3B82F6',
    secondaryColor: '#60A5FA',
    glow: 'rgba(59, 130, 246, 0.52)',
    whisper: 'Bazı anılar uzaktan bile parlamaya devam eder.',
    keywords: ['özle', 'eski', 'geçmiş', 'keşke', 'hatıra', 'uzak', 'anılar', 'aradım', 'düşündüm'],
  },
  {
    id: 'memnuniyet',
    label: 'Memnuniyet',
    color: '#FB923C',
    secondaryColor: '#FDE047',
    glow: 'rgba(251, 146, 60, 0.5)',
    whisper: 'Küçük şeylerin kıymeti bugün kendini gösterdi.',
    keywords: ['memnun', 'tatmin', 'iyi', 'başardım', 'bitirdim', 'tamam', 'verimli', 'çalıştım', 'güzel geçti', 'fena değil'],
  },
  {
    id: 'umut',
    label: 'Umut',
    color: '#06B6D4',
    secondaryColor: '#67E8F9',
    glow: 'rgba(6, 182, 212, 0.5)',
    whisper: 'Yarın için temiz bir sayfa açılıyor.',
    keywords: ['umut', 'yeni', 'başlangıç', 'hayal', 'plan', 'hedef', 'gelecek', 'inanıyorum', 'ilham', 'merak'],
  },
  {
    id: 'heyecan',
    label: 'Heyecan',
    color: '#D946EF',
    secondaryColor: '#F472B6',
    glow: 'rgba(217, 70, 239, 0.52)',
    whisper: 'Kalbinin ritmi renklere yansıdı.',
    keywords: ['heyecan', 'sabırsız', 'sürpriz', 'konser', 'seyahat', 'tatil', 'buluşma', 'ilk kez', 'enerjik', 'coşku'],
  },
  {
    id: 'minnet',
    label: 'Minnet',
    color: '#E879F9',
    secondaryColor: '#FDE68A',
    glow: 'rgba(232, 121, 249, 0.48)',
    whisper: 'İyi ki dedirten anlar birikiyor.',
    keywords: ['şükür', 'minnet', 'teşekkür', 'iyi ki', 'şanslı', 'değerli', 'kıymet', 'yardım', 'destek'],
  },
  {
    id: 'kaygi',
    label: 'Kaygı',
    color: '#8B5CF6',
    secondaryColor: '#6366F1',
    glow: 'rgba(139, 92, 246, 0.52)',
    whisper: 'Zihnin biraz dolu, ama bu da geçecek.',
    keywords: ['kaygı', 'stres', 'endişe', 'gergin', 'panik', 'sınav', 'yetiş', 'baskı', 'korku', 'telaş', 'kararsız', 'bunaldım'],
  },
  {
    id: 'huzun',
    label: 'Hüzün',
    color: '#4F46E5',
    secondaryColor: '#38BDF8',
    glow: 'rgba(79, 70, 229, 0.52)',
    whisper: 'Ağır geçen günlerin de bir rengi var.',
    keywords: ['üzgün', 'hüzün', 'ağla', 'kırıl', 'yalnız', 'boşluk', 'mutsuz', 'kötü', 'zor', 'ağır', 'canım sıkkın', 'moralim'],
  },
  {
    id: 'yorgunluk',
    label: 'Yorgunluk',
    color: '#64748B',
    secondaryColor: '#94A3B8',
    glow: 'rgba(100, 116, 139, 0.45)',
    whisper: 'Bugün dinlenmeyi hak ettin.',
    keywords: ['yorgun', 'uyku', 'uykusuz', 'bitkin', 'tüken', 'enerjim', 'halsiz', 'ağrı', 'uzan', 'yoğun', 'tempo'],
  },
  {
    id: 'ofke',
    label: 'Öfke',
    color: '#EF4444',
    secondaryColor: '#F97316',
    glow: 'rgba(239, 68, 68, 0.55)',
    whisper: 'İçindeki ateşi burada güvenle bırakabilirsin.',
    keywords: ['sinir', 'öfke', 'kızgın', 'delirdim', 'bıktım', 'saçma', 'haksızlık', 'kavga', 'tartış', 'tahammül', 'patla'],
  },
];

export const EMOTION_MAP: Record<EmotionId, EmotionDef> = EMOTIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EmotionId, EmotionDef>
);

export function normalizeWeights(weights: EmotionWeight[]): EmotionWeight[] {
  const filtered = weights.filter((w) => w.percent > 0);
  if (filtered.length === 0) return [];
  const total = filtered.reduce((sum, w) => sum + w.percent, 0);
  let remaining = 100;
  return filtered
    .sort((a, b) => b.percent - a.percent)
    .map((w, idx) => {
      if (idx === filtered.length - 1) {
        return { id: w.id, percent: Math.max(1, remaining) };
      }
      const p = Math.max(1, Math.round((w.percent / total) * 100));
      remaining -= p;
      return { id: w.id, percent: p };
    });
}

export function getDominantEmotion(weights: EmotionWeight[]): EmotionDef | null {
  if (!weights || weights.length === 0) return null;
  const sorted = [...weights].sort((a, b) => b.percent - a.percent);
  return EMOTION_MAP[sorted[0].id] ?? null;
}

export function getEmotionColors(weights: EmotionWeight[]): string[] {
  if (!weights || weights.length === 0) return ['#1e1b4b', '#312e81'];
  const sorted = [...weights].sort((a, b) => b.percent - a.percent);
  const colors: string[] = [];
  for (const w of sorted) {
    const def = EMOTION_MAP[w.id];
    if (def) {
      colors.push(def.color);
      if (sorted.length === 1) {
        colors.push(def.secondaryColor);
      }
    }
  }
  return colors.slice(0, 4);
}
