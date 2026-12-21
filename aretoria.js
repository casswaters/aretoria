/**
 * Aretoria v1 — the enterable portal (lazy-loaded from portal.js on "Enter the Realms").
 * Full-screen overlay #aretoria: cinematic entry over the island shrine, the Axial
 * hub (Welcome to Aretoria), seven realm environments, each hosted by its
 * Guardian (drawn figure, or a portrait from assets/aretoria/guardians/ once one is set),
 * the author's own portraits as virtue advisors, a Hall of Virtues and the Creed.
 * v37: no person is hard-coded. A short first-visit prompt asks what Aretoria should call the visitor (kept in
 * this browser only, changeable from the Hall of Virtues); dialogue fills {name}/{Name} at render time, falling
 * back to "traveler". The guide's name ({guide}) and pictures (GUIDE_ART) are swappable config.
 * All dialogue is scripted (no AI, no network beyond loading images from this site).
 *
 * v25: the opening and closing narration lines stay up for readMs(text) (≈4 s + 60 ms per
 * character) with a "tap to continue" hint; click/tap anywhere, Enter or Space advances,
 * Esc or ✕ leaves at once.
 * v26: painted guardian portraits, Irishnu the Guide portrait, and realm painted backdrops
 * (lazy-loaded; drawn SVG / CSS scenes remain the fallback).
 * v27: Axial hub uses its own painted floating-island backdrop (realms/axial.jpg); the
 * entry cinematic still flies through the shrine photo (SHRINE_IMAGE).
 * v28: responsive art — matchMedia(ART_MOBILE_MQ) picks .../mobile/ portrait JPEGs for
 * realm backdrops, guardian portraits, Irishnu, and the entry shrine; desktop otherwise.
 * v34: Axial arrival — on the first hub entry per session the shrine flare fades into a close view of the
 * plaza (ARRIVAL), Irishnu greets the traveller there, then the camera pulls back to the hub and he shrinks
 * into his card (now bottom-right). Reduced motion: a 300 ms cross-fade, no pan or zoom.
 */
import {
  REALMS, GUIDE, HUB, CREED, OPENING, CLOSING, VIRTUES, SHRINE_IMAGE, HALL_LEAD, CREED_FRAME,
  reflectionKey, isoDate, tokenContext, fillTokens, readMs,
  advisorsFor, advisorDialogue, guardianDialogueFor, advisorTitle, advisorKey, virtueBySlug,
  guardianRole, guardianLine, guardianPortraitPath, irishnuPortraitPath, realmBackdropPath, HUB_ART, IRISHNU_AVATAR,
  mobileArtPath, pickArtPath, ART_MOBILE_MQ, ARRIVAL, arrivalWindow,
  NAME_KEY, NAME_ASKED_KEY, FIRST_VISIT_KEY, REALM_ORDER, NAME_MAX, NAME_FALLBACK, cleanName, nameForms, guideName, guideLabel, GUIDE_ART, GUIDE_KEY, isFamilyGuide
} from './aretoria-data.js?v=61';
import { SCENES, figureSvg, FIGURE_FOR, gateGlyph } from './aretoria-art.js?v=61';
import { sound } from './aretoria-audio.js?v=61';
import {
  ARCHETYPES, LANDMARKS, CROSSROADS, loadWorldState, saveWorldState, computeLight, realmProgress,
  kindleVirtue, dailyTrialFor, drawVirtue, forgeQuest, toggleQuestStep,
  markConsultedForRealmOrVirtue, completeQuest, removeQuest, unlockedLandmarks,
  placeLandmark, exportWorldState, importWorldState, formatCaptainsLogSummary,
  pilgrimRank, dominantTemple, chooseCrossroads, guideWhisper, sanctuary3DModel
} from './aretoria-world.js?v=61';
import { mountCitadel, mountAttunement } from './aretoria-citadel.js?v=61';

const VERSION = 61;
const MET_KEY = 'mec-aretoria:met-irishnu';
const FIRST_SESSION_KEY = 'mec-aretoria:first-visit-session'; // sessionStorage: this visit (browser session) began as the first

/* ---------- first visit vs later visits (v63) ----------
   The first visit's guide conversation opens on one door ("What are the realms?"), whose answer offers the Shadow
   question, today's realm, or "Let me explore." When that first conversation closes, FIRST_VISIT_KEY is stored
   next to the name; the rest of that session stays a first visit, and every later visit opens on just
   "Where should I go today?" and "I know the way. Let me explore." */
function firstVisit() {
  try { return !!sessionStorage.getItem(FIRST_SESSION_KEY) || !localStorage.getItem(FIRST_VISIT_KEY); } catch { return !S.firstDoneHere; }
}
function markFirstVisitDone() {
  S.firstDoneHere = true;
  try { if (!localStorage.getItem(FIRST_VISIT_KEY)) { localStorage.setItem(FIRST_VISIT_KEY, '1'); sessionStorage.setItem(FIRST_SESSION_KEY, '1'); } } catch { /* private mode */ }
}
/** "Meet the guide again" (Hall of Virtues) or ?firstvisit=1: forget that the first conversation happened, so the
    next guide conversation replays the first-visit flow. Clears the flag, this session's marker and the old
    pre-v63 "met" marker (which would otherwise re-mark the visitor as returning). The name is kept. */
function resetFirstVisit() {
  S.firstDoneHere = false;
  try { localStorage.removeItem(FIRST_VISIT_KEY); localStorage.removeItem(MET_KEY); sessionStorage.removeItem(FIRST_SESSION_KEY); } catch { /* private mode */ }
}
/** ?firstvisit=1 on the URL does the same once, then drops the parameter from the address bar. */
function firstVisitParam() {
  try {
    const u = new URL(location.href);
    if (u.searchParams.get('firstvisit') !== '1') return;
    resetFirstVisit();
    u.searchParams.delete('firstvisit');
    history.replaceState(history.state, '', u.pathname + (u.search || '') + u.hash);
  } catch { /* ignore */ }
}
/** Visitors from before v63 who already met the guide are returning visitors. */
function migrateFirstVisit() {
  try { if (localStorage.getItem(MET_KEY) && !localStorage.getItem(FIRST_VISIT_KEY) && !sessionStorage.getItem(FIRST_SESSION_KEY)) localStorage.setItem(FIRST_VISIT_KEY, '1'); } catch { /* ignore */ }
}

