/**
 * Aretoria World Engine: Quests of the Realm, Sanctuary Constellation Citadel,
 * Buildable Landmarks, Axis Oracle, and portable backup (no DOM required).
 */
import {
  REALMS, REALM_ORDER, SHADOW_ID, VIRTUES,
  virtueBySlug, advisorTitle, guideLabel
} from './aretoria-data.js?v=54';

const realmById = (id) => REALMS.find((r) => r.id === id) || null;

export const WORLD_KEY = 'mec-aretoria:world:v1';

export const ARCHETYPES = Object.freeze([
  {
    id: 'fear',
    realm: 'courage',
    label: 'A hard conversation or fear',
    prompt: 'Name the thing you have been putting off.',
    act: 'Take one honest five-minute step toward it today before the day closes.'
  },
  {
    id: 'unfair',
    realm: 'justice',
    label: 'An unfair or tangled situation',
    prompt: 'What needs to be set straight or spoken plainly?',
    act: 'State what is fair in one clear sentence, in writing or aloud, without sharpness.'
  },
  {
    id: 'bond',
    realm: 'humanity',
    label: 'A strained bond or someone who needs care',
    prompt: 'Who is on your mind right now?',
    act: 'Reach out with one unhurried gesture of warmth, listening, or gratitude today.'
  },
  {
    id: 'scattered',
    realm: 'temperance',
    label: 'Feeling scattered or stretched thin',
    prompt: 'What is pulling your attention in too many directions?',
    act: 'Drop one nonessential obligation today and guard twenty quiet minutes for what matters.'
  },
  {
    id: 'decision',
    realm: 'wisdom',
    label: 'A messy decision with unclear stakes',
    prompt: 'What choice sits in front of you?',
    act: 'Write down the two real options, name the worst honest outcome of each, and pick your next step.'
  },
  {
    id: 'drift',
    realm: 'transcendence',
    label: 'Losing sight of what matters most',
    prompt: 'What feels far away today?',
    act: 'Step outside or sit in stillness for five minutes and name one thing worth building toward.'
  }
]);

export const LANDMARKS = Object.freeze([
  {
    id: 'anchor',
    name: 'Anchor Stone',
    need: 1,
    slot: { x: 112, y: 120 },
    desc: 'A quiet weight set into the plaza to steady the ground beneath you.'
  },
  {
    id: 'lantern',
    name: 'Vow Lantern',
    need: 3,
    slot: { x: 288, y: 120 },
    desc: 'A small gold flame kept for promises you mean to hold.'
  },
  {
    id: 'bench',
    name: 'Quiet Bench',
    need: 6,
    slot: { x: 74, y: 204 },
    desc: 'A resting place where noise can pass without entry.'
  },
  {
    id: 'sundial',
    name: 'Compass Sundial',
    need: 10,
    slot: { x: 326, y: 204 },
    desc: 'Marks direction by patient light rather than haste.'
  },
  {
    id: 'bridge',
    name: 'Bridge of Counsel',
    need: 15,
    slot: { x: 112, y: 288 },
    desc: 'Joins honest thought with steady action across the outer ring.'
  },
  {
    id: 'hearth',
    name: 'Hearth of Stillness',
    need: 21,
    slot: { x: 288, y: 288 },
    desc: 'Warmth kept for hard evenings and returning travelers.'
  },
  {
    id: 'watchtower',
    name: 'Watchtower of the Axis',
    need: 28,
    slot: { x: 200, y: 74 },
    desc: 'High stone for seeing what endures beyond the hour.'
  }
]);

export const TEMPLE_RANKS = Object.freeze([
  { min: 10, name: 'Beacon' },
  { min: 6, name: 'Pillar' },
  { min: 3, name: 'Lantern' },
  { min: 1, name: 'Ember' },
  { min: 0, name: 'Unlit' }
]);

export function emptyWorldState() {
  return {
    v: 1,
    kindled: {},
    quests: [],
    landmarks: {},
    draws: { lastDate: '', lastSlug: '', total: 0 }
  };
}

