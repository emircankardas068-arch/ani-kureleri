import { EMOTIONS, EMOTION_MAP, normalizeWeights } from '../data/emotions';
import { ChatMessage, EmotionId, EmotionWeight } from '../types/memory';

export interface CompanionReply {
  reply: string;
  suggestedEmotions: EmotionWeight[];
  source: 'local' | 'gemini';
  errorNotice?: string;
}

const LOCAL_RESPONSES: Record<EmotionId, string[]> = {
  nese: [
    'Bunu duymak beni çok mutlu etti! Bugünün sıcak sarı ışıltısı kürene harika yakışacak.',
    'Ne güzel bir enerji! Bu anın tadını iyice çıkar, ister misin hemen bugünün küresini boyayalım?',
  ],
  sevgi: [
    'Kalbindeki bu sıcaklık buradan bile hissediliyor. Böyle anlar insanın tüm yılını aydınlatıyor.',
    'Sevgi dolu bir gün olmuş... İstersen bugünden bir fotoğraf da ekleyip bu anı ölümsüzleştirelim.',
  ],
  huzur: [
    'Böyle sakin ve dingin günler ruhun en güzel ilacı. Şu anki huzurunu zümrüt yeşiliyle kürene saklayalım mı?',
    'Ne kadar ferah bir his! Acele etmeden bu dinginliğin keyfini çıkar.',
  ],
  ozlem: [
    'Özlem biraz tatlı biraz buruk bir his... Aklına düşen o anıyı benimle paylaşmak istersen dinliyorum.',
    'Bazı insanlar ve anlar uzaklaşsa da içimizde parlamaya devam ediyor. Bugüne derin bir mavi yakışır gibi.',
  ],
  memnuniyet: [
    'Kendinle gurur duyabilirsin! Küçük ya da büyük adımlar, günün sonunda çok tatlı bir tatmin bırakıyor.',
    'Verimli ve dengeli bir gün olmuş. Sıcak kehribar tonlarıyla bugünü kaydedelim mi?',
  ],
  umut: [
    'İçindeki bu taze başlangıç hissine bayıldım! Yarın için aklında neler var?',
    'Umut her zaman en berrak parıltıyı verir. Kürene ışıl ışıl bir turkuaz ekleyebiliriz.',
  ],
  heyecan: [
    'Kalbinin hızlandığını hissedebiliyorum! Seni bu kadar heyecanlandıran detay neydi?',
    'Müthiş bir kıpırtı var bugün! Bu canlı enerjiyi mor-pembe bir küreye dönüştürelim mi?',
  ],
  minnet: [
    'İyi ki dedirten anları fark etmek çok kıymetli. Bu güzel hissi bugünün küresine mühürleyelim.',
    'Minnetle biten günler kalbi hep hafifletir. Paylaştığın için teşekkürler!',
  ],
  kaygi: [
    'Zihnin bugün biraz fazla kalabalık gibi... İstersen önce birkaç derin nefes alalım, sonra tek tek bakalım.',
    'Bu baskıyı tek başına taşımak zorunda değilsin. Buraya yazdıkça yükün biraz hafifledi mi?',
  ],
  huzun: [
    'Bugün biraz ağır geçmiş, yanındayım. Her gün parlak olmak zorunda değil; hüzünlü küreler de hikayemizin parçası.',
    'İçini döktüğün için teşekkür ederim. Kendine karşı bugün ekstra nazik ol olur mu?',
  ],
  yorgunluk: [
    'Bugün epey yorulmuşsun gibi görünüyor. Su içmeyi ve biraz erken dinlenmeyi unutma olur mu?',
    'Bazen hiçbir şey yapmadan sadece durmak gerekir. Bugünün küresini saklayıp dinlenmeye çekilelim mi?',
  ],
  ofke: [
    'Sinirlenmekte haklı olabilirsin, içindekini burada özgürce bırakabilirsin. Seni en çok ne gerdi?',
    'Böyle anlarda içindeki ateşi dışa vurmak rahatlatır. İstersen biraz sakinleşmek için nefes modunu da açabiliriz.',
  ],
};

const GENERIC_LOCAL_REPLIES = [
  'Seni dinliyorum... Bugün aklında en çok hangi an kaldı?',
  'Anlattıkların bana bugünün rengini fısıldıyor. İstersen birkaç duygu seçip küreni boyamaya geçelim.',
  'Harika bir paylaşım! Bugünü tek bir renge boyasan hangi tonu seçerdin?',
  'Paylaştığın için teşekkürler. Su içmeyi ve biraz mola vermeyi unutma, olur mu?',
];