/* ---------- the visitor's name (localStorage only; never sent anywhere) ---------- */
function storedName() { try { return cleanName(localStorage.getItem(NAME_KEY) || ''); } catch { return ''; } }
function nameAsked() { try { return !!localStorage.getItem(NAME_ASKED_KEY) || !!storedName(); } catch { return !!S.nameAskedHere; } }
function saveName(raw) {
  const n = cleanName(raw);
  S.nameAskedHere = true;
  try { if (n) localStorage.setItem(NAME_KEY, n); else localStorage.removeItem(NAME_KEY); localStorage.setItem(NAME_ASKED_KEY, '1'); } catch { /* private mode: this visit only */ }
  S.nameHere = n;
  return n;
}
function clearName() { S.nameHere = ''; S.nameAskedHere = true; try { localStorage.removeItem(NAME_KEY); localStorage.setItem(NAME_ASKED_KEY, '1'); } catch { /* ignore */ } }
const visitorName = () => storedName() || S.nameHere || '';
const hubHint = () => `Tap a gate to travel · tap ${guideName()} to talk`;
const reducedMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const reduced = () => reducedMQ.matches;
const artMQ = window.matchMedia ? window.matchMedia(ART_MOBILE_MQ) : { matches: false };
const preferMobileArt = () => !!artMQ.matches;
/** Resolve desktop landscape path → mobile portrait when the viewport is narrow. */
function resolveArt(desktopPath) {
  if (!desktopPath) return null;
  if (preferMobileArt()) {
    const m = mobileArtPath(desktopPath);
    if (m && !S.badPortraits.has(m)) return m;
  }
  if (!S.badPortraits.has(desktopPath)) return desktopPath;
  return null;
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const realmById = (id) => REALMS.find((r) => r.id === id);
const HUB_ORDER = ['courage', 'justice', 'humanity', 'temperance', 'wisdom', 'transcendence']; // left → right on the hub arc
const SHARED_ACCENT = '#f1d58e'; // shared ivory/gold accent for every realm (no colour coding)

let root = null;
let S = {
  world: null, trialSalt: 0, questArch: 'fear', questTab: 'crossroads', crIdx: 0, crOutcome: null, sanSel: 'anchor', sanTemple: '', oracleSlug: '', sanBackupOpen: false, citadel: null, attune: null, attuneCfg: null,
  open: false, view: 'axial', pushed: false, returnFocus: null,
  dlg: null, typing: null, raf: 0, fx: null,
  px: 0, py: 0, tx: 0, ty: 0, introTimer: [], outroTimer: null, lastT: 0,
  badPortraits: new Set(),
  artMobile: false, arrival: null
};
const coarse = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
const continueText = () => (coarse() ? 'Tap to continue' : 'Click or press Enter to continue');
const HINT_DELAY_MS = 1200; // the "continue" hint fades in shortly after a narration line appears
const $ = (sel) => root.querySelector(sel);

/* ---------- sound (aretoria-audio.js): on by default from v73 (starts on the first tap), the header speaker turns it off ----------
   One loop per room (arrival, the hub, each realm, the Hall of Virtues), crossfaded; soft UI cues. */
const SND_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" fill-opacity=".18"/>' +
  '<path class="ar-snd-on" d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4"/>' +
  '<path class="ar-snd-off" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
/* v73: the exit is a labeled "Leave Aretoria" button (door glyph + words), never a bare ✕, so it is not mistaken for
   the dialogue / panel close buttons. Phones show the words on two short lines. */
const LEAVE_HTML = '<svg class="ar-leave-ico" viewBox="0 0 24 24" aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M13.5 4.5H6.5v15h7"/><path d="M6.5 4.5l6 1.6v13.8l-6-0.4" fill="currentColor" fill-opacity=".16"/><path d="M15.5 12h6M19 9.2l2.6 2.8-2.6 2.8"/></svg>' +
  '<span class="ar-leave-t"><span>Leave</span> <span>Aretoria</span></span>';
function paintSoundBtn() {
  const b = root && $('.ar-snd'); if (!b) return;
  b.classList.toggle('on', sound.on);
  b.setAttribute('aria-pressed', sound.on ? 'true' : 'false');
  b.setAttribute('aria-label', sound.on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on');
  b.title = sound.on ? 'Sound on' : 'Sound off';
}
/** Which room loop should play now (coalesced to one call per frame). */
function syncSound() {
  if (S.sndQueued) return; S.sndQueued = true;
  const run = () => {
    S.sndQueued = false;
    if (!S.open || !root) return sound.room(null);
    const intro = $('.ar-intro');
    if ((intro && !intro.hidden && !intro.classList.contains('done')) || S.arrival) return sound.room('arrival');
    if (!$('.ar-hall').hidden) return sound.room('hall');
    sound.room(S.view);
  };
  if (window.requestAnimationFrame && !document.hidden) requestAnimationFrame(run); else setTimeout(run, 0);
}

/* ---------- CSS (lazy) ---------- */
function ensureCss() {
  if (document.getElementById('aretoria-css')) return Promise.resolve();
  return new Promise((res) => {
    const l = document.createElement('link');
    l.id = 'aretoria-css'; l.rel = 'stylesheet'; l.href = `aretoria.css?v=${VERSION}`;
    l.onload = () => res(); l.onerror = () => res();
    document.head.appendChild(l);
    setTimeout(res, 2500);
  });
}

/* ---------- storage ---------- */
function todayIso() { return isoDate(new Date()); }
function realmDone(id) {
  const prefix = reflectionKey(todayIso(), id);
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k === prefix || k.startsWith(prefix + ':')) return true;
    }
  } catch { /* storage unavailable */ }
  return false;
}
function readKey(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } }
function writeKey(k, v) {
  try { if (v.trim()) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch { return false; }
}

/* ---------- DOM skeleton ---------- */
function build() {
  root = document.createElement('div');
  root.id = 'aretoria';
  root.className = 'ar';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Aretoria');
  root.tabIndex = -1; // focus home after the intro / a closed panel (instead of the Leave button)
  root.hidden = true;
  root.innerHTML = `
    <div class="ar-world" aria-hidden="true">
      <div class="ar-sky"></div>
      <div class="ar-layers"></div>
      <canvas class="ar-fx"></canvas>
      <div class="ar-fog"></div>
    </div>
    <div class="ar-hubui" hidden></div>
    <div class="ar-realmui" hidden></div>
    <div class="ar-stage" hidden></div>
    <div class="ar-arrive" hidden aria-hidden="true">
      <div class="ar-arrive-cam"><div class="ar-arrive-img"></div><img class="ar-arrive-irs" alt="" decoding="async"></div>
      <div class="ar-arrive-wisps"></div>
    </div>
    <header class="ar-top">
      <button type="button" class="ar-btn ar-back" hidden aria-label="Back to the Axial hub">‹ <span>Axial hub</span></button>
      <div class="ar-title"><div class="ar-title-main"></div><div class="ar-title-sub"></div></div>
      <button type="button" class="ar-btn ar-snd" aria-pressed="false" aria-label="Sound off. Turn sound on">${SND_ICON}</button>
      <button type="button" class="ar-btn ar-x ar-leave" aria-label="Leave Aretoria">${LEAVE_HTML}</button>
    </header>
    <div class="ar-lore" hidden></div>
    <div class="ar-hint" aria-live="polite"></div>
    <section class="ar-dlg" hidden aria-live="polite">
      <div class="ar-dlg-portrait"></div>
      <div class="ar-dlg-body">
        <div class="ar-dlg-name"></div>
        <div class="ar-dlg-actions" hidden></div>
        <div class="ar-dlg-textwrap"><div class="ar-dlg-text"></div><div class="ar-dlg-more" aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Scroll for more</div></div>
        <textarea class="ar-dlg-input" rows="2" hidden></textarea>
        <div class="ar-dlg-status"></div>
        <div class="ar-dlg-choices"></div>
      </div>
      <button type="button" class="ar-btn ar-dlg-close" aria-label="Close conversation">✕</button>
    </section>
    <section class="ar-panel ar-hall" hidden aria-label="Hall of Virtues"></section>
    <section class="ar-panel ar-creed" hidden aria-label="${esc(CREED.title)}"></section>
    <section class="ar-panel ar-quests" hidden aria-label="Quests of the Realm"></section>
    <section class="ar-panel ar-sanctuary" hidden aria-label="Your Sanctuary"></section>
    <section class="ar-panel ar-oracle" hidden aria-label="Axis Oracle"></section>
    <section class="ar-attune" hidden aria-label="Resonance Attunement"></section>
    <div class="ar-flash"></div>
    <div class="ar-intro" hidden tabindex="-1" aria-label="Entering Aretoria">
      <div class="ar-intro-img"></div>
      <div class="ar-intro-rush"></div>
      <svg class="ar-intro-arch" viewBox="0 0 120 170" aria-hidden="true"><defs><linearGradient id="ar-ig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c1"/><stop offset=".5" stop-color="#e3bf6c"/><stop offset="1" stop-color="#9c7330"/></linearGradient></defs>
        <path d="M10 168 L10 60 A50 50 0 0 1 110 60 L110 168" fill="none" stroke="url(#ar-ig)" stroke-width="5"/><path d="M20 168 L20 62 A40 40 0 0 1 100 62 L100 168" fill="none" stroke="#fff1c1" stroke-width="1.2" opacity=".7"/></svg>
      <p class="ar-intro-line" aria-live="polite"></p>
      <div class="ar-intro-flare"></div>
      <div class="ar-narr-hint" aria-hidden="true"></div>
    </div>
    <section class="ar-name" hidden role="dialog" aria-modal="true" aria-labelledby="ar-name-h">
      <form class="ar-name-card" novalidate>
        <div class="ar-name-mark" aria-hidden="true">✦</div>
        <h2 id="ar-name-h">What should Aretoria call you?</h2>
        <p class="ar-name-why">Your first name works best: guidance lands closer when it is spoken to you.</p>
        <input class="ar-name-input" type="text" name="name" maxlength="${NAME_MAX}" autocomplete="given-name" autocapitalize="words" spellcheck="false" enterkeyhint="go" aria-label="Your name">
        <div class="ar-name-row"><button type="submit" class="ar-name-go">Continue</button></div>
        <div class="ar-name-row ar-name-minor"><button type="button" class="ar-name-skip">Skip for now</button><button type="button" class="ar-name-clear" hidden>Forget my name</button></div>
        <p class="ar-name-note">Kept only in this browser. Change it anytime in the Hall of Virtues.</p>
      </form>
    </section>
    <div class="ar-outro" hidden>
      <p aria-live="polite"></p>
      <div class="ar-narr-hint" aria-hidden="true"></div>
      <button type="button" class="ar-btn ar-narr-x ar-leave" aria-label="Leave Aretoria">${LEAVE_HTML}</button>
    </div>`;
  document.body.appendChild(root);

  $('.ar-x').addEventListener('click', () => close());
  $('.ar-snd').addEventListener('click', (e) => { e.stopPropagation(); sound.toggle(); syncSound(); });
  sound.init(); sound.onChange(paintSoundBtn); paintSoundBtn();
  wireNamePrompt();
  $('.ar-back').addEventListener('click', () => travel('axial'));
  $('.ar-dlg-close').addEventListener('click', () => closeDialogue());
  $('.ar-dlg-text').addEventListener('click', () => finishTyping());
  $('.ar-dlg-text').addEventListener('scroll', () => updateMoreHint(true), { passive: true });
  $('.ar-dlg-more').addEventListener('click', () => {
    finishTyping();
    const t = $('.ar-dlg-text');
    t.scrollBy({ top: Math.max(24, t.clientHeight * 0.8), behavior: reduced() ? 'auto' : 'smooth' });
  });
  // Narration lines: a tap/click anywhere advances. v75: the entry screen (opening line) has no Leave button;
  // Leave Aretoria shows from the arrival onward and on the closing line (Esc still leaves from the entry screen).
  $('.ar-intro').addEventListener('click', () => advanceIntro());
  $('.ar-arrive').addEventListener('click', () => skipArrival());
  $('.ar-outro').addEventListener('click', (e) => {
    if (e.target.closest('.ar-narr-x')) { e.stopPropagation(); return finishOutro(); }
    leaveOutro();
  });
  // The stage never scrolls (a focused edge figure could otherwise nudge it sideways on phones).
  root.addEventListener('scroll', () => { if (root.scrollLeft || root.scrollTop) { root.scrollLeft = 0; root.scrollTop = 0; } });
  // Long advisor rows scroll sideways with an ordinary mouse wheel.
  root.addEventListener('wheel', (e) => {
    const row = e.target.closest && e.target.closest('.ar-adv-row');
    if (!row || row.scrollWidth <= row.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault(); row.scrollLeft += e.deltaY;
  }, { passive: false });
  // On document (capture) so Esc still works after focus falls back to <body>.
  document.addEventListener('keydown', (e) => { if (S.open) { onKey(e); if (e.key === 'Escape') e.stopPropagation(); } }, true);
  root.addEventListener('pointerover', (e) => {
    const g = e.target && e.target.closest && e.target.closest('.ar-gate');
    root.querySelectorAll('.ar-tether.hot').forEach((t) => t.classList.remove('hot'));
    if (g) { const t = root.querySelector(`.ar-tether[data-realm="${g.dataset.realm}"]`); if (t) t.classList.add('hot'); }
  });
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return; // v67 (A14): a finger tap must not leave the scene (and the card) offset
    S.tx = (e.clientX / window.innerWidth) * 2 - 1;
    S.ty = (e.clientY / window.innerHeight) * 2 - 1;
    if (!reduced()) {
      const card = e.target && e.target.closest && e.target.closest('.ar-tilt');
      if (card) {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(1, r.width);
        const py = (e.clientY - r.top) / Math.max(1, r.height);
        card.style.setProperty('--rx', ((0.5 - py) * 7).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((px - 0.5) * 9).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      }
    }
  });
  window.addEventListener('deviceorientation', (e) => {
    if (!S.open || e.gamma == null) return;
    S.tx = Math.max(-1, Math.min(1, e.gamma / 25));
    S.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
  });
  if (window.ResizeObserver) new ResizeObserver(() => { if (S.open) { placeStage(); updateMoreHint(); } }).observe($('.ar-dlg'));
  window.addEventListener('resize', () => { if (S.open) { markTopHeight(); placeStage(); layoutHub(); fitHallNames(); S.fx && S.fx.resize(); refreshArtIfBreakpointChanged(); if (S.arrival && S.arrival.phase === 'frame') placeArrival(true); } });
  const onArtMq = () => { refreshArtIfBreakpointChanged(); };
  if (artMQ.addEventListener) artMQ.addEventListener('change', onArtMq);
  else if (artMQ.addListener) artMQ.addListener(onArtMq);
  window.addEventListener('popstate', () => {
    if (S.open && S.pushed) { S.pushed = false; close({ fromPop: true }); }
  });
  document.addEventListener('visibilitychange', () => {
    if (!S.open) return;
    if (document.hidden) { cancelAnimationFrame(S.raf); if (S.arrival && S.arrival.phase === 'pull') finishArrival(); }
    else { startLoop(); if (!S.arrival) refreshHubArt(); }
  });
  window.addEventListener('pagehide', () => { if (S.open && S.arrival && S.arrival.phase === 'pull') finishArrival(); });
  window.addEventListener('pageshow', (e) => { if (S.open && e.persisted) { finishArrival(); refreshHubArt(); } });
  // v76: iOS Safari can leave the page scrolled (visual viewport offset) after the keyboard closes or the toolbar
  // changes, which lifts the fixed stage and leaves a dark band under the scene. Snap back and re-lay out.
  const typing = () => { const a = document.activeElement; return !!a && /^(INPUT|TEXTAREA)$/.test(a.tagName); };
  // Only snap the scroll back and re-lay out when the stage size really changed; never during the intro or the
  // arrival (re-placing the arrival cancels its pan, which is what opens the welcome), never re-trigger anything.
  let lastSize = '';
  const resettle = () => {
    const intro = $('.ar-intro');
    if (!S.open || S.arrival || (intro && !intro.hidden) || !$('.ar-name').hidden) return;
    if (!typing() && (window.scrollY || window.scrollX || (window.visualViewport && window.visualViewport.offsetTop))) window.scrollTo(0, 0);
    const size = `${root.clientWidth}x${root.clientHeight}`;
    if (size === lastSize) return; lastSize = size;
    markTopHeight(); placeStage(); layoutHub(); S.fx && S.fx.resize();
  };
  const resettleSoon = () => { resettle(); requestAnimationFrame(resettle); setTimeout(resettle, 350); };
  if (window.visualViewport) { visualViewport.addEventListener('resize', resettleSoon); visualViewport.addEventListener('scroll', resettle); }
  window.addEventListener('orientationchange', resettleSoon);
  window.addEventListener('scroll', resettle, { passive: true });
  document.addEventListener('focusout', () => setTimeout(resettleSoon, 60));
  window.addEventListener('pageshow', () => resettleSoon());

  root.addEventListener('click', (e) => {
    // a fresh tap during the pull-back jumps to the hub (not the very click that started it, still bubbling up)
    if (S.arrival && S.arrival.phase === 'pull') { if (performance.now() - S.arrival.pullAt > 250) { e.stopPropagation(); return finishArrival(); } return; }
    const gate = e.target.closest('.ar-gate');
    if (gate) return travel(gate.dataset.realm, gate);
    const act = e.target.closest('[data-act]');
    if (act) return action(act.dataset.act, act);
    const adv = e.target.closest('.ar-adv');
    if (adv) return openAdvisor(adv.dataset.slug);
    const choice = e.target.closest('.ar-choice');
    if (choice) return choose(+choice.dataset.i);
    const vcard = e.target.closest('.ar-vcard');
    if (vcard) return hallPick(vcard.dataset.slug);
    const filt = e.target.closest('.ar-filter');
    if (filt) { sound.ui('tap'); return renderHall(filt.dataset.realm); }
    const sanLm = e.target.closest('[data-landmark]');
    if (sanLm) { sound.ui('tap'); S.sanSel = sanLm.dataset.landmark; return renderSanctuary(); }
    const sanRealm = e.target.closest('.ar-san-temple, .ar-san-veil, .ar-san-tcard');
    if (sanRealm && sanRealm.dataset.realm) { closePanels(true); return travel(sanRealm.dataset.realm); }
  });
}

function action(act, el) {
  if (act === 'hall') openHall();
  else if (act === 'creed') openCreed();
  else if (act === 'quests') openQuests();
  else if (act === 'sanctuary') openSanctuary();
  else if (act === 'oracle') openOracle();
  else if (act === 'oracle-draw') {
    const res = drawVirtue(world(), todayIso());
    setWorld(res.state);
    S.oracleSlug = res.virtue.slug;
    pulseAt(el);
    sound.ui('gate');
    renderOracle(true);
  }
  else if (act === 'kindle') {
    const slug = el && el.dataset.slug;
    if (slug) {
      const v = virtueBySlug(slug);
      openAttunement({
        title: v ? `Attune ${v.name}` : 'Resonance Attunement',
        sub: 'Tap when the starlight enters the golden Axis gate (3 beats).',
        onFinish: () => handleKindle(slug, el)
      });
    }
  }
  else if (act === 'attune-tap') {
    if (S.attune) S.attune.attemptHit();
  }
  else if (act === 'attune-quiet') {
    const fn = S.attuneCfg && S.attuneCfg.onFinish;
    closeAttunement();
    if (fn) fn();
  }
  else if (act === 'attune-close') {
    closeAttunement();
  }
  else if (act === 'quest-tab') {
    S.questTab = el.dataset.tab || 'crossroads';
    sound.ui('tap');
    renderQuests();
  }
  else if (act === 'cr-prev') {
    S.crIdx = (S.crIdx - 1 + CROSSROADS.length) % CROSSROADS.length;
    S.crOutcome = null;
    sound.ui('tap');
    renderQuests();
  }
  else if (act === 'cr-next') {
    S.crIdx = (S.crIdx + 1) % CROSSROADS.length;
    S.crOutcome = null;
    sound.ui('tap');
    renderQuests();
  }
  else if (act === 'cr-choose') {
    const did = el.dataset.did, slug = el.dataset.slug;
    const res = chooseCrossroads(world(), did, slug, todayIso());
    if (res.ok) {
      setWorld(res.state);
      pulseAt(el);
      sound.crossroadsChoose();
      S.crOutcome = { dilemma: res.dilemma, option: res.option, virtue: res.virtue, newlyChosen: res.newlyChosen };
      renderQuests();
    }
  }
  else if (act === 'cr-carry') {
    const slug = el.dataset.slug, title = el.dataset.title || '';
    const r = forgeQuest(world(), { virtueSlug: slug, focus: title, isoDate: todayIso() });
    setWorld(r.state);
    S.questTab = 'forge';
    S.crOutcome = null;
    pulseAt(el);
    sound.ui('gate');
    renderQuests();
  }
  else if (act === 'san-temple-go') {
    const rId = el.dataset.realm;
    if (rId) { closePanels(true); travel(rId); }
  }
  else if (act === 'start-quest') {
    const slug = el && el.dataset.slug;
    if (slug) {
      const r = forgeQuest(world(), { virtueSlug: slug, isoDate: todayIso() });
      setWorld(r.state);
      pulseAt(el);
      sound.ui('gate');
      closeDialogue(true);
      openQuests();
    }
  }
  else if (act === 'trial-next') {
    S.trialSalt = (S.trialSalt + 1) % 81;
    sound.ui('tap');
    renderQuests();
  }
  else if (act === 'trial-accept') {
    const t = dailyTrialFor(todayIso(), S.trialSalt);
    const r = forgeQuest(world(), { archetypeId: t.archetype.id, virtueSlug: t.virtue.slug, isoDate: todayIso(), daily: true });
    setWorld(r.state);
    pulseAt(el);
    sound.ui('gate');
    renderQuests();
  }
  else if (act === 'quest-arch') {
    S.questArch = el.dataset.arch || 'fear';
    sound.ui('tap');
    renderQuests();
  }
  else if (act === 'quest-forge') {
    const inp = root.querySelector('.ar-q-focus');
    const r = forgeQuest(world(), { archetypeId: S.questArch, focus: inp ? inp.value : '', isoDate: todayIso() });
    setWorld(r.state);
    pulseAt(el);
    sound.ui('gate');
    renderQuests();
  }
  else if (act === 'quest-step') {
    const res = toggleQuestStep(world(), el.dataset.qid, el.dataset.sid);
    if (res.changed) { setWorld(res.state); sound.ui('tap'); renderQuests(); }
  }
  else if (act === 'quest-go') {
    const slug = el.dataset.slug, rId = el.dataset.realm;
    const v = slug ? virtueBySlug(slug) : null;
    closePanels(true);
    const go = S.view === rId ? Promise.resolve() : travel(rId);
    Promise.resolve(go).then(() => {
      if (v && v.portrait) openAdvisor(v.slug);
      else openDialogue({ kind: 'host', realm: rId });
    });
  }
  else if (act === 'quest-seal') {
    const qid = el.dataset.qid;
    const refEl = root.querySelector(`.ar-q-ref[data-qid="${qid}"]`);
    const refText = refEl ? refEl.value : '';
    const qObj = (world().quests || []).find((q) => q.id === qid);
    openAttunement({
      title: qObj ? `Seal ${qObj.title}` : 'Seal Quest',
      sub: 'Align three harmonic beats to seal this light into your Sanctuary.',
      onFinish: () => {
        const res = completeQuest(world(), qid, refText, todayIso());
        if (res.completed) {
          setWorld(res.state);
          pulseAt(el);
          renderQuests();
        }
      }
    });
  }
  else if (act === 'quest-remove') {
    setWorld(removeQuest(world(), el.dataset.qid));
    sound.ui('close');
    renderQuests();
  }
  else if (act === 'lm-place') {
    const id = el.dataset.lmid;
    const tEl = root.querySelector('.ar-san-lm-title');
    const nEl = root.querySelector('.ar-san-lm-note');
    const res = placeLandmark(world(), id, { title: tEl ? tEl.value : '', note: nEl ? nEl.value : '', isoDate: todayIso() });
    if (res.ok) {
      setWorld(res.state);
      pulseAt(el);
      sound.monumentRise();
      renderSanctuary('Landmark raised in your Sanctuary.');
      if (S.citadel) S.citadel.triggerMonumentRise(id);
    } else {
      renderSanctuary(res.reason || 'Could not place landmark.');
    }
  }
  else if (act === 'copy-log') {
    copyText(formatCaptainsLogSummary(world(), todayIso())).then((ok) => {
      const st = root.querySelector('.ar-san-status');
      if (st) st.textContent = ok ? 'Copied summary for Captain\'s Log.' : 'Copy failed; select the backup box below instead.';
    });
    sound.ui('tap');
  }
  else if (act === 'san-backup-toggle') {
    S.sanBackupOpen = !S.sanBackupOpen;
    sound.ui('tap');
    renderSanctuary();
  }
  else if (act === 'san-export') {
    const box = root.querySelector('.ar-san-backup-text');
    const txt = exportWorldState(world());
    if (box) box.value = txt;
    copyText(txt).then((ok) => {
      const st = root.querySelector('.ar-san-status');
      if (st) st.textContent = ok ? 'Backup copied to clipboard.' : 'Backup ready in the box below.';
    });
    sound.ui('tap');
  }
  else if (act === 'san-import') {
    const box = root.querySelector('.ar-san-backup-text');
    const res = importWorldState(box ? box.value : '');
    if (res.ok) {
      setWorld(res.state);
      pulseAt(el);
      sound.ui('gate');
      renderSanctuary('Backup restored.');
    } else {
      const st = root.querySelector('.ar-san-status');
      if (st) st.textContent = res.error;
    }
  }
  else if (act === 'oracle-go') {
    const slug = el.dataset.slug;
    const v = slug ? virtueBySlug(slug) : null;
    if (!v) return;
    closePanels(true);
    const go = S.view === v.realm ? Promise.resolve() : travel(v.realm);
    Promise.resolve(go).then(() => {
      if (v.portrait) openAdvisor(v.slug);
      else openDialogue({ kind: 'host', realm: v.realm });
    });
  }
  else if (act === 'guide') openDialogue({ kind: 'guide' });
  else if (act === 'host') openDialogue({ kind: 'host', realm: S.view });
  else if (act === 'panel-close') closePanels();
  else if (act === 'meet-again') {
    resetFirstVisit();
    const n = $('.ar-hall-replay'); if (n) n.textContent = `Done. Your next talk with ${guideName()} starts from the beginning, as on a first visit.`;
  }
  else if (act === 'guide-default') {
    // family link (?guide=<slug>): forget the remembered guide and reload on the plain link (Irishnu)
    try { localStorage.removeItem(GUIDE_KEY); } catch { /* private mode */ }
    location.replace(location.pathname);
  }
  else if (act === 'name') openNamePrompt({ edit: true, done: () => { if (!$('.ar-hall').hidden) renderHallName(); } });
}

const isAdvanceKey = (e) => e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar';
const narrating = (sel) => { const el = $(sel); return !el.hidden && !el.classList.contains('done'); };

function onKey(e) {
  if (!$('.ar-name').hidden) return; // the name prompt handles its own keys (Enter submits, Esc skips)
  // Opening / closing narration: Enter or Space advances, Esc leaves at once.
  if (narrating('.ar-outro')) {
    if (e.key === 'Escape') { e.preventDefault(); return finishOutro(); }
    if (isAdvanceKey(e) && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.ar-narr-x'))) { e.preventDefault(); leaveOutro(); }
    return;
  }
  if (S.arrival && S.arrival.phase === 'pull' && (isAdvanceKey(e) || e.key === 'Escape') && performance.now() - S.arrival.pullAt > 250) { e.preventDefault(); return finishArrival(); }
  if (narrating('.ar-intro')) {
    if (e.key === 'Escape') { e.preventDefault(); return exitNow(); }
    if (isAdvanceKey(e) && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('.ar-narr-x'))) { e.preventDefault(); advanceIntro(); }
    return;
  }
  if (S.attune && !$('.ar-attune').hidden) {
    if (e.key === 'Escape') { e.preventDefault(); return closeAttunement(); }
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') { e.preventDefault(); S.attune.attemptHit(); return; }
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    if (!$('.ar-hall').hidden || !$('.ar-creed').hidden || !$('.ar-quests').hidden || !$('.ar-sanctuary').hidden || !$('.ar-oracle').hidden) return closePanels();
    if (S.dlg) return closeDialogue();
    return close();
  }
  if (S.dlg && /^[1-4]$/.test(e.key) && document.activeElement !== $('.ar-dlg-input')) {
    const b = root.querySelectorAll('.ar-choice')[+e.key - 1];
    if (b) { e.preventDefault(); b.click(); }
  }
}

/* ---------- responsive art (desktop landscape vs mobile portrait) ---------- */
function refreshArtIfBreakpointChanged() {
  if (!S.open || !root) return;
  const next = preferMobileArt();
  if (next === S.artMobile) return;
  S.artMobile = next;
  applyResponsiveArt();
}

/** Re-apply backdrop + any imgs tagged data-ar-desk after orientation / width change. */
function applyResponsiveArt() {
  if (!root) return;
  renderWorld(S.view);
  root.querySelectorAll('img[data-ar-desk]').forEach((img) => {
    const desk = img.dataset.arDesk;
    const next = resolveArt(desk);
    if (next && img.getAttribute('src') !== next) img.setAttribute('src', next);
  });
  const intro = $('.ar-intro');
  if (intro && !intro.hidden) {
    const img = $('.ar-intro-img');
    if (img) {
      const shrine = resolveArt(SHRINE_IMAGE) || SHRINE_IMAGE;
      img.style.backgroundImage = `url('${shrine}')`;
    }
  }
}

/* ---------- scenes ---------- */
function renderWorld(id) {
  const r = realmById(id);
  const hub = id === 'axial';
  // Hub: painted Axial backdrop (HUB.realmBackdrop); entry cinematic still uses SHRINE_IMAGE.
  const paintedDesk = hub ? realmBackdropPath(HUB) : realmBackdropPath(r);
  const painted = paintedDesk ? resolveArt(paintedDesk) : null;
  const fallback = hub ? SCENES.axial() : SCENES[id]();
  const shrine = resolveArt(SHRINE_IMAGE) || SHRINE_IMAGE;
  const sc = painted ? paintedScene(painted, fallback) : (hub ? SCENES.axial(shrine) : fallback);
  $('.ar-sky').style.background = sc.sky;
  $('.ar-fog').style.background = sc.fog || 'none';
  $('.ar-layers').innerHTML = sc.layers.map((l) => `<div class="ar-layer" data-depth="${l.depth}">${l.html}</div>`).join('');
  root.dataset.realm = id;
  root.classList.toggle('ar-painted', !!painted);
  root.style.setProperty('--rc', SHARED_ACCENT); // one shared palette — no per-realm colour coding
  if (S.fx) S.fx.setMode(r ? r.particles : 'prism');
}

/** Painted realm backdrop (cover, centered) with a soft veil; fog + FX particles stay on top. */
function paintedScene(img, fallback) {
  return {
    sky: fallback.sky,
    fog: fallback.fog,
    layers: [
      { depth: 0.08, html: `<div class="ar-l ar-l-img ar-l-realm" style="background-image:url('${img}')"></div>` },
      { depth: 0.14, html: `<div class="ar-l ar-l-realmveil"></div>` }
    ]
  };
}

function setTitle(main, sub) {
  $('.ar-title-main').textContent = main;
  $('.ar-title-sub').textContent = sub;
}

function hint(text) {
  const h = $('.ar-hint');
  h.textContent = text || '';
  h.classList.toggle('show', !!text);
}

function renderHub() {
  const w = world();
  const activeQ = (w.quests || []).filter((q) => !q.completedAt).length;
  const light = computeLight(w);
  const gates = HUB_ORDER.map((id) => realmById(id)).concat([realmById('shadow')]).map((r) => {
    const lit = r.id === 'shadow' ? 0 : realmProgress(w, r.id).kindled;
    return `<button type="button" class="ar-gate${r.id === 'shadow' ? ' ar-gate-shadow' : ''}${realmDone(r.id) ? ' done' : ''}${lit ? ' lit' : ''}" data-realm="${r.id}" aria-label="Travel to the ${esc(r.name)} Realm, ${esc(r.temple)}">` +
    `<span class="ar-gate-arch"><span class="ar-gate-portal">${gateGlyph(r.id)}</span></span>` +
    `<span class="ar-gate-name">${esc(r.name)}</span><span class="ar-gate-sub">${esc(r.guardian.name)}</span>` +
    (lit ? `<span class="ar-gate-lit" aria-hidden="true">✦ ${lit}</span>` : '') +
    `<i class="ar-gate-done" aria-hidden="true">✓</i></button>`;
  }).join('');
  $('.ar-hubui').innerHTML =
    runePortalHtml() +
    `<button type="button" class="ar-orb" data-act="creed" aria-label="Read ${esc(CREED.title)}"><span></span></button>` +
    `<svg class="ar-tethers" aria-hidden="true"></svg><div class="ar-gates">${gates}</div>` +
    guideHostHtml() +
    hubWhisperHtml(w) +
    `<div class="ar-hubbar">` +
      `<button type="button" class="ar-pill" data-act="quests">⚔ Quests${activeQ ? `<b class="ar-badge">${activeQ}</b>` : ''}</button>` +
      `<button type="button" class="ar-pill" data-act="sanctuary">◈ Sanctuary${light ? `<b class="ar-badge">${light}</b>` : ''}</button>` +
      `<button type="button" class="ar-pill" data-act="oracle">☉ Axis</button>` +
      `<button type="button" class="ar-pill" data-act="hall">✦ Virtues</button>` +
      `<button type="button" class="ar-pill" data-act="creed">❦ Creed</button>` +
    `</div>`;
  layoutHub();
  wireIrishnuPortraitFallback();
}

/** The Axial rune portal: where the Aretorian shrine gate leads. Gold runic rings counter-rotate on the
    plaza's rune circle (flattened to the floor), an ivory vortex glows beneath, faint motes rise; the Creed
    orb sits at its heart. Decorative only (aria-hidden); still under prefers-reduced-motion. */
function runePortalHtml() {
  const R = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  const ring = (r, n, fs) => `<text font-size="${fs}" letter-spacing="${fs * 0.55}"><textPath href="#arp-c${r}" startOffset="0">${R.repeat(n)}</textPath></text>`;
  const circ = (r) => `<path id="arp-c${r}" d="M ${-r} 0 a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 ${-2 * r} 0" fill="none"/>`;
  const motes = Array.from({ length: 9 }, (_, i) => `<i style="--mx:${(((i * 37) % 9) - 4) * 9}%;--md:${(i * 0.83).toFixed(2)}s;--ms:${(5 + (i % 4)).toFixed(1)}s"></i>`).join('');
  return `<div class="ar-rportal" aria-hidden="true"><div class="ar-rportal-plane"><div class="ar-rportal-vortex"></div>` +
    `<svg viewBox="-100 -100 200 200"><defs><radialGradient id="arp-g"><stop offset="0" stop-color="#fffaf0" stop-opacity=".95"/><stop offset=".35" stop-color="#fff1c1" stop-opacity=".55"/><stop offset=".7" stop-color="#e3bf6c" stop-opacity=".16"/><stop offset="1" stop-color="#e3bf6c" stop-opacity="0"/></radialGradient>${circ(84)}${circ(62)}</defs>` +
    `<circle r="99" fill="url(#arp-g)"/>` +
    `<g class="arp-r1"><circle r="95" class="arp-line"/><circle r="76" class="arp-line thin"/>${ring(84, 2, 8.5)}</g>` +
    `<g class="arp-r2"><circle r="70" class="arp-line dash"/><circle r="55" class="arp-line thin"/>${ring(62, 1, 7)}</g>` +
    `<g class="arp-r3"><circle r="44" class="arp-line ticks"/><path class="arp-line thin" d="M0 -44 L38 22 L-38 22 Z M0 44 L38 -22 L-38 -22 Z"/></g>` +
    `</svg></div><div class="ar-rportal-motes">${motes}</div></div>`;
}

/** Hub Guide host: painted Irishnu when present, else the drawn Guide figure. */
function guideHostHtml() {
  const photo = irishnuPhoto();
  const fig = `${figureSvg('irishnu', 'irs')}<span class="ar-host-name${guideLabel().length > 24 ? ' ar-host-name-long' : ''}">${esc(guideLabel())}</span>`;
  if (!photo) {
    return `<button type="button" class="ar-host ar-guide" data-act="guide" aria-label="Speak with ${esc(guideLabel())}, ${esc(GUIDE.title)}">${fig}</button>`;
  }
  const desk = irishnuPortraitPath();
  return `<button type="button" class="ar-host ar-guide ar-host-photo" data-act="guide" aria-label="Speak with ${esc(guideLabel())}, ${esc(GUIDE.title)}">` +
    `<span class="ar-gframe" style="position:relative"><img src="${esc(photo)}" alt="" loading="lazy" decoding="async"${desk ? ` data-ar-desk="${esc(desk)}"` : ''}></span><span class="ar-host-name${guideLabel().length > 24 ? ' ar-host-name-long' : ''}">${esc(guideLabel())}</span></button>`;
}
function irishnuPhoto() {
  return resolveArt(irishnuPortraitPath());
}
function wireIrishnuPortraitFallback() {
  const img = $('.ar-guide.ar-host-photo img');
  if (!img) return;
  const desk = irishnuPortraitPath();
  if (desk) img.dataset.arDesk = desk;
  img.addEventListener('error', () => {
    const failed = img.getAttribute('src');
    if (failed) S.badPortraits.add(failed);
    // Mobile missing → try desktop once
    if (desk && failed !== desk && !S.badPortraits.has(desk)) {
      img.src = desk;
      return;
    }
    const b = $('.ar-guide.ar-host-photo'); if (!b) return;
    b.classList.remove('ar-host-photo');
    b.innerHTML = `${figureSvg('irishnu', 'irs')}<span class="ar-host-name${guideLabel().length > 24 ? ' ar-host-name-long' : ''}">${esc(guideLabel())}</span>`;
  });
}

/** Phone hub grid order (3×2), left→right, top→bottom; Shadow is the centred 7th tile. */
const HUB_GRID_ORDER = REALM_ORDER; // hub painting order, left to right (v67)

function layoutHub() {
  if (!root || S.view !== 'axial') return;
  const w = root.clientWidth || window.innerWidth, h = root.clientHeight || window.innerHeight;
  const mobile = w < 700; // same breakpoint as ART_MOBILE_MQ, so the layout matches the art actually shown
  const art = mobile ? HUB_ART.mob : HUB_ART.desk;
  // background-size: cover + background-position posX/posY, then the .ar-layer scale(1.06) about the centre
  const s = Math.max(w / art.w, h / art.h);
  const ox = (w - art.w * s) * art.posX, oy = (h - art.h * s) * art.posY;
  const K = 1.06;
  const toScreen = ([ax, ay]) => [w / 2 + (ox + ax * s - w / 2) * K, h / 2 + (oy + ay * s - h / 2) * K];
  const gates = root.querySelectorAll('.ar-gate');
  root.classList.toggle('ar-hubgrid', mobile);
  const tSvg = root.querySelector('.ar-tethers');
  if (mobile) {
    // Phones (v81): temple-anchored staggered two-tier arc with golden tethers directly to each spire.
    const head = root.querySelector('.ar-top');
    const topSafe = (head ? head.getBoundingClientRect().bottom : 64) + 6;
    const guideEl = root.querySelector('.ar-guide');
    const whisperEl = root.querySelector('.ar-whisper');
    const guideRect = guideEl ? guideEl.getBoundingClientRect() : null;
    const whisperRect = whisperEl ? whisperEl.getBoundingClientRect() : null;
    const T = art.temples;
    const byId = {};
    gates.forEach((g) => { byId[g.dataset.realm] = g; });

    // Compute exact screen anchor for each of the 6 virtue spires
    const lowerIds = [REALM_ORDER[0], REALM_ORDER[2], REALM_ORDER[4]]; // Courage, Humanity, Wisdom
    const upperIds = [REALM_ORDER[1], REALM_ORDER[3], REALM_ORDER[5]]; // Justice, Temperance, Transcendence
    const maxGateH = Math.max(...REALM_ORDER.map((id) => (byId[id] && byId[id].offsetHeight) || 74));
    const minSpireY = Math.min(...REALM_ORDER.map((id) => toScreen(T[id])[1]));
    const maxSpireY = Math.max(...REALM_ORDER.map((id) => toScreen(T[id])[1]));
    const lowerY = minSpireY - Math.max(46, Math.min(64, (minSpireY - topSafe) * 0.28));
    const upperY = Math.max(topSafe + maxGateH / 2 + 2, lowerY - (maxGateH + 12));

    const placeTier = (ids, tierY) => {
      const pts = ids.map((id) => {
        const [sx, sy] = toScreen(T[id]);
        const g = byId[id];
        const halfW = ((g && g.offsetWidth) || 64) / 2 + 6;
        return { id, sx, sy, x: Math.min(Math.max(sx, halfW), w - halfW), y: tierY, halfW };
      });
      for (let i = 1; i < pts.length; i++) {
        const need = pts[i - 1].halfW + pts[i].halfW + 6;
        if (pts[i].x - pts[i - 1].x < need) {
          pts[i - 1].x = Math.max(pts[i - 1].halfW, pts[i].x - need);
        }
      }
      for (let i = pts.length - 2; i >= 0; i--) {
        const need = pts[i].halfW + pts[i + 1].halfW + 6;
        if (pts[i + 1].x - pts[i].x < need) {
          pts[i + 1].x = Math.min(w - pts[i + 1].halfW, pts[i].x + need);
        }
      }
      return pts;
    };

    const lowerPlaced = placeTier(lowerIds, lowerY);
    const upperPlaced = placeTier(upperIds, upperY);
    // v81.3: match the Humanity <-> Temperance diagonal rhythm across Courage <-> Justice and Wisdom <-> Transcendence
    const couPt = lowerPlaced.find((p) => p.id === 'courage');
    const humPt = lowerPlaced.find((p) => p.id === 'humanity');
    const wisPt = lowerPlaced.find((p) => p.id === 'wisdom');
    const jusPt = upperPlaced.find((p) => p.id === 'justice');
    const temPt = upperPlaced.find((p) => p.id === 'temperance');
    const traPt = upperPlaced.find((p) => p.id === 'transcendence');
    if (humPt && temPt) {
      const pairDx = Math.max(24, temPt.x - humPt.x);
      if (couPt && jusPt) {
        const maxCouX = humPt.x - humPt.halfW - couPt.halfW - 6;
        couPt.x = Math.min(maxCouX, Math.max(couPt.halfW, jusPt.x - pairDx));
      }
      if (wisPt && traPt) {
        const minWisX = humPt.x + humPt.halfW + wisPt.halfW + 6;
        const maxWisX = w - wisPt.halfW - 18;
        wisPt.x = Math.max(minWisX, Math.min(maxWisX, traPt.x - pairDx));
      }
    }
    const placed = [...lowerPlaced, ...upperPlaced];

    const tetherLines = [];
    for (const pt of placed) {
      const g = byId[pt.id];
      if (!g) continue;
      const halfH = (g.offsetHeight || 74) / 2;
      const y = pt.y;
      g.style.left = `${pt.x.toFixed(1)}px`;
      g.style.top = `${y.toFixed(1)}px`;
      g.style.animationDelay = '';
      g.querySelectorAll('.ar-gate-name, .ar-gate-sub').forEach((el) => { el.style.translate = ''; });
      const startY = y + halfH - 2;
      let pathD;
      if (pt.id === 'transcendence' && wisPt) {
        const outerX = Math.min(w - 5, Math.max(wisPt.x + wisPt.halfW + 10, pt.sx - 2));
        const startX = Math.min(w - 8, pt.x + 28);
        const c1y = startY + (wisPt.y - startY) * 0.45;
        const c2y = wisPt.y + halfH + 14;
        pathD = `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${outerX.toFixed(1)} ${c1y.toFixed(1)} ${outerX.toFixed(1)} ${c2y.toFixed(1)} ${pt.sx.toFixed(1)} ${pt.sy.toFixed(1)}`;
      } else {
        const midY = (startY + pt.sy) * 0.55;
        pathD = `M ${pt.x.toFixed(1)} ${startY.toFixed(1)} Q ${pt.x.toFixed(1)} ${midY.toFixed(1)} ${pt.sx.toFixed(1)} ${pt.sy.toFixed(1)}`;
      }
      tetherLines.push(
        `<g class="ar-tether" data-realm="${pt.id}">` +
          `<path d="${pathD}" fill="none" stroke="url(#ar-tg)" stroke-width="1.25"/>` +
          `<path class="ar-glint" d="${pathD}" pathLength="100" fill="none" stroke="#fff6dc" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="6 94"/>` +
          `<circle cx="${pt.sx.toFixed(1)}" cy="${pt.sy.toFixed(1)}" r="5.5" fill="url(#ar-tglow)"/>` +
          `<circle cx="${pt.sx.toFixed(1)}" cy="${pt.sy.toFixed(1)}" r="2.2" fill="#fff8de"/>` +
        `</g>`
      );
    }

    // Shadow gate: anchored on the descending front-center plaza bridge, safely above Whisper and left of Irishnu
    const shGate = byId.shadow;
    if (shGate) {
      const [bsx, bsy] = toScreen(T.shadow);
      const shHalfH = (shGate.offsetHeight || 72) / 2;
      const maxX = guideRect && guideRect.width ? guideRect.left - 44 : w - 48;
      const shX = Math.min(Math.max(bsx, 48), maxX);
      const maxY = whisperRect && whisperRect.height ? whisperRect.top - shHalfH - 10 : h - 130;
      const shY = Math.min(bsy + 12, maxY);
      shGate.style.left = `${shX.toFixed(1)}px`;
      shGate.style.top = `${shY.toFixed(1)}px`;
      shGate.style.animationDelay = '';
      shGate.querySelectorAll('.ar-gate-name, .ar-gate-sub').forEach((el) => { el.style.translate = ''; });
      const bridgeTopY = toScreen([288, 706])[1];
      const shD = `M ${shX.toFixed(1)} ${(shY - shHalfH + 2).toFixed(1)} Q ${bsx.toFixed(1)} ${((shY - shHalfH + bridgeTopY) / 2).toFixed(1)} ${bsx.toFixed(1)} ${bridgeTopY.toFixed(1)}`;
      tetherLines.push(
        `<g class="ar-tether" data-realm="shadow">` +
          `<path d="${shD}" fill="none" stroke="url(#ar-tg)" stroke-width="1.15" stroke-dasharray="2 3"/>` +
          `<path class="ar-glint" d="${shD}" pathLength="100" fill="none" stroke="#fff6dc" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="6 94"/>` +
          `<circle cx="${bsx.toFixed(1)}" cy="${bridgeTopY.toFixed(1)}" r="4.5" fill="url(#ar-tglow)"/>` +
          `<circle cx="${bsx.toFixed(1)}" cy="${bridgeTopY.toFixed(1)}" r="1.9" fill="#e8dcc2"/>` +
        `</g>`
      );
    }

    if (tSvg) {
      tSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      tSvg.innerHTML =
        `<defs>` +
          `<linearGradient id="ar-tg" gradientUnits="userSpaceOnUse" x1="0" y1="${topSafe.toFixed(0)}" x2="0" y2="${maxSpireY.toFixed(0)}"><stop offset="0%" stop-color="#f1d58e" stop-opacity="0.22"/><stop offset="65%" stop-color="#f1d58e" stop-opacity="0.62"/><stop offset="100%" stop-color="#fff6dc" stop-opacity="0.95"/></linearGradient>` +
          `<radialGradient id="ar-tglow"><stop offset="0%" stop-color="#fff6dc" stop-opacity="0.85"/><stop offset="100%" stop-color="#f1d58e" stop-opacity="0"/></radialGradient>` +
        `</defs>` + tetherLines.join('');
    }
  } else {
    if (tSvg) tSvg.innerHTML = '';
    // Desktop / wide: the gates sit on a symmetric ellipse around the plaza, each on its own bridge where it
    // leaves the plaza (art.gates = arch centres in image px), so the temples stay visible beyond them.
    const topSafe = 70, botSafe = 110;
    gates.forEach((g, i) => {
      const id = g.dataset.realm;            // map by realm name, never by index
      const arch = g.querySelector('.ar-gate-arch');
      // the anchor is where the ARCH sits; the button box also holds the name/sub lines below it
      const archDy = arch ? (g.offsetHeight / 2 - (arch.offsetTop + arch.offsetHeight / 2)) : 0;
      const half = (arch ? arch.offsetWidth : 60) / 2 + 4;
      let [x, y] = toScreen(art.gates[id] || art.gates.shadow);
      if (id === 'shadow') x = w / 2;        // Shadow always on the horizontal centre line
      x = Math.min(Math.max(x, half), w - half);
      y = Math.min(Math.max(y + archDy, topSafe + g.offsetHeight / 2), h - botSafe - g.offsetHeight / 2 - (id === 'shadow' ? 6 : 0)); // Shadow's label stays above the hint line
      g.style.left = `${x}px`; g.style.top = `${y}px`;
      g.style.animationDelay = `${-i * 0.9}s`;
      // keep long names (e.g. TRANSCENDENCE) inside the viewport without moving the arch
      g.querySelectorAll('.ar-gate-name, .ar-gate-sub').forEach((el) => {
        el.style.translate = '';
        const r = el.getBoundingClientRect();
        const dx = r.left < 4 ? 4 - r.left : (r.right > w - 4 ? w - 4 - r.right : 0);
        if (dx) el.style.translate = `${dx.toFixed(1)}px 0`;
      });
    });
  }
  const portal = $('.ar-rportal');
  if (portal) {
    // rune circle diameter in art px (v3 hub: ~256 of 1280 desktop, ~123 of 576 phone), then cover scale + layer zoom
    const runeW = (mobile ? 123 : 256) * s * K;
    const [x, y] = toScreen(art.rune);
    portal.style.left = `${x}px`; portal.style.top = `${y}px`; portal.style.setProperty('--rw', `${runeW.toFixed(1)}px`);
  }
  const orb = $('.ar-orb');
  if (orb) { const [x, y] = toScreen(art.rune); orb.style.left = `${x}px`; orb.style.top = `${y}px`; }
}

function renderRealmUI(id) {
  const r = realmById(id);
  const advisors = advisorsFor(id);
  const fig = FIGURE_FOR[id];
  const w = world();
  const prog = r.id === 'shadow' ? null : realmProgress(w, id);
  const strip = advisors.length
    ? `<div class="ar-advisors"><div class="ar-adv-head">Advisors of ${esc(r.name)} <span>· ${advisors.length}${prog ? ` · ${prog.kindled} of ${prog.total} kindled` : ''}</span></div><div class="ar-adv-row">` +
      advisors.map((v, i) => {
        const lit = !!w.kindled[v.slug];
        return `<button type="button" class="ar-adv${lit ? ' lit' : ''}" data-slug="${v.slug}" style="animation-delay:${-i * 1.3}s" aria-label="Speak with the ${esc(advisorTitle(v))}${lit ? ', kindled' : ''}">` +
        `<span class="ar-frame"><img src="${v.portrait}" alt="" loading="lazy" decoding="async">${lit ? '<i class="ar-lit-star" aria-hidden="true">✦</i>' : ''}</span><span class="ar-adv-name">${esc(v.name)}</span></button>`;
      }).join('') +
      `</div></div>`
    : '';
  const desk = portraitDesk(r);
  const photo = portraitFor(r);
  const figureHost = `${figureSvg(fig, 'h' + id)}<span class="ar-host-name">${esc(r.guardian.name)}</span>`;
  const host = photo
    ? `<button type="button" class="ar-host ar-host-photo" data-act="host" aria-label="Speak with ${esc(guardianLine(r))}">` +
      `<span class="ar-gframe"><img src="${esc(photo)}" alt="" loading="lazy" decoding="async"${desk ? ` data-ar-desk="${esc(desk)}"` : ''}></span><span class="ar-host-name">${esc(r.guardian.name)}</span></button>`
    : `<button type="button" class="ar-host" data-act="host" aria-label="Speak with ${esc(guardianLine(r))}">${figureHost}</button>`;
  $('.ar-realmui').innerHTML = host + strip;
  if (photo) {
    // Missing mobile → try desktop; missing both → drawn figure for the rest of the visit.
    const img = $('.ar-host-photo img');
    img.addEventListener('error', () => {
      const failed = img.getAttribute('src');
      if (failed) S.badPortraits.add(failed);
      if (desk && failed !== desk && !S.badPortraits.has(desk)) { img.src = desk; return; }
      const b = $('.ar-host-photo'); if (!b) return;
      b.classList.remove('ar-host-photo'); b.innerHTML = figureHost;
    });
  }
  const lore = $('.ar-lore');
  const tags = (r.virtues.length ? r.virtues : r.aspects || []).slice(0, 8).map((v) => `<span>${esc(v)}</span>`).join('');
  lore.innerHTML = `<div class="ar-lore-temple">${esc(r.temple)}</div><p class="ar-lore-guardian">${esc(guardianLine(r))}</p><p>${esc(r.templeDesc)}</p><p class="ar-lore-land">${esc(r.landscape)}</p><div class="ar-lore-tags">${tags}</div>`;
  lore.hidden = false;
}

function showView(id) {
  if (S.arrival && id !== 'axial') finishArrival();
  S.view = id;
  closeDialogue(true);
  renderWorld(id);
  const hub = id === 'axial';
  $('.ar-hubui').hidden = !hub;
  $('.ar-realmui').hidden = hub;
  $('.ar-back').hidden = hub;
  if (hub) {
    $('.ar-lore').hidden = true;
    setTitle(HUB.name, 'Welcome to Aretoria');
    renderHub();
    hint(hubHint());
  } else {
    const r = realmById(id);
    setTitle(`The ${r.name} Realm`, `${r.temple} · ${guardianSub(r)}`);
    markTopHeight();
    renderRealmUI(id);
    const n = advisorsFor(id).length;
    hint(`Tap ${r.guardian.source === 'notes' ? r.guardian.name : 'the Guardian'} to speak${n ? ` · ${n} advisor${n > 1 ? 's' : ''} wait here` : ''}`);
  }
  S.px = S.tx; S.py = S.ty;
  applyParallax(true);
  syncSound();
}

/** Header sub-line: "Valorix, Guardian of Courage" / "Guardian of the Veil, the Veiled Sentinel". */
/** v70: the header's height as --ar-top-h, so a phone's realm Guardian card starts below a two-line title (never over the subtitle). */
function markTopHeight() {
  const t = root && $('.ar-top'); if (!t) return;
  root.style.setProperty('--ar-top-h', `${Math.ceil(t.getBoundingClientRect().bottom)}px`);
}
function guardianSub(r) {
  return r.guardian.source === 'notes' ? `${r.guardian.name}, ${guardianRole(r)}` : `${r.guardian.name}, ${r.guardian.title}`;
}
/** A Guardian's portrait URL (desktop or mobile via resolveArt), or null for the drawn figure. */
function portraitFor(r) {
  return resolveArt(guardianPortraitPath(r));
}
function portraitDesk(r) {
  return guardianPortraitPath(r);
}

function travel(id, fromEl) {
  if (id === S.view) return;
  sound.ui('gate');
  closePanels(true);
  const r = realmById(id);
  const flash = $('.ar-flash');
  flash.style.setProperty('--fc', SHARED_ACCENT);
  if (reduced()) { showView(id); return Promise.resolve(); }
  if (fromEl) fromEl.classList.add('ar-going');
  flash.classList.remove('out'); flash.classList.add('in');
  return new Promise((res) => setTimeout(() => {
    showView(id);
    flash.classList.remove('in'); flash.classList.add('out');
    setTimeout(() => { flash.classList.remove('out'); res(); }, 650);
  }, 420));
}

/* ---------- parallax + particles loop ---------- */
function applyParallax(force) {
  if (reduced() && !force) return;
  const k = reduced() ? 0 : 1;
  // during the arrival pull-back the layers go 2D (no own GPU layer) so iOS Safari paints them into the zooming world
  const flat = !!(S.arrival && S.arrival.phase === 'pull');
  root.querySelectorAll('.ar-layer').forEach((el) => {
    const d = +el.dataset.depth, x = (-S.px * d * 26 * k).toFixed(1), y = (-S.py * d * 14 * k).toFixed(1);
    el.style.transform = flat ? `translate(${x}px, ${y}px) scale(1.06)` : `translate3d(${x}px, ${y}px, 0) scale(1.06)`;
  });
  const host = root.querySelectorAll('.ar-host, .ar-advisors');
  // v67 (A14): the hub Guide card is pinned near the right edge, so it drifts only a little sideways on desktop
  // (never past its 32px margin) and not at all on phones, where it sits 2vw from the edge.
  const narrow = window.innerWidth < 700;
  host.forEach((el) => {
    const gx = el.classList.contains('ar-guide') ? (narrow ? 0 : 8) : 30;
    el.style.translate = `${(-S.px * gx * k).toFixed(1)}px ${(-S.py * 10 * k).toFixed(1)}px`;
  });
}

function startLoop() {
  cancelAnimationFrame(S.raf);
  if (reduced()) { S.fx && S.fx.drawStatic(); return; }
  S.lastT = performance.now();
  const tick = (t) => {
    const dt = Math.min(0.05, (t - S.lastT) / 1000); S.lastT = t;
    S.px += (S.tx - S.px) * 0.05; S.py += (S.ty - S.py) * 0.05;
    applyParallax();
    if (S.fx) S.fx.step(dt);
    S.raf = requestAnimationFrame(tick);
  };
  S.raf = requestAnimationFrame(tick);
}

class FX {
  constructor(canvas) { this.c = canvas; this.g = canvas.getContext('2d'); this.parts = []; this.pulses = []; this.mode = 'prism'; this.sprites = {}; this.t = 0; this.resize(); }
  pulse(x = this.w / 2, y = this.h / 2) {
    if (reduced()) return;
    this.pulses.push({ x, y, t: 0, maxR: Math.min(this.w, this.h) * 0.42 });
    if (this.pulses.length > 6) this.pulses.shift();
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth; this.h = window.innerHeight;
    this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
    this.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.seed();
  }
  sprite(color) {
    if (this.sprites[color]) return this.sprites[color];
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, color); gr.addColorStop(0.25, color + 'aa'); gr.addColorStop(1, color + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (this.sprites[color] = s);
  }
  setMode(m) { this.mode = m; this.seed(); if (reduced()) this.drawStatic(); }
  seed() {
    const { w, h } = this, R = Math.random, area = Math.min(1, (w * h) / (1400 * 850));
    const n = (k) => Math.max(8, Math.round(k * (0.45 + 0.55 * area)));
    const P = [];
    const mk = (o) => P.push(Object.assign({ x: R() * w, y: R() * h, r: 1.5, a: 1, ph: R() * 6.28, vx: 0, vy: 0, kind: 'glow', c: '#ffffff' }, o));
    switch (this.mode) {
      case 'motes': for (let i = 0; i < n(70); i++) mk({ r: 1 + R() * 2.6, vy: -(6 + R() * 14), sw: 10 + R() * 20, c: ['#cfe6ff', '#ffffff', '#ffe9a8', '#c9a7f0'][i % 4] });
        // Distant drifting pages: tiny, many, faint and slow, so the temples read as enormous (nearer = a touch larger/brighter).
        for (let i = 0; i < n(34); i++) { const z = R() * R(); mk({ kind: 'scroll', r: 1.4 + z * 2.4, a: 0.18 + z * 0.32, vy: -(1.5 + z * 3), sw: 6 + z * 8, rot: R() * 6 }); }
        break;
      case 'embers': for (let i = 0; i < n(95); i++) mk({ r: 0.8 + R() * 2, vy: -(30 + R() * 70), vx: 8 + R() * 18, sw: 14, c: ['#ffb347', '#ff6a2a', '#ffd27a'][i % 3], kind: 'ember' }); break;
      case 'lanterns': for (let i = 0; i < n(14); i++) mk({ kind: 'lantern', r: 6 + R() * 8, vy: -(6 + R() * 10), sw: 14 });
        for (let i = 0; i < n(45); i++) mk({ r: 1 + R() * 1.6, vy: -(2 + R() * 6), vx: (R() - 0.5) * 10, sw: 26, c: ['#d9ff9a', '#ffe08a'][i % 2], kind: 'firefly' });
        break;
      case 'dust': for (let i = 0; i < n(80); i++) mk({ r: 0.6 + R() * 1.6, vy: 3 + R() * 6, vx: 4 + R() * 6, sw: 6, c: ['#fff6d8', '#f1d58e', '#ffffff'][i % 3] }); break;
      case 'mist': for (let i = 0; i < n(12); i++) mk({ kind: 'blob', r: 160 + R() * 240, vx: 6 + R() * 12, y: h * (0.45 + R() * 0.5), c: ['#ffffff', '#c9f0ea'][i % 2], a: 0.06 + R() * 0.07 });
        for (let i = 0; i < n(24); i++) mk({ r: 1 + R() * 1.6, vy: -(3 + R() * 5), sw: 14, c: '#ffffff' });
        break;
      case 'stars': for (let i = 0; i < n(150); i++) mk({ r: 0.5 + R() * 1.5, sw: 0, c: ['#ffffff', '#f2d8ff', '#c9e2ff'][i % 3], kind: 'star', y: R() * h * 0.8 });
        this.shoot = 3; break;
      case 'fog': for (let i = 0; i < n(12); i++) mk({ kind: 'blob', r: 180 + R() * 260, vx: 4 + R() * 8, y: h * (0.4 + R() * 0.6), c: ['#6a4f9a', '#3b2a5c'][i % 2], a: 0.08 + R() * 0.08 });
        for (let i = 0; i < n(7); i++) mk({ r: 3 + R() * 3, vy: -(1 + R() * 3), sw: 10, c: '#d8a8ff', kind: 'dim' });
        break;
      default: for (let i = 0; i < n(80); i++) { const x = w / 2 + (R() + R() + R() - 1.5) * w * 0.35; mk({ x, r: 1 + R() * 2.4, vy: -(8 + R() * 18), sw: 12, c: ['#fff1c1', '#f1d58e', '#ffffff', '#f6efdf', '#e3bf6c', '#fff8e6'][i % 6] }); }
    }
    this.parts = P;
  }
  step(dt) { this.t += dt; this.update(dt); this.draw(); }
  update(dt) {
    const { w, h } = this;
    for (const p of this.parts) {
      p.ph += dt;
      p.x += (p.vx + (p.sw ? Math.sin(p.ph * 0.8) * p.sw * 0.05 : 0)) * dt * (p.kind === 'blob' ? 1 : 1);
      p.y += p.vy * dt;
      if (p.kind === 'blob') { if (p.x - p.r > w) p.x = -p.r; continue; }
      if (p.y < -30) { p.y = h + 20; p.x = Math.random() * w; }
      if (p.y > h + 30) { p.y = -20; p.x = Math.random() * w; }
      if (p.x > w + 30) p.x = -20; if (p.x < -30) p.x = w + 20;
    }
    if (this.pulses.length) {
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        this.pulses[i].t += dt * 0.9;
        if (this.pulses[i].t >= 1) this.pulses.splice(i, 1);
      }
    }
    if (this.mode === 'stars') {
      this.shoot -= dt;
      if (this.shoot <= 0) { this.shoot = 5 + Math.random() * 6; this.meteor = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.3, t: 0 }; }
      if (this.meteor) { this.meteor.t += dt; if (this.meteor.t > 1) this.meteor = null; }
    }
  }
  draw() {
    const g = this.g; g.clearRect(0, 0, this.w, this.h);
    g.globalCompositeOperation = 'lighter';
    for (const p of this.parts) {
      let a = p.a;
      if (p.kind === 'blob') { g.globalAlpha = a; const s = this.sprite(p.c); g.drawImage(s, p.x - p.r, p.y - p.r * 0.5, p.r * 2, p.r); continue; }
      if (p.kind === 'star') a = 0.35 + 0.325 * (1 + Math.sin(p.ph * 1.3));
      else if (p.kind === 'ember') a = Math.max(0, Math.min(1, p.y / this.h)) * (0.6 + 0.4 * Math.sin(p.ph * 9));
      else if (p.kind === 'firefly') a = 0.2 + 0.8 * Math.max(0, Math.sin(p.ph * 2));
      else if (p.kind === 'dim') a = 0.3 + 0.3 * Math.sin(p.ph * 7) * Math.sin(p.ph * 3);
      else a = 0.5 + 0.5 * Math.sin(p.ph * 1.7);
      g.globalAlpha = Math.max(0, a);
      if (p.kind === 'lantern') { this.lantern(g, p); continue; }
      if (p.kind === 'scroll') { this.scroll(g, p); continue; }
      const s = this.sprite(p.c), rr = p.r * (p.kind === 'dim' ? 6 : 4) * (1 + 0.12 * Math.sin(p.ph * 1.1));
      g.drawImage(s, p.x - rr, p.y - rr, rr * 2, rr * 2);
    }
    if (this.meteor) {
      const m = this.meteor, x = m.x + m.t * 420, y = m.y + m.t * 160;
      const gr = g.createLinearGradient(x - 120, y - 46, x, y);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.9)');
      g.globalAlpha = 1 - m.t; g.strokeStyle = gr; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x - 120, y - 46); g.lineTo(x, y); g.stroke();
    }
    if (this.mode === 'prism' && this.parts.length > 10) {
      g.strokeStyle = 'rgba(241,213,142,0.10)';
      g.lineWidth = 0.8;
      const lim = Math.min(28, this.parts.length);
      for (let i = 0; i < lim; i++) {
        const a = this.parts[i];
        for (let j = i + 1; j < lim; j++) {
          const b = this.parts[j];
          const dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < 16000) {
            g.globalAlpha = (1 - Math.sqrt(d2) / 126) * 0.22;
            g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
          }
        }
      }
    }
    for (const pl of this.pulses) {
      const ease = 1 - Math.pow(1 - pl.t, 3);
      const r = 18 + ease * pl.maxR;
      g.globalAlpha = Math.max(0, (1 - pl.t) * 0.7);
      g.strokeStyle = '#fff1c1';
      g.lineWidth = 2.2 * (1 - pl.t * 0.6);
      g.beginPath(); g.arc(pl.x, pl.y, r, 0, Math.PI * 2); g.stroke();
      g.globalAlpha = Math.max(0, (1 - pl.t) * 0.35);
      g.strokeStyle = '#e3bf6c';
      g.lineWidth = 1.2;
      g.beginPath(); g.arc(pl.x, pl.y, r * 0.62, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  lantern(g, p) {
    g.globalCompositeOperation = 'lighter';
    const s = this.sprite('#ffb257'); const rr = p.r * 4;
    g.globalAlpha = 0.55; g.drawImage(s, p.x - rr, p.y - rr, rr * 2, rr * 2);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95;
    g.fillStyle = '#ffcf7a'; g.beginPath();
    const w = p.r * 1.1, h = p.r * 1.5;
    g.moveTo(p.x - w * 0.8, p.y - h * 0.5); g.quadraticCurveTo(p.x, p.y - h * 0.9, p.x + w * 0.8, p.y - h * 0.5);
    g.lineTo(p.x + w * 0.6, p.y + h * 0.5); g.lineTo(p.x - w * 0.6, p.y + h * 0.5); g.closePath(); g.fill();
    g.fillStyle = '#fff3d0'; g.fillRect(p.x - w * 0.25, p.y - h * 0.1, w * 0.5, h * 0.45);
    g.globalCompositeOperation = 'lighter';
  }
  scroll(g, p) {
    g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(p.ph * 0.5) * 0.4 + p.rot);
    // a distant page is just a pale fleck with gold edges (no ruled lines at this size)
    g.globalAlpha = p.a; g.fillStyle = '#f3e6c4'; g.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
    const e = Math.max(0.6, p.r * 0.3); g.fillStyle = '#d9b56a'; g.fillRect(-p.r - e * 0.5, -p.r * 0.55, e, p.r * 1.1); g.fillRect(p.r - e * 0.5, -p.r * 0.55, e, p.r * 1.1);
    g.restore(); g.globalCompositeOperation = 'lighter';
  }
  drawStatic() { this.draw(); }
}

