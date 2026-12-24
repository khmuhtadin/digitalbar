/* Halaman kartu member digitalbar (/kartu?id=token). Data kartu disisipkan oleh worker situs. */
(function () {
var D = null;
try { D = JSON.parse(document.getElementById('card-data').textContent); } catch (e) {}
if (!D || !D.member_code) {
  document.body.classList.add('missing');
  document.body.innerHTML = '<div class="missing-box"><div class="missing-ico">&#10007;</div><h1>Kartu tidak ditemukan</h1><p>Link ini tidak terdaftar sebagai kartu member. Pastikan kamu membuka link dari email atau WhatsApp resmi digitalbar.</p><a href="/">Ke beranda digitalbar</a></div>';
  return;
}
if (/[?&]baru=1/.test(location.search)) {
  var wb = document.getElementById('welcome');
  if (wb) { wb.hidden = false; var wc = document.getElementById('welcomeCode'); if (wc) wc.textContent = 'Terverifikasi · ' + D.member_code; }
  try { history.replaceState(null, '', location.pathname + '?id=' + encodeURIComponent(D.token)); } catch (e) {}
}
var ACCENTS = { 'Ungu Nebula': '#8b7cf6', 'Biru Samudra': '#38bdf8', 'Hijau Aurora': '#34d399', 'Oranye Senja': '#fb923c' };
var HOLO_STRONG = 'linear-gradient(115deg, #ff9ad5 0%, #9af7ff 16%, #ffffff 26%, #b4ff9a 38%, #fff59a 52%, #c49aff 66%, #9af7ff 82%, #ff9ad5 100%)';
var RUBYF = 'linear-gradient(115deg, #000 0%, #ff4d6d 20%, #ffd166 34%, #ff8fa3 48%, #c9184a 62%, #000 80%, #ff4d6d 100%)';
var SAPPHF = 'linear-gradient(115deg, #000 0%, #9cc3ff 20%, #3a6df0 36%, #ffffff 50%, #7aa7ff 64%, #000 80%, #cfe0ff 100%)';
var EMERF = 'linear-gradient(115deg, #000 0%, #8affc1 22%, #1fbf6a 40%, #eafff3 52%, #49e08f 66%, #000 82%, #8affc1 100%)';
var HOLO = 'linear-gradient(115deg, #ff7ac6 0%, #7af0ff 20%, #8bff9d 40%, #fff27a 60%, #b67aff 80%, #ff7ac6 100%)';
var TIERS = {
'Ruby':     { key: 'ruby',     rarity: 'Legendary', glyph: '✦', range: '001–005', color: '#e0314f', ink: '#b01e3c', foil: RUBYF,  shine: .8,  pal: ['#3d0613', '#9e1230', '#e8384f', '#ffc2cb'] },
'Emerald':  { key: 'emerald',  rarity: 'Epic',      glyph: '◆', range: '006–050', color: '#1fbf6a', ink: '#11804a', foil: EMERF,  shine: .65, pal: ['#05301c', '#0f7a45', '#2fd17a', '#c0ffdc'] },
'Diamond':  { key: 'diamond',  rarity: 'Rare',      glyph: '●', range: '051–150', color: '#6fa8f5', ink: '#3567b0', foil: HOLO_STRONG, shine: .55, pal: ['#1b2442', '#5d86cc', '#bfe0ff', '#ffffff'] },
'Sapphire': { key: 'sapphire', rarity: 'Uncommon',  glyph: '▲', range: '151–500', color: '#2f6bff', ink: '#2450c4', foil: SAPPHF, shine: .4,  pal: ['#0a1a4f', '#1d4cc0', '#4f8dff', '#c4dbff'] },
'Quartz':   { key: 'quartz',   rarity: 'Common',    glyph: null,     range: null,           color: null,      ink: null,      foil: HOLO,   shine: .18, pal: null }
};
var STAMP_LABELS = {
meetup: ['HADIR', 'MEETUP'], referral: ['AJAK 3', 'TEMAN'], hired: ['GOT', 'HIRED'], partner: ['HIRING', 'PARTNER'],
speaker: ['TAMPIL', 'SPEAKER'], mentor: ['MENTOR', 'KOMUNITAS'], volunteer: ['TIM', 'VOLUNTEER'], ajak: ['AJAK', 'TEMAN'], karya: ['RILIS', 'KARYA']
};
var ROLE_SHORT = [['Networking', 'NET'], ['konten', 'MAKE'], ['produk', 'BUILD'], ['Jualan', 'SELL'], ['Pencari kerja', 'SEEK'], ['Rekruter', 'HIRE'], ['Freelance', 'FREE']];
var accent = ACCENTS[D.card_color] || '#8b7cf6';
var T = TIERS[D.tier] || TIERS['Quartz'];
var tierColor = T.color || accent;
var root = document.documentElement.style;
root.setProperty('--accent', accent);
root.setProperty('--tier', tierColor);
var card = document.getElementById('card');
card.style.setProperty('--foil', T.foil);
card.style.setProperty('--shine-op', T.shine);
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function pad(n) { n = String(n || 0); while (n.length < 4) n = '0' + n; return n; }
var joined = D.joined_at ? new Date(D.joined_at) : new Date();
var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
var quarter = 'Q' + (Math.floor(joined.getMonth() / 3) + 1);
$('community').textContent = D.community; $('community2').textContent = D.community;
$('no').textContent = 'No. ' + pad(D.member_no); $('no2').textContent = 'No. ' + pad(D.member_no);
$('name').textContent = D.card_name;
$('tier').textContent = T.key === 'quartz' ? 'Quartz · Common · ' + joined.getFullYear() + ' ' + quarter : D.tier + ' · ' + T.rarity;
$('footCode').textContent = D.member_code;
$('joined').textContent = joined.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
$('code').textContent = D.member_code;
$('artTag').textContent = T.rarity.toUpperCase() + ' · ' + (T.range ? 'NO. ' + T.range : 'COHORT ' + joined.getFullYear() + ' ' + quarter);
var rows = [['Tier', D.tier + ' · ' + T.rarity], ['Minat', (function (p) { return p.length > 1 ? p[0] + ' +' + (p.length - 1) : D.roles; })(String(D.roles || '').split(/,\s*/).filter(Boolean))], ['Profesi', D.field], ['Pengalaman', D.experience], ['Asal daerah', D.city]];
$('rows').innerHTML = rows.filter(function (r) { return r[1]; }).map(function (r) {
return '<div><span>' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span></div>';
}).join('');
var nameEl = $('name'), fs = 42;
while (nameEl.scrollWidth > nameEl.clientWidth && fs > 24) { fs -= 2; nameEl.style.fontSize = fs + 'px'; }
var sid = 0;
function stamp(top, center, bottom, color, opts) {
opts = opts || {}; sid += 1;
var id = 'arc' + sid, rot = opts.rot || 0, cs = center.length > 3 ? 15 : 22;
return '<svg viewBox="0 0 100 100" style="transform:rotate(' + rot + 'deg);opacity:' + (opts.op || .9) + '">' +
'<defs><path id="' + id + 't" d="M 18 50 A 32 32 0 0 1 82 50"/><path id="' + id + 'b" d="M 12 50 A 38 38 0 0 0 88 50"/></defs>' +
'<circle cx="50" cy="50" r="46" fill="none" stroke="' + color + '" stroke-width="2.5"/>' +
'<circle cx="50" cy="50" r="40" fill="none" stroke="' + color + '" stroke-width="1"' + (opts.dash ? ' stroke-dasharray="2 2.5"' : '') + '/>' +
'<text font-family="Space Grotesk, sans-serif" font-size="9" font-weight="700" letter-spacing="1.6" fill="' + color + '" text-anchor="middle"><textPath href="#' + id + 't" startOffset="50%">' + esc(top) + '</textPath></text>' +
'<text font-family="Space Grotesk, sans-serif" font-size="8.5" font-weight="700" letter-spacing="1.4" fill="' + color + '" text-anchor="middle"><textPath href="#' + id + 'b" startOffset="50%">' + esc(bottom) + '</textPath></text>' +
'<text x="50" y="' + (50 + cs * .36) + '" font-family="JetBrains Mono, monospace" font-size="' + cs + '" font-weight="600" fill="' + color + '" text-anchor="middle">' + esc(center) + '</text>' +
'</svg>';
}
var html = '';
if (T.glyph) html += stamp(D.tier.toUpperCase(), T.glyph, T.rarity.toUpperCase(), T.ink, { rot: -8 });
else html += stamp('COHORT', quarter, String(joined.getFullYear()), '#55534e', { rot: -8, dash: true });
html += stamp('JOINED', MONTHS[joined.getMonth()], String(joined.getFullYear()), '#2b2b2f', { rot: 6 });
var role = ROLE_SHORT.filter(function (r) { return (D.roles || '').indexOf(r[0]) > -1; })[0];
if (role) html += stamp('ROLE', role[1], 'MEMBER', accent, { rot: -4, dash: true });
String(D.stamps || '').split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean).slice(0, Math.max(0, 4 - (role ? 3 : 2))).forEach(function (s, i) {
var base = s.split('-')[0], num = s.split('-')[1];
var lbl = STAMP_LABELS[base] || [base.toUpperCase(), 'STAMP'];
html += stamp(lbl[0], num ? (base === 'ajak' ? '×' + num : '#' + num) : '★', lbl[1], ['#b4472f', '#2f6db4', '#3b8a4f'][i % 3], { rot: (i % 2 ? 9 : -10), op: .85 });
});
$('stamps').innerHTML = html;
function hashStr(s) { var h = 1779033703 ^ s.length; for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function shades(c) { var h = hex(c); return [mix(h, [0, 0, 0], .72), mix(h, [0, 0, 0], .3), h, mix(h, [255, 255, 255], .62)]; }
function gemFacets(key, R) {
var L = [-.6, -.8], F = [];
function ring(outer, ks, tableB) {
var prev = outer;
ks.forEach(function (k) {
var inner = outer.map(function (p) { return [p[0] * k, p[1] * k]; });
for (var i = 0; i < prev.length; i++) {
var j = (i + 1) % prev.length, mx = (prev[i][0] + prev[j][0]) / 2, my = (prev[i][1] + prev[j][1]) / 2, ml = Math.sqrt(mx * mx + my * my) || 1;
var b = .42 + .5 * ((mx / ml) * L[0] + (my / ml) * L[1]) + (R() - .5) * .1;
F.push({ pts: [prev[i], prev[j], inner[j], inner[i]], b: Math.max(.05, Math.min(.98, b)) });
}
prev = inner;
});
F.push({ pts: prev, b: tableB });
}
if (key === 'diamond') {
var o = -.19, tl = [-.45, -.62 + o], tr = [.45, -.62 + o], gl = [-1, -.22 + o], gml = [-.35, -.22 + o], gm = [0, -.22 + o], gmr = [.35, -.22 + o], gr = [1, -.22 + o], c = [0, 1 + o];
F = [{ pts: [tl, tr, gmr, gml], b: .93 }, { pts: [gl, tl, gml], b: .72 }, { pts: [tr, gr, gmr], b: .42 }, { pts: [gl, gml, c], b: .52 }, { pts: [gml, gm, c], b: .86 }, { pts: [gm, gmr, c], b: .3 }, { pts: [gmr, gr, c], b: .12 }];
} else if (key === 'ruby') {
ring([[0, -1], [.8, -.5], [.8, .5], [0, 1], [-.8, .5], [-.8, -.5]], [.55], .8);
} else if (key === 'sapphire') {
var ov = []; for (var i = 0; i < 12; i++) { var t = -Math.PI / 2 + i * Math.PI / 6; ov.push([Math.cos(t) * .74, Math.sin(t)]); }
ring(ov, [.56], .78);
} else if (key === 'emerald') {
ring([[-.5, -1], [.5, -1], [.72, -.78], [.72, .78], [.5, 1], [-.5, 1], [-.72, .78], [-.72, -.78]], [.78, .56], .74);
} else {
var shards = [[.6, -.5 - R() * .2, -.48, .32], [.55, .45 + R() * .2, .46, .36], [1, (R() - .5) * .16, 0, -.04]];
shards.forEach(function (sh) {
var sc = sh[0], ca = Math.cos(sh[1]), sa = Math.sin(sh[1]);
function tf(p) { var x = p[0] * sc, y = p[1] * sc; return [x * ca - y * sa + sh[2], x * sa + y * ca + sh[3]]; }
var tip = [0, -1], sl = [-.32, -.55], sm = [0, -.6], sr = [.32, -.55], bl = [-.32, .9], bm = [0, 1], br = [.32, .9];
F.push({ pts: [sl, sm, bm, bl].map(tf), b: .74 }, { pts: [sm, sr, br, bm].map(tf), b: .32 }, { pts: [tip, sl, sm].map(tf), b: .96 }, { pts: [tip, sm, sr].map(tf), b: .55 });
});
}
return F;
}
(function drawArt() {
var R = rng(hashStr(String(D.token || D.member_code || 'x')));
var W = 152, H = 125, cv = $('art'); cv.width = W; cv.height = H;
var ctx = cv.getContext('2d'), img = ctx.createImageData(W, H);
var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
var pal = (T.pal ? T.pal.map(hex) : shades(accent));
var cx = W / 2 + (R() - .5) * 14, cy = H / 2 + 2, s = H * .36;
var rot = T.key === 'diamond' ? 0 : (R() - .5) * .3, cr = Math.cos(rot), sr = Math.sin(rot);
var off = document.createElement('canvas'); off.width = W; off.height = H;
var o = off.getContext('2d');
gemFacets(T.key, R).forEach(function (f) {
o.beginPath();
f.pts.forEach(function (p, i) { var x = cx + (p[0] * cr - p[1] * sr) * s, y = cy + (p[0] * sr + p[1] * cr) * s; if (i) o.lineTo(x, y); else o.moveTo(x, y); });
o.closePath(); var v = Math.round(f.b * 255); o.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; o.fill();
});
var gd = o.getImageData(0, 0, W, H).data;
function isGem(x, y) { return x >= 0 && y >= 0 && x < W && y < H && gd[(y * W + x) * 4 + 3] > 110; }
var bgDark = hex('#0b0c10'), bgTint = mix(bgDark, pal[1], .35), glowCol = mix(bgTint, pal[2], .45);
var rays = T.key === 'ruby' || T.key === 'emerald', rayOff = R() * 6.28, nRays = 6 + Math.floor(R() * 4);
for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
var i4 = (y * W + x) * 4, th = (BAYER[(y % 4) * 4 + (x % 4)] + .5) / 16, col;
if (isGem(x, y)) {
if (!isGem(x - 1, y) || !isGem(x + 1, y) || !isGem(x, y - 1) || !isGem(x, y + 1)) col = pal[0];
else { var lv = gd[i4] / 255 * 3, base = Math.floor(lv); col = pal[Math.min(3, base + (lv - base > th ? 1 : 0))]; }
} else {
var dx = (x - cx) / W, dy = (y - cy) / H, d = Math.sqrt(dx * dx + dy * dy);
var v = Math.max(0, .42 - d * 1.25) * .55;
if (rays) v += Math.max(0, Math.cos(Math.atan2(y - cy, x - cx) * nRays + rayOff)) * Math.max(0, .5 - d) * .9;
col = v > th ? glowCol : mix(bgDark, bgTint, .35 + .65 * y / H);
if (x % 6 === 0 && y % 6 === 0) col = mix(col, pal[2], .25);
}
img.data[i4] = col[0]; img.data[i4 + 1] = col[1]; img.data[i4 + 2] = col[2]; img.data[i4 + 3] = 255;
}
function px(x, y, c) { if (x < 0 || y < 0 || x >= W || y >= H) return; var j = (y * W + x) * 4; img.data[j] = c[0]; img.data[j + 1] = c[1]; img.data[j + 2] = c[2]; }
var nSp = 7 + Math.floor(R() * 5);
for (var k = 0; k < nSp; k++) {
var sx = Math.floor(R() * W), sy = Math.floor(R() * H), big = R() > .6;
if (isGem(sx, sy)) continue;
px(sx, sy, pal[3]); px(sx - 1, sy, pal[2]); px(sx + 1, sy, pal[2]); px(sx, sy - 1, pal[2]); px(sx, sy + 1, pal[2]);
if (big) { px(sx - 2, sy, pal[1]); px(sx + 2, sy, pal[1]); px(sx, sy - 2, pal[1]); px(sx, sy + 2, pal[1]); }
}
var gx0 = Math.round(cx - s * .35), gy0 = Math.round(cy - s * .55);
for (var g = 0; g < 4; g++) { if (isGem(gx0 + g, gy0 + g)) px(gx0 + g, gy0 + g, [255, 255, 255]); }
ctx.putImageData(img, 0, 0);
window.__GEM = { key: T.key, pal: pal.map(function (c) { return [c[0] / 255, c[1] / 255, c[2] / 255]; }), seed: hashStr(String(D.token || D.member_code || 'x')) };
})();
var pageUrl = location.origin + '/kartu?id=' + encodeURIComponent(D.token);
try {
var qr = qrcode(0, 'M'); qr.addData(pageUrl); qr.make();
$('qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
} catch (err) { }
var flipped = false, moved = false;
function setTilt(clientX, clientY) {
var r = card.getBoundingClientRect();
var px = (clientX - r.left) / r.width, py = (clientY - r.top) / r.height;
px = Math.min(1, Math.max(0, px)); py = Math.min(1, Math.max(0, py));
card.style.setProperty('--ry', ((px - .5) * 22) + 'deg');
card.style.setProperty('--rx', ((.5 - py) * 22) + 'deg');
card.style.setProperty('--px', (px * 100) + '%');
card.style.setProperty('--py', (py * 100) + '%');
card.style.setProperty('--glare', '1');
}
function resetTilt() {
card.classList.remove('tracking');
card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); card.style.setProperty('--glare', '0');
}
card.addEventListener('pointermove', function (e) { card.classList.add('tracking'); setTilt(e.clientX, e.clientY); moved = true; });
card.addEventListener('pointerleave', resetTilt);
card.addEventListener('touchmove', function (e) { var t = e.touches[0]; card.classList.add('tracking'); setTilt(t.clientX, t.clientY); }, { passive: true });
card.addEventListener('touchend', resetTilt);
function flip() { flipped = !flipped; card.classList.remove('tracking'); card.style.setProperty('--flip', flipped ? '180deg' : '0deg'); }
card.addEventListener('click', flip);
var scene = document.querySelector('.scene'), flipBtn = $('flipBtn'), hoverT = 0;
function armFlip(e) { if (e.pointerType === 'mouse' && !hoverT) hoverT = setTimeout(function () { flipBtn.classList.add('show'); }, 900); }
scene.addEventListener('pointerenter', armFlip);
scene.addEventListener('pointermove', armFlip);
scene.addEventListener('pointerleave', function () { clearTimeout(hoverT); hoverT = 0; flipBtn.classList.remove('show'); });
flipBtn.addEventListener('click', function (e) { e.stopPropagation(); flip(); });
var SITE = 'https://digitalbar.id';
var refUrl = SITE + '/gabung?ref=' + encodeURIComponent(D.member_code);
var refCount = Number(D.referral_count || 0), MILES = [1, 3, 5, 10];
var next = MILES.filter(function (m) { return m > refCount; })[0];
$('refLink').value = refUrl.replace('https://', '');
$('inviteText').textContent = refCount
  ? refCount + ' teman sudah bergabung lewat link-mu. ' + (next ? 'Ajak ' + (next - refCount) + ' lagi untuk stempel AJAK ' + next + ' TEMAN.' : 'Semua stempel ajakan sudah kamu kumpulkan!')
  : 'Bagikan link-mu. Tiap teman yang bergabung lewat link ini menambah stempel di kartumu.';
$('barFill').style.width = Math.min(100, refCount / 10 * 100) + '%';
$('miles').innerHTML = MILES.map(function (m) { return '<span class="' + (refCount >= m ? 'on' : '') + '">' + (refCount >= m ? '&#10003;' : '&#9675;') + ' ' + m + ' teman</span>'; }).join('');
function shareInvite() {
  var text = 'Yuk gabung digitalbar, komunitas warga digital Kalimantan Barat. Daftar lewat link ini ya:';
  if (navigator.share) { navigator.share({ title: 'Gabung digitalbar', text: text, url: refUrl }).catch(function () {}); }
  else if (navigator.clipboard) { navigator.clipboard.writeText(text + ' ' + refUrl).then(function () { toast('Link ajakan disalin'); }); }
}
if (D.profile_url) {
  try {
    var profile = new URL(D.profile_url);
    if (profile.protocol === 'http:' || profile.protocol === 'https:') {
      $('profileLink').href = profile.href;
      $('profileLink').textContent = '↗ ' + profile.hostname;
      $('profileLink').hidden = false;
    }
  } catch (e) {}
}
$('btnEvent').href = '/event?k=' + encodeURIComponent(D.token);
$('btnInvite').addEventListener('click', shareInvite);
$('refLink').addEventListener('focus', function () { this.select(); });
function toast(msg) { var el = $('toast'); el.textContent = msg; el.classList.add('show'); setTimeout(function () { el.classList.remove('show'); }, 2200); }
$('btnSave').addEventListener('click', function () {
if (!window.htmlToImage) { toast('Fitur simpan belum siap, coba lagi'); return; }
var node = $('front');
var opts = { pixelRatio: 3, cacheBust: true, style: { transform: 'none' } };
window.htmlToImage.toPng(node, opts).catch(function () {
opts.skipFonts = true; return window.htmlToImage.toPng(node, opts);
}).then(function (url) {
var a = document.createElement('a'); a.href = url; a.download = 'kartu-member-' + pad(D.member_no) + '.png'; a.click();
toast('Kartu tersimpan');
}).catch(function () { toast('Gagal menyimpan. Coba screenshot ya'); });
});
$('btnShare').addEventListener('click', function () {
var text = 'Aku member #' + pad(D.member_no) + ' di ' + D.community + ', komunitas warga digital Kalimantan Barat. Gabung juga lewat link-ku: ' + refUrl;
if (navigator.share) { navigator.share({ title: document.title, text: text, url: pageUrl }).catch(function () {}); }
else if (navigator.clipboard) { navigator.clipboard.writeText(text + ' · Kartuku: ' + pageUrl).then(function () { toast('Teks & link disalin'); }); }
});
})();

