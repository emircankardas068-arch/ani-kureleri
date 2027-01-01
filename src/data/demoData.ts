import { EmotionId, MemoryOrb } from '../types/memory';
import { getAllDatesOfYear } from '../utils/dates';

interface DemoTemplate {
  emotions: { id: EmotionId; percent: number }[];
  note: string;
  location: string;
}

const SPRING_NOTES: DemoTemplate[] = [
  {
    emotions: [{ id: 'huzur', percent: 62 }, { id: 'umut', percent: 38 }],
    note: 'Sabah pencereyi açınca gelen ılık hava içimi ferahlattı. Kahvemi alıp uzun süre gökyüzünü izledim, yeni planlar için garip bir dinginlik vardı üstümde.',
    location: 'Moda, Kadıköy',
  },
  {
    emotions: [{ id: 'nese', percent: 55 }, { id: 'sevgi', percent: 45 }],
    note: 'Uzun zamandır görmediğim arkadaşlarımla buluştuk. Zaman nasıl geçti anlamadım bile; gülerken gözlerimden yaş geldi. İyi ki hayatımdalar.',
    location: 'Karaköy, İstanbul',
  },
  {
    emotions: [{ id: 'memnuniyet', percent: 65 }, { id: 'minnet', percent: 35 }],
    note: 'Haftalardır ertelediğim işleri nihayet tek seferde toparladım. Akşam yürüyüşünde kulaklığımda sevdiğim şarkıyla eve dönmek çok iyi hissettirdi.',
    location: 'Beşiktaş, İstanbul',
  },
  {
    emotions: [{ id: 'heyecan', percent: 70 }, { id: 'umut', percent: 30 }],
    note: 'Aklıma yepyeni bir fikir geldi ve gece yarısına kadar deftere karaladım. Uzun zamandır bir şey beni bu kadar kıpır kıpır yapmamıştı.',
    location: 'Cihangir, İstanbul',
  },
];

const HEAVY_JULY_NOTES: DemoTemplate[] = [
  {
    emotions: [{ id: 'yorgunluk', percent: 52 }, { id: 'kaygi', percent: 48 }],
    note: 'Uyku düzenim tamamen şaştı. Geceleri tavanı izlerken saatlerin geçişini dinlemek yorucu olmaya başladı. Kendime biraz daha nazik davranmam gerek.',
    location: 'Maslak, Sarıyer',
  },
  {
    emotions: [{ id: 'huzun', percent: 58 }, { id: 'ozlem', percent: 42 }],
    note: 'Herkes kendi hayatını kolayca yönetiyormuş gibi görünürken bazen yetişemediğimi hissediyorum. Eski günlerin sıcaklığını aradım bugün.',
    location: 'Şişli, İstanbul',
  },
  {
    emotions: [{ id: 'ofke', percent: 54 }, { id: 'kaygi', percent: 46 }],
    note: 'Üst üste gelen aksilikler sabrımı zorladı. Derin bir nefes alıp telefonumu uçak moduna aldım; biraz sessizliğe ihtiyacım vardı.',
    location: 'Levent, İstanbul',
  },
  {
    emotions: [{ id: 'yorgunluk', percent: 65 }, { id: 'huzun', percent: 35 }],
    note: 'Sosyal pilim tamamen bitti. Kimseyle konuşmadan sadece yağmur sesi açıp erken uyumak istedim. Yarın daha hafif başlar umarım.',
    location: 'Ev',
  },
];

const AUTUMN_NOTES: DemoTemplate[] = [
  {
    emotions: [{ id: 'huzur', percent: 57 }, { id: 'sevgi', percent: 43 }],
    note: 'Bir evin içindeki sessizliğin bile kendine özgü bir şekli varmış. Eski bir market listesinin kenarındaki el yazısını buldum bugün; küçük şeyler insanı nasıl da ısıtıyor.',
    location: 'Maslak, Sarıyer',
  },
  {
    emotions: [{ id: 'ozlem', percent: 50 }, { id: 'minnet', percent: 50 }],
    note: 'Sonbahar rüzgarı çıkınca eski fotoğraflara daldım. Özlediğim anlar var ama geriye dönüp bakınca ne kadar büyüdüğümü görmek içimi rahatlattı.',
    location: 'Bebek Sahili',
  },
  {
    emotions: [{ id: 'nese', percent: 60 }, { id: 'heyecan', percent: 40 }],
    note: 'Gün batımında sahilde yürürken gökyüzü pembe ve turuncuya boyandı. Telefonu cebime koyup sadece o anın tadını çıkardım.',
    location: 'Caddebostan',
  },
  {
    emotions: [{ id: 'memnuniyet', percent: 55 }, { id: 'huzur', percent: 45 }],
    note: 'Sıcak bir çorba, güzel bir film ve yağmurlu bir akşam. Büyük olaylar olmadı ama günün sonunda kalbimde tatlı bir ağırlıksızlık var.',
    location: 'Kadıköy, İstanbul',
  },
];