/* ---------- dialogue (visual-novel style) ---------- */
function speakerFor(opts) {
  if (opts.kind === 'guide') {
    const desk = irishnuPortraitPath();
    const photo = irishnuPhoto();
    const deskAttr = desk ? ` data-ar-desk="${esc(desk)}"` : '';
    return {
      name: GUIDE.label, title: GUIDE.title, tree: GUIDE.dialogue, key: null, el: '.ar-guide',
      portrait: photo ? `<img src="${esc(GUIDE_ART.avatar)}" alt="" class="ar-gport" style="object-position:50% 40%" onerror="this.onerror=null;this.src='${esc(photo)}'">` : figureSvg('irishnu', 'pirs', true),
      stage: photo ? { src: photo, label: `${GUIDE.label} ${GUIDE.title}`, wide: true, desk } : null,
      guide: true
    };
  }
  if (opts.kind === 'host') {
    const r = realmById(opts.realm);
    const g = r.guardian;
    const desk = portraitDesk(r);
    const photo = portraitFor(r);
    const deskAttr = desk ? ` data-ar-desk="${esc(desk)}"` : '';
    return { name: g.name, title: g.source === 'notes' ? `${guardianRole(r)} · ${g.warrior}` : `${g.title} · Shadow Realm`, tree: guardianDialogueFor(r, world()),
      portrait: photo ? `<img src="${esc(photo)}" alt="" class="ar-gport"${deskAttr}>` : figureSvg(FIGURE_FOR[r.id], 'p' + r.id, true),
      key: reflectionKey(todayIso(), r.id), el: '.ar-realmui .ar-host',
      stage: photo ? { src: photo, label: guardianLine(r), wide: true, desk } : null, realm: r };
  }
  const v = opts.virtue;
  return { name: advisorTitle(v), title: `${realmById(v.realm).name} Realm`, tree: advisorDialogue(v, world()),
    portrait: `<img src="${v.portrait}" alt="">`, key: advisorKey(todayIso(), v), el: `.ar-adv[data-slug="${v.slug}"]`, virtue: v };
}

