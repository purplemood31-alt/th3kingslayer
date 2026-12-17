/* =========================================================
   CONFIGURATION: edit these values. NEVER put API keys,
   secrets or wallet credentials in this file.
   ========================================================= */
const CONFIG = {
  streamerName: 'Th3KingSlayer',
  // Personal Binance Pay request link (external info link only, never verified by this site)
  binanceLink: 'https://app.binance.com/uni-qr/request-to-pay?billOrderId=471695457703387136&billType=request_a_payment',
  currency: 'USDT',
  minAmount: 1,
  maxAmount: 1000,
 /* ----------  // YouTube live status. Use a key restricted to the YouTube Data API v3 AND to your site's HTTP referrer.
   //youtubeHandle: 'Th3kingslayer1000',
   //youtubeApiKey: 'bpsk-dcfh-fc11-49hb-7x4p',
  // pollMs: 300000,                       // 5 minutes (each check uses ~2 quota units)
  // Change this object to change the "Currently playing" section.
  // game: {
    name: 'ARC RAIDERS',
    description: 'A third-person co-op extraction shooter: scavenge the surface, outsmart hostile machines and other raiders, and fight your way back home with the loot.',
    image: 'assets/game.jpg'
  }---------- */
};

// Sample data, clearly labelled as such in the UI.
const SAMPLE_SUPPORTERS = [
  { nick: 'NightOwl', amount: 10, msg: 'Great stream yesterday!', date: '2025-01-12' },
  { nick: 'PixelQueen', amount: 5, msg: 'GG, keep going!', date: '2025-01-10' },
  { nick: 'ShadowFox', amount: 20, msg: '', date: '2025-01-08' }
];

const $ = (id) => document.getElementById(id);
const state = { amount: 5, nick: '', msg: '' };

/* ---------- Helpers ---------- */
// Escape text before inserting into HTML (prevents injection).
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => `${Number.isInteger(n) ? n : n.toFixed(2)} ${CONFIG.currency}`;

/* ---------- Navigation ---------- */
function initNav() {
  const burger = $('burger'), menu = $('menu');
  const toggle = (open) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  };
  burger.addEventListener('click', () => toggle(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggle(false)));
  $('year').textContent = new Date().getFullYear();
}

/* ---------- Supporters (sample data) ---------- */
function renderSupporters() {
  $('supporters').innerHTML = SAMPLE_SUPPORTERS.map((s) => `
    <article class="card sup">
      <div class="sup-top"><strong>${esc(s.nick)}</strong><b>${s.amount} ${CONFIG.currency}</b></div>
      <small>${s.date} · DEMO DATA</small>
      ${s.msg ? `<p>"${esc(s.msg)}"</p>` : ''}
    </article>`).join('');
}

/* ---------- Donation form ---------- */
function updateSummary() {
  $('sumNick').textContent = state.nick || '–';
  $('sumAmt').textContent = Number.isFinite(state.amount) ? fmt(state.amount) : '–';
}

function selectPreset(btn) {
  document.querySelectorAll('.amt').forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
  btn.classList.add('active'); btn.setAttribute('aria-pressed', 'true');
  $('custom').value = '';
  state.amount = Number(btn.dataset.amount);
  $('amountErr').textContent = '';
  updateSummary();
}

function validateAmount() {
  const a = state.amount;
  if (!Number.isFinite(a) || a < CONFIG.minAmount || a > CONFIG.maxAmount) {
    $('amountErr').textContent = `Enter an amount between ${CONFIG.minAmount} and ${CONFIG.maxAmount} ${CONFIG.currency}.`;
    return false;
  }
  $('amountErr').textContent = '';
  return true;
}

function validateNick() {
  const ok = /^[\p{L}\p{N}_\- ]{3,24}$/u.test(state.nick.trim());
  $('nickErr').textContent = ok ? '' : 'Use 3–24 letters, numbers, spaces, - or _.';
  return ok;
}

function initForm() {
  document.querySelectorAll('.amt').forEach((b) => b.addEventListener('click', () => selectPreset(b)));
  $('custom').addEventListener('input', (e) => {
    document.querySelectorAll('.amt').forEach((b) => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
    state.amount = e.target.value === '' ? NaN : Math.round(parseFloat(e.target.value) * 100) / 100;
    if (e.target.value !== '') validateAmount();
    updateSummary();
  });
  $('nick').addEventListener('input', (e) => { state.nick = e.target.value; updateSummary(); if (state.nick) validateNick(); });
  $('msg').addEventListener('input', (e) => { state.msg = e.target.value; $('msgCount').textContent = e.target.value.length; });
  $('donationForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateAmount() & validateNick()) openPayment(); // single & runs both validators
  });
  updateSummary();
}

/* ---------- Payment modal ---------- */
let lastFocus = null;

