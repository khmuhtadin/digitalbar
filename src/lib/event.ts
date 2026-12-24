import jsQR from 'jsqr';

export interface EventItem {
  slug: string; title: string; description: string; starts_at: string; ends_at: string;
  location: string; location_url: string; cover_url: string;
  capacity: number; registered: number; ended: boolean; open: boolean; full: boolean;
}
export interface Kartu { token: string; nama?: string; kode?: string }
export interface Hasil { status: 'terdaftar' | 'antre' | 'tutup' | 'bukan_member' | 'event_tidak_ada'; nama: string; kode: string; baru?: boolean }

const TZ = 'Asia/Pontianak';
const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('id-ID', { timeZone: TZ, ...opts }).format(new Date(iso));
export const tanggal = (iso: string) => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const jam = (iso: string) => fmt(iso, { hour: '2-digit', minute: '2-digit', hour12: false });
export const hari = (iso: string) => fmt(iso, { day: 'numeric' });
export const bulan = (iso: string) => fmt(iso, { month: 'short' });
export const waktu = (e: { starts_at: string; ends_at: string }) => {
  if (!e.ends_at) return `${jam(e.starts_at)} WIB`;
  const sama = tanggal(e.starts_at) === tanggal(e.ends_at);
  return `${jam(e.starts_at)} – ${sama ? '' : `${tanggal(e.ends_at)}, `}${jam(e.ends_at)} WIB`;
};

export const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const dataHalaman = <T>(): T => JSON.parse(document.getElementById('event-data')!.textContent!);

// Kartu yang dipakai di perangkat ini, supaya event berikutnya cukup satu ketukan.
const KARTU = 'digitalbar:kartu';
const STATUS = 'digitalbar:event';
export const kartuTersimpan = (): Kartu | null => JSON.parse(localStorage.getItem(KARTU) ?? 'null');
export const simpanKartu = (k: Kartu) => localStorage.setItem(KARTU, JSON.stringify(k));
export const lupakanKartu = () => { localStorage.removeItem(KARTU); localStorage.removeItem(STATUS); };
const semuaStatus = (): Record<string, string> => JSON.parse(localStorage.getItem(STATUS) ?? '{}');
export const statusEvent = (slug: string) => semuaStatus()[slug];

// Dari tombol di halaman kartu: /event?k=<token>. Token langsung dibuang dari alamat.
export function kartuDariAlamat() {
  const url = new URL(location.href);
  const token = url.searchParams.get('k');
  if (!token) return;
  if (kartuTersimpan()?.token !== token) { lupakanKartu(); simpanKartu({ token }); }
  url.searchParams.delete('k');
  history.replaceState(null, '', url);
}

export async function daftarEvent(slug: string, token: string, sumber = 'web'): Promise<Hasil> {
  const res = await fetch('/api/event/daftar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, token, sumber }) });
  if (!res.ok) throw new Error(String(res.status));
  const hasil: Hasil = await res.json();
  if (hasil.status === 'terdaftar' || hasil.status === 'antre') {
    if (kartuTersimpan()?.token !== token) lupakanKartu();
    simpanKartu({ token, nama: hasil.nama, kode: hasil.kode });
    localStorage.setItem(STATUS, JSON.stringify({ ...semuaStatus(), [slug]: hasil.status }));
    if (hasil.baru) (window as any).op?.('track', 'event_terdaftar', { event: slug, status: hasil.status });
  }
  return hasil;
}

// QR kartu berisi https://…/kartu?id=<token>
const tokenDariQr = (teks: string) => teks.match(/\/kartu\/?\?id=([\w-]+)/)?.[1] ?? null;

function bacaQr(sumber: CanvasImageSource, w: number, h: number) {
  const skala = Math.min(1, 1000 / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * skala); c.height = Math.round(h * skala);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(sumber, 0, 0, c.width, c.height);
  return jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data ?? null;
}

export async function scanGambar(file: File) {
  const img = await createImageBitmap(file);
  const teks = bacaQr(img, img.width, img.height);
  return teks && tokenDariQr(teks);
}

// Nyalakan kamera dan panggil onToken tiap kali QR kartu terbaca. Mengembalikan fungsi untuk mematikan.
export async function scanKamera(video: HTMLVideoElement, onToken: (token: string) => void) {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
  video.srcObject = stream;
  await video.play();
  const timer = setInterval(() => {
    if (!video.videoWidth) return;
    const teks = bacaQr(video, video.videoWidth, video.videoHeight);
    const token = teks && tokenDariQr(teks);
    if (token) onToken(token);
  }, 200);
  return () => { clearInterval(timer); stream.getTracks().forEach((t) => t.stop()); video.srcObject = null; };
}