function openDialogue(opts) {
  closeDialogue(true);
  rememberFocus();
  const sp = speakerFor(opts);
  const fv = opts.kind === 'guide' && !!sp.tree.firstStart && firstVisit();
  const pick = (k) => (sp.tree[k] && sp.tree.nodes[sp.tree[k]] ? sp.tree[k] : null);
  const first = (opts.arrival && (fv ? pick('firstArrivalStart') : pick('arrivalStart'))) || (fv && pick('firstStart')) || sp.tree.start;
  S.dlg = { ...sp, opts, ctx: tokenContext(new Date(), undefined, visitorName()), node: first, firstVisit: fv };
  const d = $('.ar-dlg');
  d.classList.toggle('ar-dlg-photo', !!sp.virtue);
  $('.ar-dlg-portrait').innerHTML = sp.portrait;
  const gp = $('.ar-dlg-portrait .ar-gport');
  if (gp) gp.addEventListener('error', () => {
    S.badPortraits.add(gp.getAttribute('src'));
    if (sp.realm) $('.ar-dlg-portrait').innerHTML = figureSvg(FIGURE_FOR[sp.realm.id], 'p' + sp.realm.id, true);
    else if (sp.guide) $('.ar-dlg-portrait').innerHTML = figureSvg('irishnu', 'pirs', true);
  }, { once: true });
  $('.ar-dlg-name').innerHTML = `${esc(sp.name)}<span>${esc(sp.title)}</span>`;
  const consultRes = markConsultedForRealmOrVirtue(world(), {
    realmId: sp.virtue ? sp.virtue.realm : (opts.realm || ''),
    virtueSlug: sp.virtue ? sp.virtue.slug : ''
  });
  if (consultRes.changed) setWorld(consultRes.state);
  renderDlgActions(sp.virtue || null);
  d.setAttribute('aria-label', `Conversation with ${sp.name}`);
  d.hidden = false;
  root.classList.add('ar-talking');
  const el = sp.el && root.querySelector(sp.el);
  if (el) el.classList.add('speaking');
  if (sp.virtue) showStage({ src: sp.virtue.portrait, label: advisorTitle(sp.virtue), wide: !!sp.virtue.wide });
  else if (sp.stage && !opts.arrival) showStage(sp.stage);
  hint('');
  sound.ui('open');
  renderNode(S.dlg.node);
}