export function sanitizeWorldState(raw) {
  const base = emptyWorldState();
  if (!raw || typeof raw !== 'object') return base;
  if (raw.kindled && typeof raw.kindled === 'object') {
    for (const [slug, val] of Object.entries(raw.kindled)) {
      if (!virtueBySlug(slug)) continue;
      if (val && typeof val === 'object') {
        base.kindled[slug] = {
          at: typeof val.at === 'string' ? val.at.slice(0, 10) : '',
          count: Math.max(1, Number(val.count) || 1)
        };
      }
    }
  }
  if (Array.isArray(raw.quests)) {
    base.quests = raw.quests
      .filter((q) => q && typeof q === 'object' && typeof q.id === 'string' && virtueBySlug(q.virtueSlug))
      .slice(0, 80)
      .map((q) => ({
        id: q.id.slice(0, 48),
        title: String(q.title || '').slice(0, 120),
        realm: realmById(q.realm) ? q.realm : virtueBySlug(q.virtueSlug).realm,
        virtueSlug: q.virtueSlug,
        archetype: typeof q.archetype === 'string' ? q.archetype : 'custom',
        focus: String(q.focus || '').slice(0, 160),
        createdAt: typeof q.createdAt === 'string' ? q.createdAt.slice(0, 10) : '',
        daily: !!q.daily,
        steps: Array.isArray(q.steps) && q.steps.length === 3
          ? q.steps.map((s, idx) => ({
              id: ['consult', 'act', 'seal'][idx],
              label: String(s && s.label || '').slice(0, 220),
              done: !!(s && s.done)
            }))
          : defaultStepsFor(virtueBySlug(q.virtueSlug), q.archetype, q.focus),
        reflection: String(q.reflection || '').slice(0, 320),
        completedAt: typeof q.completedAt === 'string' && q.completedAt ? q.completedAt.slice(0, 10) : null
      }));
  }
  if (raw.landmarks && typeof raw.landmarks === 'object') {
    const validIds = new Set(LANDMARKS.map((l) => l.id));
    for (const [id, val] of Object.entries(raw.landmarks)) {
      if (!validIds.has(id) || !val || typeof val !== 'object') continue;
      base.landmarks[id] = {
        title: String(val.title || '').trim().slice(0, 48) || LANDMARKS.find((l) => l.id === id).name,
        note: String(val.note || '').trim().slice(0, 160),
        placedAt: typeof val.placedAt === 'string' ? val.placedAt.slice(0, 10) : ''
      };
    }
  }
  if (raw.draws && typeof raw.draws === 'object') {
    base.draws = {
      lastDate: typeof raw.draws.lastDate === 'string' ? raw.draws.lastDate.slice(0, 10) : '',
      lastSlug: virtueBySlug(raw.draws.lastSlug) ? raw.draws.lastSlug : '',
      total: Math.max(0, Number(raw.draws.total) || 0)
    };
  }
  return base;
}

export function loadWorldState(storage = globalThis.localStorage) {
  try {
    const raw = storage && storage.getItem(WORLD_KEY);
    return raw ? sanitizeWorldState(JSON.parse(raw)) : emptyWorldState();
  } catch {
    return emptyWorldState();
  }
}

