import jsQR from 'jsqr';
import { drawGem, hashStr } from './gem';
import { COLORS } from './options';
import { TIERS } from './site';

export interface Avatar { inisial: string; warna: string }
export interface Sponsor { nama: string; logo: string; url: string }
export interface EventItem {
  slug: string; title: string; description: string; starts_at: string; ends_at: string;
  type: 'online' | 'offline'; location: string; location_url: string; cover_url: string; speaker: string; sponsors: Sponsor[];
  capacity: number; registered: number; ended: boolean; open: boolean; soon: boolean; full: boolean; avatar: Avatar[];
}
export interface Kartu { token: string; nama?: string; kode?: string }
export interface Hasil { status: 'terdaftar' | 'antre' | 'tutup' | 'bukan_member' | 'event_tidak_ada' | 'belum'; nama: string; kode: string; baru?: boolean; meeting_url?: string }

const TZ = 'Asia/Pontianak';
const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('id-ID', { timeZone: TZ, ...opts }).format(new Date(iso));
export const tanggal = (iso: string) => fmt(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const jam = (iso: string) => fmt(iso, { hour: '2-digit', minute: '2-digit', hour12: false });
export const hari = (iso: string) => fmt(iso, { day: 'numeric' });
export const namaHari = (iso: string) => fmt(iso, { weekday: 'long' });
export const bulan = (iso: string) => fmt(iso, { month: 'short' });
export const waktu = (e: { starts_at: string; ends_at: string }) => {
  if (!e.ends_at) return `${jam(e.starts_at)} WIB`;
  const sama = tanggal(e.starts_at) === tanggal(e.ends_at);
  return `${jam(e.starts_at)} – ${sama ? '' : `${tanggal(e.ends_at)}, `}${jam(e.ends_at)} WIB`;
};

export const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Avatar peserta: inisial di atas warna kartu yang dipilih member.
export function avatarHtml(e: EventItem, maks: number, garis: string) {
  const lain = e.registered - Math.min(maks, e.avatar.length);
  const bulat = `-ml-2 grid size-8 shrink-0 place-items-center rounded-full border-2 ${garis} text-xs font-bold text-ink first:ml-0`;
  return e.avatar.slice(0, maks).map((a) => `<span class="${bulat}" style="background:${COLORS.find((c) => c.name === a.warna)?.hex ?? '#e4e0d5'}">${esc(a.inisial)}</span>`).join('')
    + (lain > 0 && e.avatar.length ? `<span class="${bulat} bg-paper-2">+${lain}</span>` : '');
}

// Sampul: gambar dari pengurus, atau permata pixel yang tetap sama untuk tiap event.
export function pasangSampul(kotak: HTMLElement, e: EventItem) {
  if (e.cover_url) {
    const img = new Image();
    img.src = e.cover_url; img.alt = ''; img.className = 'size-full object-cover';
    kotak.replaceChildren(img);
    return;
  }
  const tier = TIERS[hashStr(e.slug) % TIERS.length];
  const cv = document.createElement('canvas');
  cv.className = 'pixel size-full';
  drawGem(cv, { tier: tier.key, pal: tier.pal, seed: e.slug, w: 120, h: 120 });
  kotak.replaceChildren(cv);
}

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

// Pendaftaran yang sudah ada: status terbaru dan link acara online. Tidak mendaftarkan siapa pun.
export async function cekEvent(slug: string, token: string): Promise<Hasil> {
  const res = await fetch('/api/event/daftar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, token, cek: true }) });
  if (!res.ok) throw new Error(String(res.status));
  const hasil: Hasil = await res.json();
  localStorage.setItem(STATUS, JSON.stringify({ ...semuaStatus(), [slug]: hasil.status === 'terdaftar' || hasil.status === 'antre' ? hasil.status : undefined }));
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