function showStage({ src, label, wide, desk }) {
  const st = $('.ar-stage');
  const deskAttr = desk ? ` data-ar-desk="${esc(desk)}"` : '';
  st.innerHTML = `<div class="ar-stage-frame${wide ? ' wide' : ''}"><img src="${esc(src)}" alt="Portrait of ${/^Advisor/.test(label) ? 'the ' : ''}${esc(label)}"${deskAttr}></div><div class="ar-stage-name">${esc(label)}</div>`;
  st.hidden = false;
  const img = st.querySelector('img');
  img.addEventListener('error', () => {
    const failed = img.getAttribute('src');
    if (failed) S.badPortraits.add(failed);
    if (desk && failed !== desk && !S.badPortraits.has(desk)) { img.src = desk; return; }
    st.classList.remove('show'); st.hidden = true; st.innerHTML = '';
  });
  requestAnimationFrame(() => { placeStage(); st.classList.add('show'); });
}

/** Phones: centre the stage portrait in the gap between the header subtitle and the dialogue panel,
    with even gaps above and below (shrinks the card if the gap is short). */
function placeStage() {
  const st = root && $('.ar-stage');
  const frame = st && st.querySelector('.ar-stage-frame');
  if (!frame) return;
  frame.style.width = ''; st.style.top = ''; st.style.transform = '';
  if (window.innerWidth >= 700 || st.hidden) return;
  const head = $('.ar-top').getBoundingClientRect().bottom;
  const d = $('.ar-dlg');
  // layout box, not the rect: the panel slides in with a transform, so its rect is still moving here
  const dlgTop = d && !d.hidden ? root.clientHeight - d.offsetHeight - (parseFloat(getComputedStyle(d).bottom) || 0) : window.innerHeight;
  const gap = dlgTop - head, pad = 14;
  const r = frame.getBoundingClientRect();
  const aspect = r.width / r.height;
  if (r.height > gap - pad * 2) frame.style.width = `${Math.max(60, (gap - pad * 2) * aspect)}px`;
  st.style.top = `${(head + dlgTop) / 2}px`;
  st.style.transform = 'translate(-50%, -50%)';
  // centre the card itself (the stage box may carry a hidden caption / padding)
  const fr = frame.getBoundingClientRect();
  const off = (fr.top + fr.bottom) / 2 - (head + dlgTop) / 2;
  if (Math.abs(off) > 0.5) st.style.top = `${(head + dlgTop) / 2 - off}px`;
}

function closeDialogue(silent) {
  clearInterval(S.typing); S.typing = null;
  if (!root) return;
  $('.ar-dlg').hidden = true;
  $('.ar-dlg-textwrap').classList.remove('more');
  root.classList.remove('ar-talking');
  root.querySelectorAll('.speaking').forEach((e) => e.classList.remove('speaking'));
  const st = $('.ar-stage'); st.classList.remove('show'); st.hidden = true; st.innerHTML = '';
  const wasOpen = !!S.dlg;
  if (wasOpen && S.dlg.firstVisit) markFirstVisitDone(); // the first conversation has been had
  S.dlg = null;
  if (wasOpen) restoreFocus();
  if (wasOpen && !silent) { hint(S.view === 'axial' ? hubHint() : 'Tap the Guardian or an advisor to speak'); sound.ui('close'); }
  if (wasOpen && S.arrival && S.arrival.phase === 'frame') endArrival(!silent);
}

function renderNode(id) {
  const D = S.dlg; if (!D) return;
  const node = D.tree.nodes[id]; D.node = id;
  const text = fillTokens(node.text, D.ctx);
  const tEl = $('.ar-dlg-text');
  const choices = $('.ar-dlg-choices');
  const input = $('.ar-dlg-input');
  $('.ar-dlg-status').textContent = '';
  choices.innerHTML = node.choices.map((c, i) => `<button type="button" class="ar-choice" data-i="${i}"><b>${i + 1}</b>${esc(fillTokens(c.label, D.ctx))}</button>`).join('');
  choices.classList.add('pending');
  if (node.input && D.key) {
    input.hidden = false;
    input.placeholder = node.input.placeholder || '';
    input.value = readKey(D.key);
  } else input.hidden = true;
  clearInterval(S.typing);
  S.moreSeen = false; tEl.scrollTop = 0;
  const done = () => {
    clearInterval(S.typing); S.typing = null;
    tEl.textContent = text; choices.classList.remove('pending');
    requestAnimationFrame(() => updateMoreHint());
    if (!input.hidden && !matchMedia('(pointer: coarse)').matches) input.focus({ preventScroll: true });
    else { const b = choices.querySelector('.ar-choice'); if (b && !matchMedia('(pointer: coarse)').matches) b.focus({ preventScroll: true }); }
  };
  S.finishTyping = done;
  if (reduced()) return done();
  let i = 0; tEl.textContent = '';
  S.typing = setInterval(() => {
    i += 2; tEl.textContent = text.slice(0, i);
    if (i >= text.length) done(); else if (i % 16 === 0) updateMoreHint();
  }, 18);
}
function finishTyping() { if (S.typing && S.finishTyping) S.finishTyping(); }

/** v71: a calm "Scroll for more" hint under the dialogue text, only while the text actually
    overflows its box and the visitor has not yet scrolled to the end (short phones mostly). */
function updateMoreHint(fromScroll) {
  const t = root && $('.ar-dlg-text');
  const w = t && t.parentElement;
  if (!w || !S.dlg) { if (w) w.classList.remove('more'); return; }
  const over = t.scrollHeight > t.clientHeight + 4; // a few px is line-height rounding, not hidden text
  const atEnd = t.scrollTop + t.clientHeight >= t.scrollHeight - 4;
  if (fromScroll && over && atEnd) S.moreSeen = true;
  w.classList.toggle('more', over && !atEnd && !S.moreSeen);
}

function choose(i) {
  const D = S.dlg; if (!D) return;
  if (S.typing) { finishTyping(); return; }
  const node = D.tree.nodes[D.node];
  const c = node.choices[i]; if (!c) return;
  if (c.save && D.key) {
    const ok = writeKey(D.key, $('.ar-dlg-input').value);
    $('.ar-dlg-status').textContent = ok ? 'Kept for today, in this browser only' : 'Could not save';
    const realm = D.virtue ? D.virtue.realm : (D.opts.realm || null);
    if (realm) { const g = root.querySelector(`.ar-gate[data-realm="${realm}"]`); if (g) g.classList.toggle('done', realmDone(realm)); }
  }
  if (D.opts.kind === 'guide') { try { localStorage.setItem(MET_KEY, '1'); } catch { /* ignore */ } }
  const next = fillTokens(c.next, D.ctx);
  if (next === '@close') return closeDialogue();
  if (next === '@hub') { closeDialogue(true); return travel('axial'); }
  if (next === '@hall') { closeDialogue(true); return openHall(); }
  if (next === '@creed') { closeDialogue(true); return openCreed(); }
  if (next.startsWith('@realm:')) { closeDialogue(true); return travel(next.slice(7)); }
  sound.ui('tap');
  renderNode(next);
}

function openAdvisor(slug) {
  const v = virtueBySlug(slug);
  if (!v || !v.portrait) return;
  openDialogue({ kind: 'advisor', virtue: v });
}