/* Permata 3D bergerak (three.js), menggantikan gambar statis bila WebGL tersedia. */
var GEM_FRAG = "precision highp float;\nuniform sampler2D tScene;\nuniform vec3 p0; uniform vec3 p1; uniform vec3 p2; uniform vec3 p3;\nuniform vec2 res; uniform float time; uniform float rays; uniform float seed;\nvarying vec2 vUv;\n\nfloat bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }\nfloat bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }\nfloat hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + seed) * 43758.5453); }\nvec3 pal(float i) { return i < 0.5 ? p0 : i < 1.5 ? p1 : i < 2.5 ? p2 : p3; }\n\nvoid main() {\n  vec2 px = floor(gl_FragCoord.xy);\n  vec2 texel = 1.0 / res;\n  float th = bayer4(px) + 0.5 / 16.0;\n  vec4 s = texture2D(tScene, vUv);\n  vec3 col;\n  if (s.a > 0.5) {\n    float edge = min(min(texture2D(tScene, vUv + vec2(texel.x, 0.0)).a, texture2D(tScene, vUv - vec2(texel.x, 0.0)).a),\n                     min(texture2D(tScene, vUv + vec2(0.0, texel.y)).a, texture2D(tScene, vUv - vec2(0.0, texel.y)).a));\n    if (edge < 0.5) { col = p0; }\n    else {\n      float lum = pow(clamp(dot(s.rgb, vec3(0.299, 0.587, 0.114)), 0.0, 1.0), 0.75);\n      float lv = lum * 3.0; float b = floor(lv);\n      col = pal(min(3.0, b + (fract(lv) > th ? 1.0 : 0.0)));\n    }\n  } else {\n    vec2 uv = px / res;\n    vec2 d2 = uv - vec2(0.5, 0.52);\n    float d = length(d2);\n    vec3 bgDark = vec3(0.043, 0.047, 0.063);\n    vec3 bgTint = mix(bgDark, p1, 0.35);\n    vec3 glow = mix(bgTint, p2, 0.45);\n    float v = max(0.0, 0.42 - d * 1.25) * 0.55;\n    v += rays * max(0.0, cos(atan(d2.y, d2.x) * 7.0 + time * 0.35 + seed)) * max(0.0, 0.5 - d) * 0.9;\n    col = v > th ? glow : mix(bgDark, bgTint, 0.35 + 0.65 * (1.0 - uv.y));\n    if (mod(px.x, 6.0) < 0.5 && mod(px.y, 6.0) < 0.5) col = mix(col, p2, 0.25);\n    // Kilau bintang yang berkedip\n    vec2 cell = floor(px / 14.0);\n    float h = hash(cell);\n    if (h > 0.82) {\n      vec2 c = cell * 14.0 + 3.0 + floor(vec2(hash(cell + 7.1), hash(cell + 3.7)) * 8.0);\n      vec2 o = abs(px - c);\n      float tw = sin(time * 2.2 + h * 40.0);\n      if (tw > -0.2) {\n        if (o.x < 0.5 && o.y < 0.5) col = p3;\n        else if (o.x + o.y < 1.5) col = p2;\n        else if (tw > 0.6 && ((o.x < 0.5 && o.y < 2.5) || (o.y < 0.5 && o.x < 2.5))) col = p1;\n      }\n    }\n  }\n  gl_FragColor = vec4(col, 1.0);\n}";
(async function () {
var G = window.__GEM;
if (G && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
try {
var THREE = await import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js');
var W = 152, H = 125, cv = document.getElementById('art3d');
var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
var rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
var scene = new THREE.Scene();
var camera = new THREE.PerspectiveCamera(32, W / H, 0.1, 20);
camera.position.set(0, 0.55, 4.1); camera.lookAt(0, 0, 0);
scene.add(new THREE.AmbientLight(0xffffff, 0.35));
var key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-2, 3, 3); scene.add(key);
var rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(3, -1, -2); scene.add(rim);
var mat = new THREE.MeshPhongMaterial({ color: 0xffffff, flatShading: true, shininess: 90, specular: 0xffffff });
function lathe(pr, seg) { return new THREE.LatheGeometry(pr.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg); }
var g = new THREE.Group(), m;
if (G.key === 'diamond') { m = new THREE.Mesh(lathe([[0, -0.95], [1, 0.12], [0.98, 0.24], [0.58, 0.5], [0, 0.5]], 8), mat); m.position.y = 0.2; g.add(m); }
else if (G.key === 'ruby') { m = new THREE.Mesh(lathe([[0, -0.8], [0.88, -0.05], [0.88, 0.12], [0.5, 0.42], [0, 0.42]], 6), mat); m.position.y = 0.15; g.add(m); }
else if (G.key === 'sapphire') { m = new THREE.Mesh(lathe([[0, -0.75], [0.85, -0.02], [0.85, 0.1], [0.48, 0.38], [0, 0.38]], 12), mat); m.scale.set(0.78, 1, 1.05); m.position.y = 0.12; g.add(m); }
else if (G.key === 'emerald') { m = new THREE.Mesh(lathe([[0, -0.55], [0.55, -0.32], [0.92, 0], [0.92, 0.14], [0.7, 0.34], [0, 0.34]], 8), mat); m.rotation.y = Math.PI / 8; m.scale.set(0.75, 1.15, 1.15); g.add(m); }
else {
  var crystal = function (h, r) { var c = new THREE.Group(); var body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6), mat); var tip = new THREE.Mesh(new THREE.ConeGeometry(r, r * 1.6, 6), mat); tip.position.y = h / 2 + r * 0.8; c.add(body, tip); return c; };
  var a = crystal(1.0, 0.26); a.position.set(0, -0.05, 0);
  var b = crystal(0.62, 0.2); b.position.set(-0.42, -0.25, 0.1); b.rotation.z = 0.5;
  var c3 = crystal(0.55, 0.18); c3.position.set(0.4, -0.28, -0.05); c3.rotation.z = -0.45;
  g.add(a, b, c3);
}
scene.add(g);
var V = function (p) { return new THREE.Vector3(p[0], p[1], p[2]); };
var post = new THREE.ShaderMaterial({
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: GEM_FRAG,
  uniforms: { tScene: { value: rt.texture }, p0: { value: V(G.pal[0]) }, p1: { value: V(G.pal[1]) }, p2: { value: V(G.pal[2]) }, p3: { value: V(G.pal[3]) },
    res: { value: new THREE.Vector2(W, H) }, time: { value: 0 }, rays: { value: (G.key === 'ruby' || G.key === 'emerald') ? 1 : 0 }, seed: { value: (G.seed % 1000) / 100 } }
});
var postScene = new THREE.Scene(); postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
var postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
var phase = (G.seed % 628) / 100, last = 0, visible = true;
function frame(now) {
  var t = now / 1000;
  g.rotation.y = phase + t * 0.7; g.rotation.x = 0.28 + Math.sin(t * 0.9 + phase) * 0.06; g.position.y = Math.sin(t * 1.4 + phase) * 0.05;
  post.uniforms.time.value = t;
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
}
function loop(now) { requestAnimationFrame(loop); if (!visible || now - last < 1000 / 24) return; last = now; frame(now); }
frame(performance.now());
document.getElementById('artBox').classList.add('live');
requestAnimationFrame(loop);
new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cv);
} catch (err) { /* tetap pakai gambar statis */ }
}
})();
