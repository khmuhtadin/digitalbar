// Satu tempat untuk semua link & teks yang mungkin berubah.
export const SITE = {
  name: 'digitalbar',
  code: 'DGB',
  url: 'https://digitalbar.khaisa.studio',
  // Halaman form di situs ini. Isinya dikirim ke webhook n8n di bawah.
  formUrl: '/daftar',
  // Webhook di workflow n8n "Kartu Member: Pendaftaran & Verifikasi".
  webhookUrl: 'https://n8n.atlr.dev/webhook/daftar-member-web',
  // Cadangan kalau webhook tidak bisa dihubungi: form bawaan n8n.
  fallbackFormUrl: 'https://n8n.atlr.dev/form/daftar-member',
  tagline: 'Wadah buat orang-orang se-Kalimantan Barat yang suka dunia digital: ngobrol, belajar, dan berkarya bareng.',
};

export type TierKey = 'diamond' | 'ruby' | 'sapphire' | 'emerald' | 'quartz';

export interface Tier {
  key: TierKey;
  name: string;
  rarity: string;
  glyph: string | null;
  range: string;
  color: string;
  ink: string;
  pal: [string, string, string, string];
  foil: string;
  shine: number;
  blurb: string;
}

const HOLO_STRONG = 'linear-gradient(115deg, #ff9ad5 0%, #9af7ff 16%, #ffffff 26%, #b4ff9a 38%, #fff59a 52%, #c49aff 66%, #9af7ff 82%, #ff9ad5 100%)';
const RUBYF = 'linear-gradient(115deg, #000 0%, #ff4d6d 20%, #ffd166 34%, #ff8fa3 48%, #c9184a 62%, #000 80%, #ff4d6d 100%)';
const SAPPHF = 'linear-gradient(115deg, #000 0%, #9cc3ff 20%, #3a6df0 36%, #ffffff 50%, #7aa7ff 64%, #000 80%, #cfe0ff 100%)';
const EMERF = 'linear-gradient(115deg, #000 0%, #8affc1 22%, #1fbf6a 40%, #eafff3 52%, #49e08f 66%, #000 82%, #8affc1 100%)';
const HOLO = 'linear-gradient(115deg, #ff7ac6 0%, #7af0ff 20%, #8bff9d 40%, #fff27a 60%, #b67aff 80%, #ff7ac6 100%)';

// Urutan: paling langka → paling mahal → biasa. Ambang harus sama dengan node "Hitung Tier & Kode" di n8n.
export const TIERS: Tier[] = [
  { key: 'ruby', name: 'Ruby', rarity: 'Legendary', glyph: '✦', range: '001–010', color: '#e0314f', ink: '#b01e3c', pal: ['#3d0613', '#9e1230', '#e8384f', '#ffc2cb'], foil: RUBYF, shine: 0.8, blurb: 'Batu mulia paling langka di antara kelimanya.' },
  { key: 'emerald', name: 'Emerald', rarity: 'Epic', glyph: '◆', range: '011–050', color: '#1fbf6a', ink: '#11804a', pal: ['#05301c', '#0f7a45', '#2fd17a', '#c0ffdc'], foil: EMERF, shine: 0.65, blurb: 'Emerald berkualitas lebih jarang ditemukan daripada diamond.' },
  { key: 'diamond', name: 'Diamond', rarity: 'Rare', glyph: '●', range: '051–150', color: '#6fa8f5', ink: '#3567b0', pal: ['#1b2442', '#5d86cc', '#bfe0ff', '#ffffff'], foil: HOLO_STRONG, shine: 0.55, blurb: 'Paling dikenal dan paling mahal di pasaran.' },
  { key: 'sapphire', name: 'Sapphire', rarity: 'Uncommon', glyph: '▲', range: '151–500', color: '#2f6bff', ink: '#2450c4', pal: ['#0a1a4f', '#1d4cc0', '#4f8dff', '#c4dbff'], foil: SAPPHF, shine: 0.4, blurb: 'Kerabat dekat ruby, keras dan tahan lama.' },
  { key: 'quartz', name: 'Quartz', rarity: 'Common', glyph: null, range: '501+', color: '#8b7cf6', ink: '#55534e', pal: ['#272245', '#61569f', '#8b7cf6', '#d5cffc'], foil: HOLO, shine: 0.18, blurb: 'Kristal paling umum, plus stempel cohort per kuartal.' },
];

export const tierByKey = (k: TierKey) => TIERS.find((t) => t.key === k)!;