/* ---------- Hall of Virtues ---------- */
function openHall() {
  closeDialogue(true);
  rememberFocus();
  $('.ar-creed').hidden = true;
  renderHall('all');
  const h = $('.ar-hall'); h.hidden = false; h.scrollTop = 0;
  fitHallNames();
  requestAnimationFrame(() => h.classList.add('show'));
  const c = h.querySelector('.ar-panel-close'); if (c) c.focus({ preventScroll: true });
  sound.ui('open'); syncSound();
}

function renderHall(filter) {
  const list = filter === 'all' ? VIRTUES : VIRTUES.filter((v) => v.realm === filter);
  const revealed = VIRTUES.filter((v) => v.portrait).length;
  const realmsIn = REALMS.filter((r) => VIRTUES.some((v) => v.realm === r.id));
  $('.ar-hall').innerHTML =
    `<button type="button" class="ar-btn ar-panel-close" data-act="panel-close" aria-label="Close the Hall of Virtues">✕</button>` +
    `<div class="ar-panel-inner"><h2>Hall of Virtues</h2>` +
    `<p class="ar-hall-lead">${esc(HALL_LEAD)}</p>` +
    `<p class="ar-hall-count">${VIRTUES.length} virtues · ${revealed} advisors revealed · ${Object.keys(world().kindled).length} kindled</p>` +
    `<p class="ar-hall-you"><span class="ar-hall-you-t"></span> <button type="button" class="ar-linkbtn" data-act="name">Change</button>` +
    `<span class="ar-hall-sep" aria-hidden="true">·</span><button type="button" class="ar-linkbtn" data-act="meet-again">Meet ${esc(guideLabel())} again</button>` +
    (isFamilyGuide() ? `<span class="ar-hall-sep" aria-hidden="true">·</span><button type="button" class="ar-linkbtn" data-act="guide-default">Use the default guide</button>` : '') + `</p>` +
    `<p class="ar-hall-replay" role="status" aria-live="polite"></p>` +
    `<div class="ar-filters"><button type="button" class="ar-filter${filter === 'all' ? ' on' : ''}" data-realm="all">All</button>` +
    realmsIn.map((r) => `<button type="button" class="ar-filter${filter === r.id ? ' on' : ''}" data-realm="${r.id}"><i></i>${esc(r.name)}</button>`).join('') + `</div>` +
    `<div class="ar-vgrid">` + list.map((v) => {
      const r = realmById(v.realm);
      const art = v.portrait
        ? `<img src="${v.portrait}" alt="" loading="lazy" decoding="async">`
        : `${gateGlyph(v.realm)}<em>portrait not yet revealed</em>`;
      // The essence is an overlay inside the fixed art frame (never grows the card); see .ar-vess.
      const lit = !!world().kindled[v.slug];
      return `<button type="button" class="ar-vcard${v.portrait ? ' has' : ''}${lit ? ' lit' : ''}" data-slug="${v.slug}" ${v.portrait ? `aria-label="Speak with the ${esc(advisorTitle(v))}"` : `aria-label="${esc(v.name)}: portrait not yet revealed"`}>` +
        `<span class="ar-vart${v.portrait ? '' : ' ar-vveil'}">${art}<span class="ar-vess">${esc(v.essence)}</span>${lit ? '<i class="ar-lit-star" aria-hidden="true">✦</i>' : ''}</span>` +
        `<span class="ar-vname">${esc(v.name)}</span><span class="ar-vrealm"><i></i>${esc(r.name)}</span></button>`;
    }).join('') + `</div></div>`;
  renderHallName();
  fitHallNames();
}
/** "Aretoria calls you Ada" (textContent: the stored name is never parsed as HTML). */
function renderHallName() {
  const t = root && $('.ar-hall-you-t'); if (!t) return;
  const n = visitorName();
  t.textContent = n ? `Aretoria calls you ${n}.` : `Aretoria calls you ${NAME_FALLBACK}.`;
}

/** Uniform Hall cards: a name that would overflow its one line is scaled down to fit (card size never changes). */
function fitHallNames() {
  const hall = $('.ar-hall');
  if (!hall || hall.hidden) return;
  hall.querySelectorAll('.ar-vname').forEach((el) => {
    el.style.fontSize = '';
    const cw = el.clientWidth, sw = el.scrollWidth;
    if (cw && sw > cw + 0.5) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * Math.max(0.68, (cw - 1) / sw)).toFixed(2)}px`;
  });
}

function hallPick(slug) {
  const v = virtueBySlug(slug); if (!v) return;
  if (!v.portrait) {
    const card = root.querySelector(`.ar-vcard[data-slug="${slug}"]`);
    if (card) card.classList.toggle('open');
    sound.ui('tap');
    return;
  }
  closePanels(true);
  const go = S.view === v.realm ? Promise.resolve() : travel(v.realm);
  Promise.resolve(go).then(() => openAdvisor(slug));
}

/* ---------- Creed ---------- */
function openCreed() {
  closeDialogue(true);
  rememberFocus();
  $('.ar-hall').hidden = true;
  const c = $('.ar-creed');
  c.innerHTML =
    `<button type="button" class="ar-btn ar-panel-close" data-act="panel-close" aria-label="Close the Creed">✕</button>` +
    `<article class="ar-tablet"><div class="ar-tablet-orn" aria-hidden="true">✦</div>${CREED_FRAME ? `<div class="ar-creed-frame">${esc(CREED_FRAME)}</div>` : ''}<h2>${esc(CREED.title)}</h2>` +
    CREED.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('') +
    `<div class="ar-tablet-rule" aria-hidden="true"><span></span>❦<span></span></div>` +
    `<div class="ar-affirm">${CREED.affirmation.map((l) => `<p>${esc(l)}</p>`).join('')}</div>` +
    `<div class="ar-tablet-orn" aria-hidden="true">✦</div></article>`;
  c.hidden = false; c.scrollTop = 0;
  requestAnimationFrame(() => c.classList.add('show'));
  c.querySelector('.ar-panel-close').focus({ preventScroll: true });
  sound.ui('open'); syncSound();
}

function rememberFocus() {
  const a = document.activeElement;
  if (a && a !== document.body && root.contains(a) && !a.closest('.ar-panel, .ar-dlg')) S.ret = a;
}
function restoreFocus() {
  const r = S.ret; S.ret = null;
  if (!S.open) return;
  const t = r && r.isConnected && r.offsetParent !== null ? r : root; // v73: never fall back onto the Leave button
  t.focus({ preventScroll: true });
}

function closePanels(quiet) {
  if (!root) return;
  if (S.citadel) { S.citadel.destroy(); S.citadel = null; }
  closeAttunement();
  let was = false;
  ['.ar-hall', '.ar-creed', '.ar-quests', '.ar-sanctuary', '.ar-oracle'].forEach((s) => { const p = $(s); if (p && !p.hidden) was = true; if (p) { p.classList.remove('show'); p.hidden = true; } });
  if (was) { restoreFocus(); if (!quiet) sound.ui('close'); syncSound(); }
}

/* ---------- World state, Quests, Sanctuary & Axis Oracle ---------- */
function world() {
  if (!S.world) S.world = loadWorldState();
  return S.world;
}
function setWorld(next) {
  S.world = next;
  saveWorldState(next);
  if (S.open && S.view === 'axial') renderHub();
  else if (S.open && S.view && S.view !== 'axial') renderRealmUI(S.view);
}
function pulseAt(el) {
  if (!S.fx) return;
  if (el && el.getBoundingClientRect) {
    const r = el.getBoundingClientRect();
    S.fx.pulse(r.left + r.width / 2, r.top + r.height / 2);
  } else {
    S.fx.pulse();
  }
}
function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}
function fallbackCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return !!ok;
  } catch { return false; }
}
function renderDlgActions(virtue) {
  const bar = root && $('.ar-dlg-actions');
  if (!bar) return;
  if (!virtue) { bar.hidden = true; bar.innerHTML = ''; return; }
  const lit = !!world().kindled[virtue.slug];
  bar.innerHTML =
    `<button type="button" class="ar-act-chip${lit ? ' lit' : ''}" data-act="kindle" data-slug="${virtue.slug}">✦ ${lit ? 'Kindled' : 'Kindle virtue'}</button>` +
    `<button type="button" class="ar-act-chip" data-act="start-quest" data-slug="${virtue.slug}">⚔ Start quest</button>`;
  bar.hidden = false;
}
function handleKindle(slug, el) {
  const res = kindleVirtue(world(), slug, todayIso());
  setWorld(res.state);
  pulseAt(el);
  sound.ui('gate');
  if (S.dlg && S.dlg.virtue && S.dlg.virtue.slug === slug) {
    renderDlgActions(S.dlg.virtue);
    const st = $('.ar-dlg-status');
    if (st) st.textContent = res.newlyKindled ? 'Virtue kindled in your Sanctuary (+1 Light).' : 'Flame tended in your Sanctuary.';
  }
  if (!$('.ar-oracle').hidden) renderOracle();
  if (!$('.ar-hall').hidden) renderHall('all');
}

function openWorldPanel(sel, renderFn) {
  closeDialogue(true);
  rememberFocus();
  ['.ar-hall', '.ar-creed', '.ar-quests', '.ar-sanctuary', '.ar-oracle'].forEach((s) => {
    const p = $(s); if (p && s !== sel) { p.classList.remove('show'); p.hidden = true; }
  });
  renderFn();
  const p = $(sel);
  p.hidden = false; p.scrollTop = 0;
  requestAnimationFrame(() => p.classList.add('show'));
  const c = p.querySelector('.ar-panel-close'); if (c) c.focus({ preventScroll: true });
  sound.ui('open'); syncSound();
}

function hubWhisperHtml(w) {
  const wh = guideWhisper(w, todayIso());
  return `<button type="button" class="ar-whisper" data-act="${wh.action}" aria-label="${esc(wh.text)}"><span class="ar-whisper-dot" aria-hidden="true">✦</span><span>${esc(wh.text)}</span></button>`;
}

function openAttunement(cfg) {
  closeAttunement();
  S.attuneCfg = cfg;
  const el = $('.ar-attune');
  el.innerHTML =
    `<div class="ar-attune-card">` +
      `<button type="button" class="ar-btn ar-panel-close" data-act="attune-close" aria-label="Cancel attunement">✕</button>` +
      `<div class="ar-wcard-kicker">Resonance Attunement</div>` +
      `<h3>${esc(cfg.title || 'Attune Virtue')}</h3>` +
      `<p class="ar-attune-sub">${esc(cfg.sub || 'Tap the astrolabe when the starlight crosses the golden Axis gate.')}</p>` +
      `<div class="ar-attune-stage" data-act="attune-tap" role="button" tabindex="0" aria-label="Tap to align harmonic beat"><canvas class="ar-attune-canvas"></canvas></div>` +
      `<p class="ar-attune-hint" role="status" aria-live="polite">Beat 1 of 3 · Tap or press Space at the top gate</p>` +
      `<button type="button" class="ar-linkbtn ar-attune-skip" data-act="attune-quiet">Seal quietly</button>` +
    `</div>`;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('show'));
  const canvas = el.querySelector('.ar-attune-canvas');
  const hintEl = el.querySelector('.ar-attune-hint');
  S.attune = mountAttunement(canvas, {
    onBeat(step) {
      sound.attuneHit(step);
      if (S.fx) S.fx.pulse();
      if (hintEl) hintEl.textContent = step < 3 ? `Harmonic ${step} aligned · ${3 - step} remaining` : 'Resonance complete.';
    },
    onMiss() {
      sound.ui('tap');
      if (hintEl) hintEl.textContent = 'Wait for the starlight to enter the golden gate at the top.';
    },
    onComplete() {
      sound.attuneComplete();
      const fn = S.attuneCfg && S.attuneCfg.onFinish;
      closeAttunement();
      if (fn) fn();
    }
  });
}
function closeAttunement() {
  if (S.attune) { S.attune.destroy(); S.attune = null; }
  S.attuneCfg = null;
  const el = root && $('.ar-attune');
  if (el) { el.classList.remove('show'); el.hidden = true; }
}

function openQuests() {
  const w = world();
  const seen = new Set((w.crossroads || []).map((c) => c.id));
  const nextUnseen = CROSSROADS.findIndex((c) => !seen.has(c.id));
  if (nextUnseen >= 0 && !S.crOutcome) S.crIdx = nextUnseen;
  openWorldPanel('.ar-quests', renderQuests);
}

function renderQuests() {
  const w = world();
  const today = todayIso();
  const trial = dailyTrialFor(today, S.trialSalt);
  const active = (w.quests || []).filter((q) => !q.completedAt);
  const done = (w.quests || []).filter((q) => !!q.completedAt);
  const crDone = Array.isArray(w.crossroads) ? w.crossroads : [];
  const arch = ARCHETYPES.find((a) => a.id === S.questArch) || ARCHETYPES[0];
  const d = CROSSROADS[S.crIdx % CROSSROADS.length];
  const dom = dominantTemple(w);

  const tabsHtml =
    `<div class="ar-qtabs">` +
      `<button type="button" class="ar-qtab${S.questTab === 'crossroads' ? ' on' : ''}" data-act="quest-tab" data-tab="crossroads">✦ Crossroads (${crDone.length}/${CROSSROADS.length})</button>` +
      `<button type="button" class="ar-qtab${S.questTab === 'forge' ? ' on' : ''}" data-act="quest-tab" data-tab="forge">⚔ Daily &amp; Quests (${active.length})</button>` +
      `<button type="button" class="ar-qtab${S.questTab === 'log' ? ' on' : ''}" data-act="quest-tab" data-tab="log">◈ Chronicle (${done.length + crDone.length})</button>` +
    `</div>`;

  let bodyHtml = '';
  if (S.questTab === 'crossroads') {
    const out = S.crOutcome;
    bodyHtml =
      `<div class="ar-cr-nav">` +
        `<button type="button" class="ar-wbtn sm" data-act="cr-prev">‹ Prev</button>` +
        `<span>Crossroads ${S.crIdx + 1} of ${CROSSROADS.length}${dom ? ` · Resonance: ${esc(dom.name)}` : ''}</span>` +
        `<button type="button" class="ar-wbtn sm" data-act="cr-next">Next ›</button>` +
      `</div>` +
      (out
        ? `<div class="ar-wcard ar-trial-card ar-tilt">` +
            `<div class="ar-wcard-kicker">Path Chosen · ${esc(out.virtue.name)} (${esc(realmById(out.virtue.realm).name)} Realm)</div>` +
            `<h3>${esc(out.dilemma.title)}</h3>` +
            `<p class="ar-cr-outcome">${esc(out.option.outcome)}</p>` +
            `<p class="ar-wsub">${out.newlyChosen ? '+2 Sanctuary Light awarded and virtue kindled in your Citadel.' : 'Virtue flame tended in your Citadel.'}</p>` +
            `<div class="ar-wcard-row">` +
              `<button type="button" class="ar-wbtn primary" data-act="cr-carry" data-slug="${out.virtue.slug}" data-title="${esc(out.dilemma.title)}">⚔ Carry into Real-World Quest</button>` +
              `<button type="button" class="ar-wbtn" data-act="cr-next">Next Crossroads ›</button>` +
            `</div>` +
          `</div>`
        : `<div class="ar-wcard ar-trial-card">` +
            `<div class="ar-wcard-kicker">Dilemma · Competing Virtues</div>` +
            `<h3>${esc(d.title)}</h3>` +
            `<p class="ar-cr-scene">${esc(d.scene)}</p>` +
          `</div>` +
          `<div class="ar-cr-opts">` +
            d.options.map((o) => {
              const v = virtueBySlug(o.virtue);
              const r = realmById(v.realm);
              const chosen = crDone.some((c) => c.id === d.id && c.virtue === o.virtue);
              return `<button type="button" class="ar-cr-opt ar-tilt${chosen ? ' chosen' : ''}" data-act="cr-choose" data-did="${d.id}" data-slug="${o.virtue}">` +
                `<div class="ar-cr-vhead"><strong>${esc(v.name)}</strong><span>${esc(r.name)} Realm${chosen ? ' · Chosen' : ''}</span></div>` +
                `<div class="ar-cr-stance">${esc(o.stance)}</div>` +
                `<p class="ar-cr-counsel">"${esc(o.counsel)}"</p>` +
              `</button>`;
            }).join('') +
          `</div>`);
  } else if (S.questTab === 'forge') {
    bodyHtml =
      `<div class="ar-wcard ar-trial-card">` +
        `<div class="ar-wcard-kicker">Today's Trial · ${esc(trial.realm.name)} Realm</div>` +
        `<h3>${esc(trial.title)}</h3>` +
        `<p>${esc(trial.invite)}</p>` +
        `<div class="ar-wcard-row">` +
          `<button type="button" class="ar-wbtn primary" data-act="trial-accept">⚔ Accept Daily Trial</button>` +
          `<button type="button" class="ar-wbtn" data-act="trial-next">Draw another</button>` +
        `</div>` +
      `</div>` +
      `<div class="ar-wcard">` +
        `<div class="ar-wcard-kicker">Forge a Quest</div>` +
        `<p class="ar-wsub">Pick what you are facing right now:</p>` +
        `<div class="ar-arch-grid">` +
          ARCHETYPES.map((a) => `<button type="button" class="ar-arch-chip${a.id === S.questArch ? ' on' : ''}" data-act="quest-arch" data-arch="${a.id}">${esc(a.label)}</button>`).join('') +
        `</div>` +
        `<label class="ar-wlabel">Optional focus: ${esc(arch.prompt)}</label>` +
        `<div class="ar-forge-row">` +
          `<input type="text" class="ar-winput ar-q-focus" maxlength="120" placeholder="One short line (kept only in this browser)">` +
          `<button type="button" class="ar-wbtn primary" data-act="quest-forge">Forge Quest</button>` +
        `</div>` +
      `</div>` +
      `<h3 class="ar-wsec">Active Quests <span>(${active.length})</span></h3>` +
      (active.length ? active.map((q) => {
        const v = virtueBySlug(q.virtueSlug);
        const r = realmById(q.realm);
        return `<article class="ar-wcard ar-qcard">` +
          `<div class="ar-qhead"><div><div class="ar-wcard-kicker">${esc(r ? r.name : q.realm)} Realm · ${esc(v ? v.name : q.virtueSlug)}</div><h4>${esc(q.title)}</h4></div>` +
          `<button type="button" class="ar-linkbtn" data-act="quest-remove" data-qid="${esc(q.id)}">Remove</button></div>` +
          (q.focus ? `<p class="ar-qfocus">Focus: ${esc(q.focus)}</p>` : '') +
          `<ol class="ar-qsteps">` +
            `<li class="${q.steps[0].done ? 'done' : ''}"><button type="button" class="ar-qcheck" data-act="quest-step" data-qid="${esc(q.id)}" data-sid="consult">${q.steps[0].done ? '✓' : ''}</button><span>${esc(q.steps[0].label)}</span><button type="button" class="ar-wbtn sm" data-act="quest-go" data-realm="${esc(q.realm)}" data-slug="${esc(q.virtueSlug)}">Go</button></li>` +
            `<li class="${q.steps[1].done ? 'done' : ''}"><button type="button" class="ar-qcheck" data-act="quest-step" data-qid="${esc(q.id)}" data-sid="act">${q.steps[1].done ? '✓' : ''}</button><span>${esc(q.steps[1].label)}</span></li>` +
            `<li class="${q.steps[2].done ? 'done' : ''}"><span class="ar-qcheck static">✦</span><span>${esc(q.steps[2].label)}</span></li>` +
          `</ol>` +
          `<div class="ar-forge-row"><input type="text" class="ar-winput ar-q-ref" data-qid="${esc(q.id)}" maxlength="240" placeholder="Optional reflection line before sealing"><button type="button" class="ar-wbtn primary" data-act="quest-seal" data-qid="${esc(q.id)}">✦ Attune &amp; Seal (+2 Light)</button></div>` +
        `</article>`;
      }).join('') : `<p class="ar-wempty">No active quests yet. Accept today's trial or forge one above.</p>`);
  } else {
    bodyHtml =
      `<h3 class="ar-wsec">Crossroads Chronicle <span>(${crDone.length})</span></h3>` +
      (crDone.length
        ? `<div class="ar-qlog">` + crDone.map((c) => {
            const v = virtueBySlug(c.virtue);
            return `<div class="ar-qlog-row"><b>✦ ${esc(c.title)}</b><span>${esc(c.at || '')}</span><p>Guided by ${esc(v ? v.name : c.virtue)} (${esc(realmById(c.realm).name)} Realm)</p></div>`;
          }).join('') + `</div>`
        : `<p class="ar-wempty">No Crossroads walked yet.</p>`) +
      `<h3 class="ar-wsec">Sealed Quests <span>(${done.length})</span></h3>` +
      (done.length
        ? `<div class="ar-qlog">` + done.slice(0, 16).map((q) => `<div class="ar-qlog-row"><b>✦ ${esc(q.title)}</b><span>${esc(q.completedAt || '')}</span>${q.reflection ? `<p>"${esc(q.reflection)}"</p>` : ''}</div>`).join('') + `</div>`
        : `<p class="ar-wempty">No sealed quests yet.</p>`);
  }

  $('.ar-quests').innerHTML =
    `<button type="button" class="ar-btn ar-panel-close" data-act="panel-close" aria-label="Close Quests">✕</button>` +
    `<div class="ar-panel-inner ar-wpanel">` +
      `<h2>Quests &amp; Crossroads</h2>` +
      `<p class="ar-hall-lead">Face competing virtues at the Crossroads or forge a 3-step quest for something real in your week.</p>` +
      tabsHtml + bodyHtml +
    `</div>`;
}