export function detectEmotionsLocally(text: string): EmotionWeight[] {
  const lower = text.toLocaleLowerCase('tr-TR');
  const scores: Partial<Record<EmotionId, number>> = {};

  for (const emo of EMOTIONS) {
    let score = 0;
    for (const kw of emo.keywords) {
      if (lower.includes(kw)) {
        score += 25;
      }
    }
    if (score > 0) {
      scores[emo.id] = score;
    }
  }

  const entries = Object.entries(scores) as [EmotionId, number][];
  if (entries.length === 0) return [];

  const top = entries
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, score]) => ({ id, percent: score }));

  return normalizeWeights(top);
}

export async function askLumaCompanion(
  userText: string,
  history: ChatMessage[],
  geminiApiKey?: string,
  geminiModel = 'gemini-2.5-flash'
): Promise<CompanionReply> {
  const combinedUserText = [
    ...history.filter((m) => m.sender === 'user').map((m) => m.text),
    userText,
  ].join(' ');
  const localDetected = detectEmotionsLocally(combinedUserText);

  if (geminiApiKey && geminiApiKey.trim().length > 10) {
    try {
      const modelId = geminiModel.trim() || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelId
      )}:generateContent?key=${encodeURIComponent(geminiApiKey.trim())}`;

      const emotionListStr = EMOTIONS.map((e) => `${e.id} (${e.label})`).join(', ');
      const systemPrompt = `Sen Luma adında, Ters Yüz (Inside Out) anı küreleri uygulamasındaki sevimli, sıcak, empatik ve şiirsel bir kedi asistansın.
Kullanıcıyla tamamen doğal, samimi Türkçe konuş. Kısa ve kalbe dokunan yanıtlar ver (1-3 cümle).
Kullanıcının mesajlarından baskın 1-3 duyguyu şu listeden seç: ${emotionListStr}.
MUTLAKA sadece şu JSON formatında yanıt ver:
{"reply":"Türkçe sıcak yanıtın","emotions":[{"id":"huzur","percent":60},{"id":"sevgi","percent":40}]}`;

      const recentHistory = history.slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            ...recentHistory,
            { role: 'user', parts: [{ text: userText }] },
          ],
          generationConfig: {
            temperature: 0.75,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!res.ok) {
        throw new Error(`API ${res.status}`);
      }

      const data = await res.json();
      const rawText: string =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      const parsed = JSON.parse(rawText);

      const validEmotions: EmotionWeight[] = Array.isArray(parsed.emotions)
        ? parsed.emotions
            .filter((e: { id?: string; percent?: number }) => e.id && e.id in EMOTION_MAP && Number(e.percent) > 0)
            .map((e: { id: EmotionId; percent: number }) => ({
              id: e.id,
              percent: Number(e.percent),
            }))
        : [];

      return {
        reply: typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : 'Paylaştığın için teşekkür ederim, bugünün renkleri çok özel görünüyor.',
        suggestedEmotions:
          validEmotions.length > 0 ? normalizeWeights(validEmotions) : localDetected,
        source: 'gemini',
      };
    } catch (err) {
      // Graceful fallback to local smart companion
      const fallback = buildLocalReply(userText, localDetected);
      return {
        ...fallback,
        errorNotice: `Gemini bağlantısı kurulamadı (${err instanceof Error ? err.message : 'hata'}), yerel asistan yanıtladı.`,
      };
    }
  }

  return buildLocalReply(userText, localDetected);
}

function buildLocalReply(
  userText: string,
  detected: EmotionWeight[]
): CompanionReply {
  if (detected.length > 0) {
    const dominant = detected[0].id;
    const list = LOCAL_RESPONSES[dominant];
    const reply = list[userText.length % list.length];
    return {
      reply,
      suggestedEmotions: detected,
      source: 'local',
    };
  }

  const lower = userText.toLocaleLowerCase('tr-TR');
  if (lower.includes('merhaba') || lower.includes('selam') || lower.includes('hey') || lower.includes('luma')) {
    return {
      reply: 'Selam! Seni görmek çok güzel. Bugün neler yaşadın, kalbinden neler geçti?',
      suggestedEmotions: [],
      source: 'local',
    };
  }

  const reply = GENERIC_LOCAL_REPLIES[userText.length % GENERIC_LOCAL_REPLIES.length];
  return {
    reply,
    suggestedEmotions: [],
    source: 'local',
  };
}