export function saveWorldState(state, storage = globalThis.localStorage) {
  const clean = sanitizeWorldState(state);
  try {
    if (storage) storage.setItem(WORLD_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function computeLight(state) {
  const kindledCount = Object.keys(state.kindled || {}).length;
  const completedCount = (state.quests || []).filter((q) => !!q.completedAt).length;
  return kindledCount + completedCount * 2;
}

export function templeRank(kindledCount) {
  for (const r of TEMPLE_RANKS) {
    if (kindledCount >= r.min) return r.name;
  }
  return 'Unlit';
}

export function realmProgress(state, realmId) {
  const virtues = VIRTUES.filter((v) => v.realm === realmId);
  const kindled = virtues.filter((v) => !!state.kindled[v.slug]);
  return {
    realmId,
    total: virtues.length,
    kindled: kindled.length,
    rank: templeRank(kindled.length),
    virtues
  };
}

export function kindleVirtue(state, slug, isoDate) {
  const v = virtueBySlug(slug);
  if (!v) return { state, newlyKindled: false };
  const prev = state.kindled[slug];
  const next = {
    ...state,
    kindled: {
      ...state.kindled,
      [slug]: {
        at: prev ? prev.at || isoDate : isoDate,
        count: prev ? (prev.count || 1) + 1 : 1
      }
    }
  };
  return { state: next, newlyKindled: !prev };
}

function hashStr(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function dailyTrialFor(isoDate, salt = 0) {
  const idx = hashStr(`${isoDate}:trial:${salt}`) % VIRTUES.length;
  const v = VIRTUES[idx];
  const r = realmById(v.realm);
  const arch = ARCHETYPES.find((a) => a.realm === v.realm) || ARCHETYPES[0];
  return {
    isoDate,
    salt,
    virtue: v,
    realm: r,
    archetype: arch,
    title: `Trial of ${v.name}`,
    invite: `Practice ${v.name.toLowerCase()} today: ${v.essence.charAt(0).toLowerCase()}${v.essence.slice(1)}`
  };
}

export function drawVirtue(state, isoDate, rand = Math.random) {
  const unlit = VIRTUES.filter((v) => !state.kindled[v.slug]);
  const pool = unlit.length ? unlit : VIRTUES;
  const pick = pool[Math.floor(rand() * pool.length) % pool.length] || VIRTUES[0];
  const next = {
    ...state,
    draws: {
      lastDate: isoDate,
      lastSlug: pick.slug,
      total: (state.draws && state.draws.total ? state.draws.total : 0) + 1
    }
  };
  return { state: next, virtue: pick };
}

function defaultStepsFor(v, archetypeId, focus) {
  const r = realmById(v.realm);
  const arch = ARCHETYPES.find((a) => a.id === archetypeId) || ARCHETYPES.find((a) => a.realm === v.realm) || ARCHETYPES[0];
  const consultTarget = v.portrait ? advisorTitle(v) : r.guardian.name;
  const focusBit = focus ? ` around "${focus}"` : '';
  return [
    { id: 'consult', label: `Speak with ${consultTarget} in the ${r.name} Realm`, done: false },
    { id: 'act', label: `${arch.act}${focusBit ? ` Focus: ${focus}.` : ''}`, done: false },
    { id: 'seal', label: `Return here, write one short line, and seal ${v.name} into your Sanctuary.`, done: false }
  ];
}

export function forgeQuest(state, { archetypeId, focus = '', virtueSlug = '', isoDate = '', daily = false } = {}) {
  const cleanFocus = String(focus || '').trim().slice(0, 140);
  let v = virtueSlug ? virtueBySlug(virtueSlug) : null;
  const arch = ARCHETYPES.find((a) => a.id === archetypeId)
    || (v ? ARCHETYPES.find((a) => a.realm === v.realm) : null)
    || ARCHETYPES[0];
  if (!v) {
    const inRealm = VIRTUES.filter((x) => x.realm === arch.realm);
    const activeSlugs = new Set((state.quests || []).filter((q) => !q.completedAt).map((q) => q.virtueSlug));
    const candidates = inRealm.filter((x) => !state.kindled[x.slug] && !activeSlugs.has(x.slug));
    const revealedFirst = candidates.filter((x) => x.portrait);
    const pool = revealedFirst.length ? revealedFirst : (candidates.length ? candidates : inRealm);
    const idx = hashStr(`${isoDate}:${arch.id}:${cleanFocus}:${state.quests.length}`) % pool.length;
    v = pool[idx];
  }
  const quest = {
    id: `q-${Date.now().toString(36)}-${(hashStr(`${v.slug}:${state.quests.length}:${cleanFocus}`) % 46656).toString(36)}`,
    title: daily ? `Daily Trial: ${v.name}` : `Quest of ${v.name}`,
    realm: v.realm,
    virtueSlug: v.slug,
    archetype: arch.id,
    focus: cleanFocus,
    createdAt: isoDate,
    daily: !!daily,
    steps: defaultStepsFor(v, arch.id, cleanFocus),
    reflection: '',
    completedAt: null
  };
  return {
    state: { ...state, quests: [quest, ...(state.quests || [])] },
    quest
  };
}

export function toggleQuestStep(state, questId, stepId, doneVal) {
  let changed = false;
  const quests = (state.quests || []).map((q) => {
    if (q.id !== questId || q.completedAt) return q;
    const steps = q.steps.map((s) => {
      if (s.id !== stepId) return s;
      const nextDone = typeof doneVal === 'boolean' ? doneVal : !s.done;
      if (nextDone !== s.done) changed = true;
      return { ...s, done: nextDone };
    });
    return { ...q, steps };
  });
  return { state: changed ? { ...state, quests } : state, changed };
}

export function markConsultedForRealmOrVirtue(state, { realmId = '', virtueSlug = '' } = {}) {
  let changed = false;
  const quests = (state.quests || []).map((q) => {
    if (q.completedAt) return q;
    const match = (virtueSlug && q.virtueSlug === virtueSlug) || (!virtueSlug && realmId && q.realm === realmId);
    if (!match) return q;
    const s0 = q.steps[0];
    if (!s0 || s0.done) return q;
    changed = true;
    return {
      ...q,
      steps: [{ ...s0, done: true }, q.steps[1], q.steps[2]]
    };
  });
  return { state: changed ? { ...state, quests } : state, changed };
}

export function completeQuest(state, questId, reflection = '', isoDate = '') {
  const target = (state.quests || []).find((q) => q.id === questId);
  if (!target || target.completedAt) return { state, completed: null };
  const cleanRef = String(reflection || '').trim().slice(0, 300);
  const quests = state.quests.map((q) => {
    if (q.id !== questId) return q;
    return {
      ...q,
      reflection: cleanRef,
      completedAt: isoDate,
      steps: q.steps.map((s) => ({ ...s, done: true }))
    };
  });
  const withQuests = { ...state, quests };
  const { state: withKindle } = kindleVirtue(withQuests, target.virtueSlug, isoDate);
  return { state: withKindle, completed: quests.find((q) => q.id === questId) };
}

export function removeQuest(state, questId) {
  return {
    ...state,
    quests: (state.quests || []).filter((q) => q.id !== questId)
  };
}

export function unlockedLandmarks(state) {
  const light = computeLight(state);
  return LANDMARKS.map((l) => ({
    ...l,
    unlocked: light >= l.need,
    placed: state.landmarks[l.id] || null
  }));
}

export function placeLandmark(state, landmarkId, { title = '', note = '', isoDate = '' } = {}) {
  const def = LANDMARKS.find((l) => l.id === landmarkId);
  if (!def) return { state, ok: false, reason: 'Unknown landmark.' };
  const light = computeLight(state);
  if (light < def.need) return { state, ok: false, reason: `Needs ${def.need} Sanctuary Light.` };
  const cleanTitle = String(title || '').trim().slice(0, 48) || def.name;
  const cleanNote = String(note || '').trim().slice(0, 160);
  const next = {
    ...state,
    landmarks: {
      ...state.landmarks,
      [landmarkId]: {
        title: cleanTitle,
        note: cleanNote,
        placedAt: isoDate
      }
    }
  };
  return { state: next, ok: true };
}

export function exportWorldState(state) {
  return JSON.stringify(sanitizeWorldState(state), null, 2);
}

export function importWorldState(jsonStr) {
  try {
    const parsed = JSON.parse(String(jsonStr || ''));
    if (!parsed || typeof parsed !== 'object') return { ok: false, error: 'Backup must be a valid JSON object.' };
    return { ok: true, state: sanitizeWorldState(parsed) };
  } catch {
    return { ok: false, error: 'Could not read that backup text.' };
  }
}

export function formatCaptainsLogSummary(state, isoDate) {
  const light = computeLight(state);
  const kindledTotal = Object.keys(state.kindled || {}).length;
  const todayKindled = Object.entries(state.kindled || {})
    .filter(([, v]) => v.at === isoDate)
    .map(([slug]) => virtueBySlug(slug))
    .filter(Boolean)
    .map((v) => v.name);
  const todayDone = (state.quests || []).filter((q) => q.completedAt === isoDate);
  const active = (state.quests || []).filter((q) => !q.completedAt);
  const placedCount = Object.keys(state.landmarks || {}).length;

  const lines = [`Aretoria (${isoDate}) | Guide: ${guideLabel()} | Sanctuary Light: ${light} (${kindledTotal}/81 virtues, ${placedCount}/${LANDMARKS.length} landmarks)`];
  if (todayKindled.length) lines.push(`Kindled today: ${todayKindled.join(', ')}`);
  if (todayDone.length) {
    lines.push(`Quests sealed today: ${todayDone.map((q) => q.title + (q.reflection ? ` (" ${q.reflection} ")`.replace('" ', '"').replace(' "', '"') : '')).join('; ')}`);
  }
  if (active.length) {
    lines.push(`Active quests: ${active.slice(0, 3).map((q) => q.title + (q.focus ? ` (${q.focus})` : '')).join('; ')}`);
  }
  return lines.join('\n');
}

/** Sanctuary Constellation Citadel SVG (ivory, gold, and cosmic night only). */
export function sanctuarySvg(state, selectedLandmarkId = '') {
  const light = computeLight(state);
  const kindledTotal = Object.keys(state.kindled || {}).length;
  const cx = 200, cy = 204;
  // Six temple pillars arranged in a balanced hex ring in REALM_ORDER
  const angles = [-90, -30, 30, 90, 150, 210];
  const ringR = 112;
  const nodes = REALM_ORDER.map((id, i) => {
    const rad = (angles[i] * Math.PI) / 180;
    const x = cx + Math.cos(rad) * ringR;
    const y = cy + Math.sin(rad) * ringR;
    const prog = realmProgress(state, id);
    const r = realmById(id);
    // Tiny constellation stars around each temple node
    const stars = prog.virtues.map((v, vi) => {
      const a = (vi / prog.virtues.length) * Math.PI * 2 - Math.PI / 2;
      const sr = 20 + (vi % 2) * 5;
      const sx = x + Math.cos(a) * sr;
      const sy = y + Math.sin(a) * sr;
      const lit = !!state.kindled[v.slug];
      return `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${lit ? 2.4 : 1.3}" fill="${lit ? '#fff3c4' : '#7a6842'}" opacity="${lit ? 0.98 : 0.42}"/>`;
    }).join('');
    const litFrac = prog.total ? prog.kindled / prog.total : 0;
    const glowOp = (0.14 + litFrac * 0.56).toFixed(2);
    const labelY = y + (i === 0 ? -34 : i === 3 ? 38 : 34);
    return `<g class="ar-san-temple" data-realm="${id}" role="button" tabindex="0" aria-label="${r.name} Temple: ${prog.kindled} of ${prog.total} kindled, rank ${prog.rank}">` +
      `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e3bf6c" stroke-opacity="${(0.15 + litFrac * 0.45).toFixed(2)}" stroke-width="${(1 + litFrac * 1.4).toFixed(1)}"/>` +
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="28" fill="url(#san-gold)" opacity="${glowOp}"/>` +
      stars +
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="#120e24" stroke="#f1d58e" stroke-width="${prog.kindled ? 1.8 : 1}"/>` +
      `<text x="${x.toFixed(1)}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" fill="#fff6dc" font-size="8.5" font-family="Cinzel,serif">${prog.kindled}</text>` +
      `<text x="${x.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="#f8f1e1" font-size="9.5" letter-spacing="0.8" font-family="Cinzel,serif">${r.name.toUpperCase()}</text>` +
      `<text x="${x.toFixed(1)}" y="${(labelY + 11).toFixed(1)}" text-anchor="middle" fill="#d9c698" font-size="8.2" font-family="Cormorant Garamond,serif">${prog.rank}</text>` +
      `</g>`;
  }).join('');

  // Landmarks around the courtyard
  const lms = unlockedLandmarks(state).map((l) => {
    const cls = l.placed ? 'placed' : (l.unlocked ? 'open' : 'locked');
    const sel = selectedLandmarkId === l.id ? ' sel' : '';
    const fill = l.placed ? '#fff1c1' : (l.unlocked ? '#251e3a' : '#120e22');
    const stroke = l.placed ? '#fffaf0' : (l.unlocked ? '#f1d58e' : '#5b4e38');
    return `<g class="ar-san-lm ${cls}${sel}" data-landmark="${l.id}" role="button" tabindex="0" aria-label="${l.placed ? l.placed.title : l.name}, ${l.placed ? 'placed' : (l.unlocked ? 'ready to place' : `unlocks at ${l.need} Light`)}">` +
      (l.placed ? `<circle cx="${l.slot.x}" cy="${l.slot.y}" r="15" fill="url(#san-gold)" opacity="0.55"/>` : '') +
      `<polygon points="${l.slot.x},${l.slot.y - 8} ${l.slot.x + 8},${l.slot.y} ${l.slot.x},${l.slot.y + 8} ${l.slot.x - 8},${l.slot.y}" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>` +
      `<text x="${l.slot.x}" y="${l.slot.y + 18}" text-anchor="middle" fill="${l.placed ? '#fff6dc' : (l.unlocked ? '#e9d6a7' : '#8a7d68')}" font-size="7.5" font-family="Cinzel,serif">${l.placed ? '✦' : (l.unlocked ? '+' : l.need)}</text>` +
      `</g>`;
  }).join('');

  const beaconR = Math.min(46, 26 + Math.sqrt(light) * 3.5);
  return `<svg class="ar-san-svg" viewBox="0 0 400 412" role="img" aria-label="Sanctuary Constellation Map: ${light} Sanctuary Light, ${kindledTotal} of 81 virtues kindled">` +
    `<defs><radialGradient id="san-gold"><stop offset="0%" stop-color="#fff8de" stop-opacity="0.9"/><stop offset="45%" stop-color="#e3bf6c" stop-opacity="0.32"/><stop offset="100%" stop-color="#e3bf6c" stop-opacity="0"/></radialGradient></defs>` +
    `<circle cx="${cx}" cy="${cy}" r="156" fill="none" stroke="#e3bf6c" stroke-opacity="0.16" stroke-dasharray="3 5"/>` +
    `<circle cx="${cx}" cy="${cy}" r="112" fill="none" stroke="#e3bf6c" stroke-opacity="0.22"/>` +
    `<circle cx="${cx}" cy="${cy}" r="52" fill="none" stroke="#e3bf6c" stroke-opacity="0.18"/>` +
    nodes + lms +
    `<g class="ar-san-axis" data-act="oracle" role="button" tabindex="0" aria-label="Axis Beacon: ${light} Light. Tap to draw a virtue.">` +
    `<circle cx="${cx}" cy="${cy}" r="${beaconR.toFixed(1)}" fill="url(#san-gold)" opacity="${(0.35 + Math.min(0.55, light * 0.03)).toFixed(2)}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="22" fill="#0d0a1a" stroke="#fff1c1" stroke-width="1.8"/>` +
    `<text x="${cx}" y="${cy - 2}" text-anchor="middle" fill="#fff6dc" font-size="13" font-family="Cinzel,serif">${light}</text>` +
    `<text x="${cx}" y="${cy + 10}" text-anchor="middle" fill="#e3bf6c" font-size="7.2" letter-spacing="1" font-family="Cinzel,serif">LIGHT</text>` +
    `</g>` +
    `<g class="ar-san-veil" data-realm="${SHADOW_ID}" role="button" tabindex="0" aria-label="Travel to the Shadow Realm and the Veil Lantern">` +
    `<line x1="${cx}" y1="${cy + 134}" x2="${cx}" y2="378" stroke="#9d8556" stroke-opacity="0.35" stroke-dasharray="2 3"/>` +
    `<circle cx="${cx}" cy="388" r="10" fill="#0b0915" stroke="#b99c62" stroke-width="1.2"/>` +
    `<text x="${cx}" y="391" text-anchor="middle" fill="#e8dcc2" font-size="8.5">☽</text>` +
    `<text x="${cx}" y="407" text-anchor="middle" fill="#c9ba9a" font-size="8.5" letter-spacing="0.8" font-family="Cinzel,serif">VEIL LANTERN · SHADOW</text>` +
    `</g></svg>`;
}