function openPayment() {
  lastFocus = document.activeElement;
  $('mNick').textContent = state.nick.trim();
  $('mAmt').textContent = fmt(state.amount);
  $('payInfo').textContent = CONFIG.binanceLink;
  $('payLink').href = CONFIG.binanceLink;
  $('payModal').hidden = false;
  $('closeModal').focus();
}

function closePayment() {
  $('payModal').hidden = true;
  if (lastFocus) lastFocus.focus();
}

async function copyInfo() {
  const btn = $('copyBtn'), text = $('payInfo').textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied!'; }
  catch { btn.textContent = 'Press Ctrl+C'; window.getSelection().selectAllChildren($('payInfo')); }
  setTimeout(() => { btn.innerHTML = '<i class="fa-regular fa-copy"></i> Copy'; }, 1800);
}

function initModals() {
  $('closeModal').addEventListener('click', closePayment);
  $('copyBtn').addEventListener('click', copyInfo);
  $('payModal').addEventListener('click', (e) => { if (e.target.id === 'payModal') closePayment(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('payModal').hidden) closePayment(); });
}

/* ---------- Current game ---------- */
function renderGame() {
  const g = CONFIG.game;
  $('gameName').textContent = g.name;
  $('gameDesc').textContent = g.description;
  $('gameImg').src = g.image;
  $('gameImg').alt = g.name + ' artwork';
}

/* ---------- Live status (official YouTube Data API v3) ---------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } }
};
const yt = async (path) => {
  const r = await fetch(`https://www.googleapis.com/youtube/v3/${path}&key=${encodeURIComponent(CONFIG.youtubeApiKey)}`);
  if (!r.ok) throw new Error('YouTube API ' + r.status);
  return r.json();
};

function setStatus(mode, videoId, stale) {
  const el = $('liveStatus');
  el.className = 'live ' + (mode === 'live' ? 'on' : mode === 'offline' ? 'off' : 'unk');
  const label = { live: 'LIVE', offline: 'OFFLINE', unk: 'STATUS UNAVAILABLE' }[mode];
  $('liveText').textContent = label + (stale && mode !== 'unk' ? ' (last known)' : '');
  const btn = $('watchLive');
  btn.hidden = mode !== 'live';
  if (mode === 'live' && videoId) btn.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(videoId);
}

async function checkLive() {
  if (!/^AIza/.test(CONFIG.youtubeApiKey)) { setStatus('unk'); return; }   // not configured: never simulate
  try {
    let id = store.get('yt_channel_id');
    if (!id) {
      const c = await yt('channels?part=id&forHandle=' + encodeURIComponent(CONFIG.youtubeHandle));
      id = c.items && c.items[0] && c.items[0].id;
      if (!id) throw new Error('Channel not found');
      store.set('yt_channel_id', id);
    }
    // Uploads playlist (1 quota unit) is far cheaper than search.list (100 units)
    const list = await yt('playlistItems?part=contentDetails&maxResults=10&playlistId=UU' + id.slice(2));
    const ids = list.items.map((i) => i.contentDetails.videoId).join(',');
    const v = await yt('videos?part=snippet&id=' + ids);
    const live = v.items.find((i) => i.snippet.liveBroadcastContent === 'live');
    const mode = live ? 'live' : 'offline';
    store.set('yt_last', JSON.stringify({ mode, id: live && live.id }));
    setStatus(mode, live && live.id, false);
  } catch (err) {
    const last = JSON.parse(store.get('yt_last') || 'null');   // fall back to latest known status
    last ? setStatus(last.mode, last.id, true) : setStatus('unk');
  }
}

function initLive() {
  const last = JSON.parse(store.get('yt_last') || 'null');
  if (last) setStatus(last.mode, last.id, true);
  checkLive();
  setInterval(checkLive, CONFIG.pollMs);
}

function initToTop() {
  const b = $('toTop');
  addEventListener('scroll', () => { b.hidden = scrollY < 600; }, { passive: true });
  b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ---------- Background particles ---------- */
function initParticles() {
  const c = $('particles'), ctx = c.getContext('2d');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let w, h, pts = [];
  const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const count = Math.min(70, Math.floor(innerWidth / 18));
  for (let i = 0; i < count; i++) pts.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2 + .5, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, hue: Math.random() > .5 ? '155,92,255' : '34,211,255' });
  (function tick() {
    ctx.clearRect(0, 0, w, h);
    pts.forEach((p) => {
      p.x = (p.x + p.vx + w) % w; p.y = (p.y + p.vy + h) % h;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fillStyle = `rgba(${p.hue},.7)`; ctx.shadowBlur = 8; ctx.shadowColor = `rgb(${p.hue})`; ctx.fill();
    });
    requestAnimationFrame(tick);
  })();
}

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initNav(); renderSupporters(); renderGame(); initForm(); initModals(); initParticles(); initLive(); initToTop();
});