function openSanctuary() {
  if (S.citadel) { S.citadel.destroy(); S.citadel = null; }
  openWorldPanel('.ar-sanctuary', () => renderSanctuary());
}

function renderSanctuary(statusMsg = '') {
  const w = world();
  const light = computeLight(w);
  const rank = pilgrimRank(w);
  const kindledTotal = Object.keys(w.kindled).length;
  const lms = unlockedLandmarks(w);
  const sel = lms.find((l) => l.id === S.sanSel) || lms[0];
  const selTemple = S.sanTemple ? realmProgress(w, S.sanTemple) : null;
  const selTempleObj = S.sanTemple ? realmById(S.sanTemple) : null;
  const temples = REALM_ORDER.map((id) => ({ r: realmById(id), p: realmProgress(w, id) }));

  if (S.citadel) { S.citadel.destroy(); S.citadel = null; }

  $('.ar-sanctuary').innerHTML =
    `<button type="button" class="ar-btn ar-panel-close" data-act="panel-close" aria-label="Close Sanctuary">✕</button>` +
    `<div class="ar-panel-inner ar-wpanel">` +
      `<h2>Your Sanctuary Citadel</h2>` +
      `<p class="ar-hall-lead">Orbit your living 3D citadel. Every kindled virtue raises its temple obelisk; every landmark you build rises on the outer ring.</p>` +
      `<div class="ar-san-stats"><span><b>${esc(rank)}</b></span><span><b>${light}</b> Light</span><span><b>${kindledTotal}</b>/81 Virtues</span><span><b>${Object.keys(w.landmarks).length}</b>/${LANDMARKS.length} Landmarks</span></div>` +
      `<div class="ar-citadel-wrap"><canvas class="ar-citadel-canvas" aria-label="Interactive 3D Sanctuary Citadel. Drag to orbit, tap temples or landmarks."></canvas></div>` +
      (selTemple && selTempleObj
        ? `<div class="ar-wcard ar-trial-card">` +
            `<div class="ar-wcard-kicker">Temple Focus · ${esc(selTempleObj.temple)}</div>` +
            `<h3>${esc(selTempleObj.name)} · ${esc(selTemple.rank)} (${selTemple.kindled}/${selTemple.total})</h3>` +
            `<p class="ar-wsub">${selTemple.kindled ? 'Kindled: ' + selTemple.virtues.filter((v) => w.kindled[v.slug]).map((v) => v.name).join(', ') : 'No virtues kindled in this temple yet. Enter to speak with its advisors.'}</p>` +
            `<div class="ar-wcard-row"><button type="button" class="ar-wbtn primary" data-act="san-temple-go" data-realm="${selTempleObj.id}">Enter ${esc(selTempleObj.name)} Realm</button></div>` +
          `</div>`
        : '') +
      `<div class="ar-san-lmpills">` +
        lms.map((l) => `<button type="button" class="ar-lm-pill${l.id === sel.id ? ' on' : ''}${l.placed ? ' placed' : ''}" data-landmark="${l.id}">${l.placed ? '✦ ' : (l.unlocked ? '+ ' : '')}${esc(l.placed ? l.placed.title : l.name)}</button>`).join('') +
      `</div>` +
      `<div class="ar-wcard ar-san-inspector">` +
        `<div class="ar-wcard-kicker">Landmark · ${sel.placed ? 'Placed' : (sel.unlocked ? 'Unlocked' : `Unlocks at ${sel.need} Light`)}</div>` +
        `<h3>${esc(sel.placed ? sel.placed.title : sel.name)}</h3>` +
        `<p>${esc(sel.desc)}</p>` +
        (sel.placed && sel.placed.note ? `<p class="ar-san-insc">"${esc(sel.placed.note)}"</p>` : '') +
        (sel.unlocked
          ? `<div class="ar-san-form">` +
              `<input type="text" class="ar-winput ar-san-lm-title" maxlength="48" value="${esc(sel.placed ? sel.placed.title : sel.name)}" placeholder="Landmark title">` +
              `<input type="text" class="ar-winput ar-san-lm-note" maxlength="160" value="${esc(sel.placed ? sel.placed.note : '')}" placeholder="Short personal inscription (optional)">` +
              `<button type="button" class="ar-wbtn primary" data-act="lm-place" data-lmid="${sel.id}">${sel.placed ? 'Update Landmark' : 'Raise Landmark in 3D Citadel'}</button>` +
            `</div>`
          : `<p class="ar-wsub">Gather ${Math.max(1, sel.need - light)} more Light (walk a Crossroads, kindle virtues, or seal quests) to raise this monument.</p>`) +
      `</div>` +
      `<div class="ar-san-tgrid">` +
        temples.map(({ r, p }) =>
          `<button type="button" class="ar-san-tcard" data-realm="${r.id}"><strong>${esc(r.name)}</strong><span>${p.kindled} / ${p.total}</span><em>${esc(p.rank)}</em></button>`
        ).join('') +
      `</div>` +
      `<div class="ar-wcard">` +
        `<div class="ar-wcard-kicker">Carry Your Light</div>` +
        `<div class="ar-wcard-row">` +
          `<button type="button" class="ar-wbtn primary" data-act="copy-log">Copy for Captain's Log</button>` +
          `<button type="button" class="ar-wbtn" data-act="san-backup-toggle">${S.sanBackupOpen ? 'Hide Backup' : 'Export / Import Backup'}</button>` +
        `</div>` +
        `<p class="ar-san-status" role="status" aria-live="polite">${esc(statusMsg)}</p>` +
        (S.sanBackupOpen ? `<div class="ar-san-backup"><textarea class="ar-winput ar-san-backup-text" rows="4" placeholder="Paste a backup JSON here to restore, or tap Export."></textarea><div class="ar-wcard-row"><button type="button" class="ar-wbtn" data-act="san-export">Export Backup</button><button type="button" class="ar-wbtn primary" data-act="san-import">Restore Backup</button></div></div>` : '') +
      `</div>` +
    `</div>`;

  const canvas = $('.ar-citadel-canvas');
  if (canvas) {
    S.citadel = mountCitadel(canvas, () => sanctuary3DModel(world()), {
      selectedTemple: S.sanTemple,
      selectedLandmark: sel.id,
      onSelectTemple(id) {
        S.sanTemple = id;
        sound.ui('tap');
        renderSanctuary();
      },
      onSelectLandmark(id) {
        S.sanSel = id;
        S.sanTemple = '';
        sound.ui('tap');
        renderSanctuary();
      },
      onAxis() { openOracle(); },
      onShadow() { closePanels(true); travel('shadow'); }
    });
  }
}

function openOracle() {
  if (!S.oracleSlug) {
    const w = world();
    S.oracleSlug = (w.draws && w.draws.lastSlug) || dailyTrialFor(todayIso()).virtue.slug;
  }
  openWorldPanel('.ar-oracle', () => renderOracle(false));
}
function renderOracle(fresh = false) {
  const w = world();
  const v = virtueBySlug(S.oracleSlug) || VIRTUES[0];
  const r = realmById(v.realm);
  const lit = !!w.kindled[v.slug];
  $('.ar-oracle').innerHTML =
    `<button type="button" class="ar-btn ar-panel-close" data-act="panel-close" aria-label="Close Axis Oracle">✕</button>` +
    `<div class="ar-panel-inner ar-wpanel ar-oracle-wrap">` +
      `<h2>The Axis Oracle</h2>` +
      `<p class="ar-hall-lead">Draw one of the eighty-one virtues from the central axis when you want a quiet starting point.</p>` +
      `<div class="ar-oracle-medallion${fresh ? ' spin' : ''}" aria-hidden="true"><span>✦</span></div>` +
      `<div class="ar-wcard ar-oracle-card ar-tilt">` +
        `<div class="ar-wcard-kicker">${esc(r.name)} Realm · ${esc(r.temple)}</div>` +
        `<h3>${esc(v.name)}</h3>` +
        `<p class="ar-oracle-ess">${esc(v.essence)}</p>` +
        `<p class="ar-wsub">${esc(v.ask || `Where is ${v.name.toLowerCase()} asking for your attention today?`)}</p>` +
        `<div class="ar-wcard-row center">` +
          `<button type="button" class="ar-wbtn primary" data-act="oracle-go" data-slug="${v.slug}">${v.portrait ? 'Speak with Advisor' : `Enter ${esc(r.name)} Realm`}</button>` +
          `<button type="button" class="ar-wbtn${lit ? ' lit' : ''}" data-act="kindle" data-slug="${v.slug}">✦ ${lit ? 'Kindled' : 'Kindle Virtue'}</button>` +
          `<button type="button" class="ar-wbtn" data-act="start-quest" data-slug="${v.slug}">⚔ Accept as Quest</button>` +
        `</div>` +
      `</div>` +
      `<button type="button" class="ar-wbtn primary ar-oracle-draw" data-act="oracle-draw">☉ Draw Another Virtue</button>` +
    `</div>`;
}

/* ---------- entry + exit ---------- */
/* The opening and closing lines hold for readMs(text) (≈4 s + 60 ms per character) so they
   can be read comfortably; a subtle "tap to continue" hint appears, and a tap/click
   anywhere, Enter or Space moves on sooner. Esc or ✕ leaves Aretoria at once. Reduced
   motion: no zoom or fades, same reading time. */
const LINE_FADE_IN_MS = 1300; // .35 s delay + ~1 s rise before the opening line is fully visible

function showNarrHint(el) {
  const h = el.querySelector('.ar-narr-hint');
  h.textContent = continueText();
  h.classList.remove('show');
  return setTimeout(() => h.classList.add('show'), reduced() ? 0 : HINT_DELAY_MS);
}

function startIntro(target) {
  const intro = $('.ar-intro');
  S.introTarget = target || null;
  intro.hidden = false;
  intro.className = 'ar-intro';
  const img = $('.ar-intro-img');
  const shrine = resolveArt(SHRINE_IMAGE) || SHRINE_IMAGE;
  img.style.backgroundImage = `url('${shrine}')`;
  img.dataset.arDesk = SHRINE_IMAGE;
  // Place the zoom origin + gold arch on the shrine's glowing doorway.
  // Desktop shrine 1707×960 (16:9 outpaint; door ≈54.09%, 47%);
  // mobile portrait crop door-centered (~50%, 46%). Intro uses cover.
  const W = window.innerWidth, H = window.innerHeight;
  const mobile = preferMobileArt();
  const iw = mobile ? 576 : 1707, ih = mobile ? 1024 : 960;
  const dx = mobile ? 0.5007 : 0.5409, dy = mobile ? 0.4605 : 0.4699;
  const s = Math.max(W / iw, H / ih);
  const ox = (W - iw * s) / 2 + dx * iw * s, oy = (H - ih * s) / 2 + dy * ih * s;
  intro.style.setProperty('--ox', `${ox}px`); intro.style.setProperty('--oy', `${oy}px`);
  intro.style.setProperty('--as', `${(0.24 * ih * s) / 170}`);
  $('.ar-intro-line').textContent = OPENING;
  syncSound();
  S.introTimer.forEach(clearTimeout); S.introTimer = [];
  S.introTimer.push(showNarrHint(intro));
  const hold = readMs(OPENING);
  if (reduced()) {
    intro.classList.add('still');
    S.introTimer.push(setTimeout(finishIntro, hold));
    return;
  }
  requestAnimationFrame(() => intro.classList.add('play'));
  S.introTimer.push(setTimeout(beginIntroZoom, LINE_FADE_IN_MS + hold));
}

/** Fly through the shrine doorway, then enter the hub (or the requested realm). */
function beginIntroZoom() {
  const intro = $('.ar-intro');
  if (intro.hidden || intro.classList.contains('zoom') || intro.classList.contains('done')) return;
  S.introTimer.forEach(clearTimeout); S.introTimer = [];
  intro.classList.add('zoom');
  S.introTimer.push(setTimeout(() => intro.classList.add('flare'), 800));
  S.introTimer.push(setTimeout(finishIntro, 1200));
}

/** User asked to continue: play the short fly-through (or skip straight on if it is already playing / motion is reduced). */
function advanceIntro() {
  const intro = $('.ar-intro');
  if (intro.hidden || intro.classList.contains('done')) return;
  if (reduced() || intro.classList.contains('zoom')) return finishIntro();
  beginIntroZoom();
}

function finishIntro() {
  const intro = $('.ar-intro');
  if (intro.hidden || intro.classList.contains('done')) return;
  S.introTimer.forEach(clearTimeout); S.introTimer = [];
  intro.classList.add('done');
  setTimeout(() => { intro.hidden = true; intro.className = 'ar-intro'; }, reduced() ? 50 : 450);
  if (document.activeElement === intro || !root.contains(document.activeElement)) root.focus({ preventScroll: true });
  const t = S.introTarget; S.introTarget = null;
  syncSound();
  if (t && realmById(t)) { showView(t); return; }
  if (arrivalDue()) { startArrival(); return; }
  let met = false; try { met = !!localStorage.getItem(MET_KEY); } catch { /* ignore */ }
  if (!met) setTimeout(() => { if (S.open && S.view === 'axial') openDialogue({ kind: 'guide' }); }, reduced() ? 60 : 500);
}