const WINTER_NOTES: DemoTemplate[] = [
  {
    emotions: [{ id: 'umut', percent: 56 }, { id: 'nese', percent: 44 }],
    note: 'Yılın son günlerine yaklaşırken tüm anı kürelerime baktım. Zor haftalar da oldu, harika günler de... Hepsi bir araya gelince bambaşka bir renk paleti olmuş.',
    location: 'Nişantaşı, İstanbul',
  },
  {
    emotions: [{ id: 'sevgi', percent: 64 }, { id: 'minnet', percent: 36 }],
    note: 'Soğuk havada sevdiğim insanlarla aynı masada sıcak çay içmek gibisi yok. Bu yıl bana en çok kimlerin yanında huzurlu olduğumu öğretti.',
    location: 'Üsküdar, İstanbul',
  },
  {
    emotions: [{ id: 'huzur', percent: 70 }, { id: 'memnuniyet', percent: 30 }],
    note: 'Kendi kendime kaldığım sakin bir akşam. Defterime yılın en sevdiğim anlarını not aldım, içim hem dingin hem de yeni yıla hazır.',
    location: 'Ev',
  },
];

function seededRand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Generates a rich, believable 2026 memory orb collection (~305 days)
 * just like in the video so the Year Grid, Journal, Calendar, and Physics Pit
 * immediately come alive, while leaving 2027 fresh & empty for the user.
 */
export function generateDemo2026Orbs(): MemoryOrb[] {
  const dates = getAllDatesOfYear(2026);
  const orbs: MemoryOrb[] = [];

  dates.forEach((date, idx) => {
    const month = Number(date.slice(5, 7)); // 1..12
    const r = seededRand(idx + 17);

    // Leave realistic ~15% natural gaps across the year (except Nov 16 and Dec 31 which are iconic!)
    const isPinned = date === '2026-11-16' || date === '2026-12-31' || (month === 7 && idx % 2 === 0);
    if (!isPinned && r < 0.14) return;

    let pool: DemoTemplate[];
    if (month === 7) {
      // Heavy crimson/purple summer slump like in the video's July timeline
      pool = r > 0.85 ? SPRING_NOTES : HEAVY_JULY_NOTES;
    } else if (month >= 3 && month <= 6) {
      pool = r < 0.2 ? HEAVY_JULY_NOTES : SPRING_NOTES;
    } else if (month >= 8 && month <= 11) {
      pool = r < 0.18 ? HEAVY_JULY_NOTES : AUTUMN_NOTES;
    } else {
      pool = r < 0.22 ? AUTUMN_NOTES : WINTER_NOTES;
    }

    const templateIdx = Math.floor(seededRand(idx * 3 + 7) * pool.length);
    let picked = pool[templateIdx];

    if (date === '2026-11-16') {
      picked = AUTUMN_NOTES[0];
    } else if (date === '2026-12-31') {
      picked = {
        emotions: [{ id: 'ozlem', percent: 45 }, { id: 'sevgi', percent: 35 }, { id: 'umut', percent: 20 }],
        note: '2026’nın son anı küresi! İyi geçen haftaları da ağır geçenleri de renklerinden tanıyorum. Yeni yıla umutla ve bütün bu anılarla giriyorum.',
        location: 'İstanbul',
      };
    } else {
      // Slight organic variation in emotion ratios so every orb in the 365 grid looks distinct
      const shift = Math.round((seededRand(idx * 11 + 3) - 0.5) * 18);
      const firstP = Math.min(82, Math.max(28, picked.emotions[0].percent + shift));
      const secondP = 100 - firstP;
      picked = {
        ...picked,
        emotions: [
          { id: picked.emotions[0].id, percent: firstP },
          { id: picked.emotions[1].id, percent: secondP },
        ],
      };
    }

    const ts = new Date(date + 'T21:30:00').getTime();
    orbs.push({
      date,
      emotions: picked.emotions,
      note: picked.note,
      location: picked.location,
      photos: [],
      chat: [
        {
          id: `demo-c1-${date}`,
          sender: 'luma',
          text: 'Bugün nasıl geçti? Anlatmak istersen buradayım.',
          timestamp: ts - 120000,
        },
        {
          id: `demo-c2-${date}`,
          sender: 'user',
          text: picked.note,
          timestamp: ts - 60000,
        },
        {
          id: `demo-c3-${date}`,
          sender: 'luma',
          text: 'Paylaştığın için teşekkürler, bugünün küresini senin için sakladım.',
          timestamp: ts,
        },
      ],
      createdAt: ts,
      updatedAt: ts,
      isDemo: true,
    });
  });

  return orbs;
}