/* ---------- Axial arrival (first hub entry per session) ----------
   The shrine flare fades into ARRIVAL (a close view over the portal); Irishnu greets the traveller there; closing
   the greeting (or tapping the scene) pulls the camera back to the hub over ARRIVAL.pullMs while he shrinks into
   his card. Portrait screens pan from the garden arch to Irishnu first. Reduced motion: no pan or zoom, a 300 ms
   cross-fade. Plays once per session (sessionStorage), never for deep links into a realm. */
const ARRIVE_UNIT = (window.CSS && CSS.supports && CSS.supports('height', '100dvh')) ? 'dvh' : 'vh';
function arrivalDue() {
  try { return !sessionStorage.getItem(ARRIVAL.sessionKey); } catch { return false; }
}
function preloadArrival() {
  [ARRIVAL.image, ARRIVAL.irishnu.src].forEach((u) => { const i = new Image(); i.decoding = 'async'; i.src = u; });
}
/** Size the camera in viewport-height units (dvh) so it tracks Safari's toolbar; x0/x1 come from the real aspect. */
function arrivalCam(x) {
  const W = S.arrival.win, u = ARRIVE_UNIT, k = 100 / W.h;
  return `translate3d(${(-x * k).toFixed(3)}${u}, ${(-W.y0 * k).toFixed(3)}${u}, 0)`;
}
function placeArrival(atEnd) {
  const A = S.arrival; if (!A) return;
  const el = $('.ar-arrive'), cam = $('.ar-arrive-cam');
  A.win = arrivalWindow(root.clientWidth || window.innerWidth, root.clientHeight || window.innerHeight);
  const k = 100 / A.win.h, u = ARRIVE_UNIT;
  cam.style.width = `${(ARRIVAL.w * k).toFixed(3)}${u}`;
  cam.style.height = `${(ARRIVAL.h * k).toFixed(3)}${u}`;
  el.classList.toggle('pan', A.win.pan);
  if (A.anim) { A.anim.cancel(); A.anim = null; }
  cam.style.transform = arrivalCam(atEnd ? A.win.x1 : A.win.x0);
}
function startArrival() {
  try { sessionStorage.setItem(ARRIVAL.sessionKey, '1'); } catch { /* ignore */ }
  const el = $('.ar-arrive');
  const [bx0, by0, bx1] = ARRIVAL.irishnu.box;
  $('.ar-arrive-img').style.backgroundImage = `url('${ARRIVAL.image}')`;
  const irs = $('.ar-arrive-irs');
  irs.src = ARRIVAL.irishnu.src;
  irs.style.cssText = `left:${(bx0 / ARRIVAL.w * 100).toFixed(3)}%;top:${(by0 / ARRIVAL.h * 100).toFixed(3)}%;width:${((bx1 - bx0) / ARRIVAL.w * 100).toFixed(3)}%`;
  S.arrival = { phase: 'frame', timers: [], anim: null, win: null };
  syncSound();
  root.classList.add('ar-arriving');
  el.className = 'ar-arrive'; el.hidden = false;
  const still = reduced();
  placeArrival(still);
  const greet = () => {
    if (!S.arrival || S.arrival.phase !== 'frame' || S.dlg) return;
    try { localStorage.setItem(MET_KEY, '1'); } catch { /* ignore */ } // the greeting has been given
    openDialogue({ kind: 'guide', arrival: true });
  };
  const W = S.arrival.win;
  if (W.pan && !still && W.x1 !== W.x0 && $('.ar-arrive-cam').animate) {
    const P = ARRIVAL.phone;
    S.arrival.anim = $('.ar-arrive-cam').animate([{ transform: arrivalCam(W.x0) }, { transform: arrivalCam(W.x1) }],
      { duration: P.panMs, delay: P.holdMs, easing: P.ease, fill: 'forwards' });
    S.arrival.anim.finished.then(() => { if (S.arrival && S.arrival.anim) { $('.ar-arrive-cam').style.transform = arrivalCam(W.x1); } greet(); }).catch(() => {});
  } else S.arrival.timers.push(setTimeout(greet, still ? 60 : 650));
}
/** A tap on the scene: during the pan / greeting, move on to the pull-back. */
function skipArrival() {
  const A = S.arrival; if (!A) return;
  if (A.phase === 'pull') { if (performance.now() - A.pullAt > 250) finishArrival(); return; }
  if (S.dlg) closeDialogue(); else endArrival(true);
}
/** Leave the arrival view: animated pull-back, a reduced-motion cross-fade, or (instant) straight to the hub. */
function endArrival(animate) {
  const A = S.arrival; if (!A) return;
  if (A.phase === 'pull') return finishArrival();
  A.timers.forEach(clearTimeout); A.timers = [];
  if (A.anim) { A.anim.cancel(); A.anim = null; }
  if (!animate || !root.animate) return finishArrival();
  A.phase = 'pull'; A.pullAt = performance.now();
  const el = $('.ar-arrive');
  if (reduced()) {
    root.classList.remove('ar-arriving'); root.classList.add('ar-pulling'); layoutHub();
    A.anims = [el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ARRIVAL.fadeMs, easing: 'linear', fill: 'forwards' })];
    A.timers.push(setTimeout(finishArrival, ARRIVAL.fadeMs + 20));
    return;
  }
  // hub underneath, laid out but invisible; then one tween: the plaza view shrinks away and fades while the hub
  // world eases from a close zoom on the rune portal to its normal framing, and the UI fades in over the last 40%
  const T = ARRIVAL.pullMs, ease = 'cubic-bezier(0.45, 0, 0.25, 1)';
  const irsEl = $('.ar-arrive-irs'), from = irsEl.getBoundingClientRect();
  root.classList.remove('ar-arriving'); root.classList.add('ar-pulling'); layoutHub(); applyParallax(true);
  const card = $('.ar-guide'), to = card ? card.getBoundingClientRect() : null;
  const portal = $('.ar-rportal'), pr = portal ? portal.getBoundingClientRect() : null;
  const ox = pr ? pr.left + pr.width / 2 : root.clientWidth / 2, oy = pr ? pr.top + pr.height / 2 : root.clientHeight * 0.6;
  const world = $('.ar-world'), ui = [$('.ar-hubui'), $('.ar-title'), $('.ar-hint')].filter(Boolean);
  world.style.transformOrigin = `${ox}px ${oy}px`;
  const fx = from.left + from.width / 2, fy = from.top + from.height;
  el.style.transformOrigin = `${fx}px ${fy}px`;
  A.anims = [
    el.animate([{ transform: 'scale(1)', opacity: 1, easing: 'ease-in' }, { transform: 'scale(.8)', opacity: 0.55, offset: 0.3 }, { transform: 'scale(.66)', opacity: 0, offset: 0.55 }, { transform: 'scale(.66)', opacity: 0 }], { duration: T, fill: 'forwards' }),
    world.animate([{ transform: 'scale(1.9)' }, { transform: 'scale(1)' }], { duration: T, easing: ease, fill: 'forwards' }),
    ...ui.map((u) => u.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: T, easing: 'linear', fill: 'forwards' }))
  ];
  // Irishnu flies from the plaza into his card, shrinking, and hands over to the card at the end
  if (to && from.width) {
    const fly = irsEl.cloneNode(); fly.className = 'ar-arrive-fly'; fly.removeAttribute('style');
    fly.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px`;
    root.appendChild(fly); irsEl.style.visibility = 'hidden'; A.fly = fly;
    const sc = Math.max(0.08, (to.height * 0.78) / from.height);
    const dx = (to.left + to.width / 2) - (from.left + from.width / 2), dy = (to.top + to.height * 0.52) - (from.top + from.height / 2);
    // he reaches the card by 65% of the tween, then hands over to it as the hub UI fades in
    const end = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sc.toFixed(3)})`;
    A.anims.push(fly.animate([{ transform: 'translate(0px, 0px) scale(1)', opacity: 1, easing: ease }, { transform: end, opacity: 1, offset: 0.65 }, { transform: end, opacity: 0 }], { duration: T, fill: 'forwards' }));
  }
  A.timers.push(setTimeout(finishArrival, T + 30));
  // belt and braces: the WAAPI promises (never the only trigger), and a late watchdog if timers were throttled
  if (window.Promise && A.anims.every((a) => a.finished)) Promise.all(A.anims.map((a) => a.finished)).then(() => { if (S.arrival === A) finishArrival(); }, () => {});
  A.timers.push(setTimeout(() => { if (S.arrival === A) finishArrival(); }, T + 1500));
}
function finishArrival() {
  const A = S.arrival; if (!A) return;
  S.arrival = null;
  syncSound();
  A.timers.forEach(clearTimeout);
  if (A.anim) A.anim.cancel();
  (A.anims || []).forEach((a) => { try { a.cancel(); } catch { /* ignore */ } });
  if (A.fly) A.fly.remove();
  if (!root) return;
  resetArrivalStage();
  if (S.dlg && S.dlg.opts && S.dlg.opts.arrival) closeDialogue(true);
  if (S.open && S.view === 'axial') { layoutHub(); refreshHubArt(); if (!S.dlg) hint(hubHint()); }
}

/** The final hub state, set explicitly (never left to animation/transition events): arrival layer hidden and its art
    released, no transform / origin / opacity left on the world or the hub UI, arrival classes gone. */
function resetArrivalStage() {
  const anims = (e) => (e && e.getAnimations ? e.getAnimations() : []);
  const el = $('.ar-arrive'); anims(el).forEach((a) => a.cancel());
  el.hidden = true; el.className = 'ar-arrive'; el.style.transformOrigin = '';
  const cam = $('.ar-arrive-cam'); anims(cam).forEach((a) => a.cancel()); cam.style.cssText = '';
  $('.ar-arrive-img').style.backgroundImage = ''; // free the big arrival painting (iOS keeps a tight GPU budget)
  const irs = $('.ar-arrive-irs'); irs.style.visibility = ''; irs.removeAttribute('src');
  root.querySelectorAll('.ar-arrive-fly').forEach((f) => f.remove());
  const world = $('.ar-world'); anims(world).forEach((a) => a.cancel());
  world.style.transform = ''; world.style.transformOrigin = ''; world.style.opacity = '';
  [$('.ar-hubui'), $('.ar-title'), $('.ar-hint')].forEach((u) => { if (u) { anims(u).forEach((a) => a.cancel()); u.style.opacity = ''; } });
  root.classList.remove('ar-arriving', 'ar-pulling');
}

/** Repaint the hub painting: swap each parallax layer for a fresh copy (new GPU backing store) once the image is
    decoded. iOS Safari could drop the painting's layer during the pull-back zoom and never repaint it (v34 bug:
    gates and starfield only); this restores it whatever happened, and is harmless when nothing did. */
function refreshHubArt() {
  if (!root || !S.open || S.view !== 'axial' || S.arrival) return;
  const swap = () => {
    if (!S.open || S.view !== 'axial' || S.arrival) return;
    root.querySelectorAll('.ar-layers > .ar-layer').forEach((l) => l.replaceWith(l.cloneNode(true)));
    applyParallax(true);
  };
  swap();
  const l = $('.ar-l-realm'), m = l && /url\(["']?([^"')]+)["']?\)/.exec(l.style.backgroundImage || '');
  if (!m || !window.Image) return;
  const im = new Image(); im.src = m[1];
  const done = () => requestAnimationFrame(swap);
  if (im.decode) im.decode().then(done, done); else im.onload = done;
}

/** Esc during the opening line: leave Aretoria straight away (no closing line). */
function exitNow() {
  S.introTimer.forEach(clearTimeout); S.introTimer = [];
  $('.ar-intro').hidden = true;
  close({ immediate: true });
}

/* ---------- name prompt (first visit; later from the Hall of Virtues) ---------- */
function wireNamePrompt() {
  const box = $('.ar-name'), form = $('.ar-name-card'), input = $('.ar-name-input');
  const finish = () => {
    box.hidden = true; box.classList.remove('first', 'edit');
    const done = S.nameDone; S.nameDone = null;
    if (done) done();
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); e.stopPropagation(); saveName(input.value); finish(); });
  $('.ar-name-skip').addEventListener('click', (e) => { e.stopPropagation(); if (!box.classList.contains('edit')) saveName(''); finish(); });
  $('.ar-name-clear').addEventListener('click', (e) => { e.stopPropagation(); clearName(); input.value = ''; finish(); });
  box.addEventListener('click', (e) => e.stopPropagation()); // never reaches the hub / intro click handlers
  box.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); $('.ar-name-skip').click(); }
  });
  // keep the field to what will be kept: letters (any script), spaces, hyphens, apostrophes
  input.addEventListener('input', () => {
    const v = input.value, c = v.replace(/[^\p{L}\p{M}\s'’-]/gu, '');
    if (c !== v) input.value = c;
  });
}
function openNamePrompt({ edit = false, done = null } = {}) {
  const box = $('.ar-name'), input = $('.ar-name-input');
  S.nameDone = done;
  box.classList.toggle('edit', edit);
  $('.ar-name-skip').textContent = edit ? 'Cancel' : 'Skip for now';
  $('.ar-name-clear').hidden = !(edit && visitorName());
  input.value = edit ? visitorName() : '';
  box.hidden = false;
  requestAnimationFrame(() => input.focus({ preventScroll: true }));
}

export async function openAretoria(opts = {}) {
  await ensureCss();
  if (!root) build();
  if (S.open) { if (opts.realm) travel(opts.realm); return; }
  S.open = true;
  firstVisitParam();
  migrateFirstVisit();
  S.world = loadWorldState();
  S.artMobile = preferMobileArt();
  S.returnFocus = opts.returnFocus || document.activeElement;
  if (!nameAsked()) { $('.ar-name').hidden = false; $('.ar-name').classList.add('first'); } // same frame as the root: no flash
  root.hidden = false;
  $('.ar-outro').hidden = true;
  document.documentElement.classList.add('ar-lock');
  try { history.pushState({ aretoria: 1 }, ''); S.pushed = true; } catch { S.pushed = false; }
  if (!S.fx) S.fx = new FX($('.ar-fx')); else S.fx.resize();
  showView('axial');
  startLoop();
  if (!opts.realm && arrivalDue()) preloadArrival();
  if (!nameAsked()) {
    // first visit (or an existing visitor who has never been asked): the prompt sits on opaque night above
    // everything, so neither the hub nor the shrine shows through; the entrance plays once it is answered
    openNamePrompt({ done: () => { if (S.open) { startIntro(opts.realm); $('.ar-intro').focus({ preventScroll: true }); } } });
    return;
  }
  startIntro(opts.realm);
  $('.ar-intro').focus({ preventScroll: true });
}

export function close(o = {}) {
  if (!S.open) return;
  const out = $('.ar-outro');
  if (!out.hidden) return finishOutro();
  closeDialogue(true); closePanels(); finishArrival();
  S.introTimer.forEach(clearTimeout); S.introTimer = [];
  $('.ar-intro').hidden = true;
  S.closeOpts = o;
  sound.ui('close');
  if (o.immediate) return finishOutro();
  out.querySelector('p').textContent = CLOSING;
  out.hidden = false; out.className = 'ar-outro';
  requestAnimationFrame(() => out.classList.add('play'));
  clearTimeout(S.outroTimer); clearTimeout(S.outroHintTimer);
  S.outroHintTimer = showNarrHint(out);
  // Fade-in (~.6 s) + reading time, then a gentle fade out.
  S.outroTimer = setTimeout(leaveOutro, (reduced() ? 0 : 600) + readMs(CLOSING));
  // Keep keyboard focus inside the overlay (✕ stays reachable by Tab; Enter/Space continue).
  out.setAttribute('tabindex', '-1');
  out.focus({ preventScroll: true });
}

/** Continue past the closing line: short fade, then leave. */
function leaveOutro() {
  const out = $('.ar-outro');
  if (out.hidden || out.classList.contains('done')) return;
  clearTimeout(S.outroTimer);
  if (reduced()) return finishOutro();
  out.classList.add('done');
  S.outroTimer = setTimeout(finishOutro, 600);
}

function finishOutro() {
  clearTimeout(S.outroTimer); clearTimeout(S.outroHintTimer);
  if (!S.open) return;
  S.open = false;
  sound.room(null);
  cancelAnimationFrame(S.raf);
  root.hidden = true;
  $('.ar-outro').hidden = true; $('.ar-outro').className = 'ar-outro';
  document.documentElement.classList.remove('ar-lock');
  const fromPop = S.closeOpts && S.closeOpts.fromPop;
  if (S.pushed && !fromPop) { S.pushed = false; try { history.back(); } catch { /* ignore */ } }
  S.pushed = false;
  $('.ar-layers').innerHTML = ''; $('.ar-realmui').innerHTML = ''; $('.ar-hubui').innerHTML = '';
  S.view = 'axial';
  try { window.dispatchEvent(new CustomEvent('aretoria:closed')); } catch { /* ignore */ }
  if (S.returnFocus && S.returnFocus.focus) S.returnFocus.focus({ preventScroll: true });
}

export function isOpen() { return S.open; }
export const closeAretoria = close;
