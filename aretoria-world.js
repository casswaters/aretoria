/**
 * Aretoria World Engine: Quests of the Realm, Sanctuary Constellation Citadel,
 * Buildable Landmarks, Axis Oracle, and portable backup (no DOM required).
 */
import {
  REALMS, REALM_ORDER, SHADOW_ID, VIRTUES,
  virtueBySlug, advisorTitle, guideLabel
} from './aretoria-data.js?v=60';

const realmById = (id) => REALMS.find((r) => r.id === id) || null;

export const WORLD_KEY = 'mec-aretoria:world:v1';

export const ARCHETYPES = Object.freeze([
  {
    id: 'fear',
    realm: 'courage',
    label: 'A hard conversation or fear',
    prompt: 'Name the thing you have been putting off.',
    act: 'Take one honest five-minute step toward it today before the day closes.',
    acts: [
      'Open the message or step into the room and deliver the first honest sentence before dusk.',
      'Set a five-minute timer and do the single part of this you have been circling around all week.',
      'Name the exact fear out loud, then take the smallest real action that moves through it.',
      'Stop rehearsing the worst case and put one concrete move on the calendar today.'
    ]
  },
  {
    id: 'unfair',
    realm: 'justice',
    label: 'An unfair or tangled situation',
    prompt: 'What needs to be set straight or spoken plainly?',
    act: 'State what is fair in one clear sentence, in writing or aloud, without sharpness.',
    acts: [
      'Write down the plain facts without heat, then state what a level scale requires in one sentence.',
      'Keep one overdue promise or draw one clean boundary before the day ends.',
      'Speak up for the person or principle getting shorted, using calm, undeniable words.',
      'Own your exact piece of the tangle first, then name what needs to change next.'
    ]
  },
  {
    id: 'bond',
    realm: 'humanity',
    label: 'A strained bond or someone who needs care',
    prompt: 'Who is on your mind right now?',
    act: 'Reach out with one unhurried gesture of warmth, listening, or gratitude today.',
    acts: [
      'Send an unhurried note or call them with zero agenda except making sure they feel seen.',
      'Ask one honest question about what they are carrying, and listen all the way through without fixing it.',
      'Lift one small practical burden off their plate today without making a show of it.',
      'Offer a genuine word of thanks or warmth before pride talks you out of it.'
    ]
  },
  {
    id: 'scattered',
    realm: 'temperance',
    label: 'Feeling scattered or stretched thin',
    prompt: 'What is pulling your attention in too many directions?',
    act: 'Drop one nonessential obligation today and guard twenty quiet minutes for what matters.',
    acts: [
      'Cut one low-value task from today on purpose and protect twenty phone-free minutes for the real work.',
      'Clear one cluttered surface or tab stack, take three slow breaths, and finish a single thing cleanly.',
      'Say a polite, direct no to one extra pull on your time before your evening evaporates.',
      'Step away from the noise for fifteen unhurried minutes and return at half your usual speed.'
    ]
  },
  {
    id: 'decision',
    realm: 'wisdom',
    label: 'A messy decision with unclear stakes',
    prompt: 'What choice sits in front of you?',
    act: 'Write down the two real options, name the worst honest outcome of each, and pick your next step.',
    acts: [
      'Put the two real paths on paper, name the honest cost of each, and commit to one testable next step.',
      'Ask one trusted person the question you have been avoiding, then decide before the week closes.',
      'Separate what you actually know from what you are guessing, and act on the first solid fact.',
      'Picture looking back at this choice a year from now, then take the first step toward that view.'
    ]
  },
  {
    id: 'drift',
    realm: 'transcendence',
    label: 'Losing sight of what matters most',
    prompt: 'What feels far away today?',
    act: 'Step outside or sit in stillness for five minutes and name one thing worth building toward.',
    acts: [
      'Step outside without a screen for five minutes, look up, and name one quiet gift still holding you up.',
      'Spend twenty focused minutes on something you are building for its own worth, not for applause.',
      'Thank someone whose quiet help carried you further than you noticed at the time.',
      'Pause in the middle of the rush and treat one ordinary hour today as if it were sacred.'
    ]
  }
]);

export const LANDMARKS = Object.freeze([
  {
    id: 'anchor',
    name: 'Anchor Stone',
    need: 1,
    slot: { x: 118, y: 66 },
    desc: 'A quiet weight set into the plaza to steady the ground beneath you.'
  },
  {
    id: 'lantern',
    name: 'Vow Lantern',
    need: 3,
    slot: { x: 282, y: 66 },
    desc: 'A small gold flame kept for promises you mean to hold.'
  },
  {
    id: 'bench',
    name: 'Quiet Bench',
    need: 6,
    slot: { x: 36, y: 204 },
    desc: 'A resting place where noise can pass without entry.'
  },
  {
    id: 'sundial',
    name: 'Compass Sundial',
    need: 10,
    slot: { x: 364, y: 204 },
    desc: 'Marks direction by patient light rather than haste.'
  },
  {
    id: 'bridge',
    name: 'Bridge of Counsel',
    need: 15,
    slot: { x: 118, y: 342 },
    desc: 'Joins honest thought with steady action across the outer ring.'
  },
  {
    id: 'hearth',
    name: 'Hearth of Stillness',
    need: 21,
    slot: { x: 282, y: 342 },
    desc: 'Warmth kept for hard evenings and returning travelers.'
  },
  {
    id: 'watchtower',
    name: 'Watchtower of the Axis',
    need: 28,
    slot: { x: 200, y: 148 },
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
    crossroads: [],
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
  if (Array.isArray(raw.crossroads)) {
    base.crossroads = raw.crossroads
      .filter((c) => c && typeof c === 'object' && typeof c.id === 'string' && virtueBySlug(c.virtue))
      .slice(0, 40)
      .map((c) => ({
        id: c.id.slice(0, 48),
        title: String(c.title || '').slice(0, 80),
        virtue: c.virtue,
        realm: virtueBySlug(c.virtue).realm,
        at: typeof c.at === 'string' ? c.at.slice(0, 10) : ''
      }));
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
  const crossroadsCount = Array.isArray(state.crossroads) ? state.crossroads.length : 0;
  return kindledCount + completedCount * 2 + crossroadsCount * 2;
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

const TRIAL_INVITES = {
  courage: [
    (v) => 'Step toward the friction with ' + v.name.toLowerCase() + ' today: ' + v.ask,
    (v) => 'Put ' + v.name.toLowerCase() + ' to work before the day closes. ' + v.ask,
    (v) => 'Test your footing on ' + v.name.toLowerCase() + ' in the real world today: ' + v.ask
  ],
  justice: [
    (v) => 'Hold the scale level with ' + v.name.toLowerCase() + ' today: ' + v.ask,
    (v) => 'Bring ' + v.name.toLowerCase() + ' into one real conversation or decision today. ' + v.ask,
    (v) => 'Let ' + v.name.toLowerCase() + ' set the standard today: ' + v.ask
  ],
  humanity: [
    (v) => 'Carry ' + v.name.toLowerCase() + ' into one real human moment today: ' + v.ask,
    (v) => 'Offer ' + v.name.toLowerCase() + ' without waiting to be asked. ' + v.ask,
    (v) => 'Warm the room with ' + v.name.toLowerCase() + ' today: ' + v.ask
  ],
  temperance: [
    (v) => 'Steady your pace with ' + v.name.toLowerCase() + ' today: ' + v.ask,
    (v) => 'Make room for ' + v.name.toLowerCase() + ' before the noise takes over. ' + v.ask,
    (v) => 'Practice quiet restraint through ' + v.name.toLowerCase() + ' today: ' + v.ask
  ],
  wisdom: [
    (v) => 'Look closer through ' + v.name.toLowerCase() + ' today: ' + v.ask,
    (v) => 'Pause long enough for ' + v.name.toLowerCase() + ' to speak. ' + v.ask,
    (v) => 'Turn the Prism toward ' + v.name.toLowerCase() + ' today: ' + v.ask
  ],
  transcendence: [
    (v) => 'Lift your eyes with ' + v.name.toLowerCase() + ' today: ' + v.ask,
    (v) => 'Leave space for ' + v.name.toLowerCase() + ' in the middle of an ordinary day. ' + v.ask,
    (v) => 'Let ' + v.name.toLowerCase() + ' widen your horizon today: ' + v.ask
  ]
};

export function dailyTrialFor(isoDate, salt = 0) {
  const h = hashStr(isoDate + ':trial:' + salt);
  const idx = h % VIRTUES.length;
  const v = VIRTUES[idx];
  const r = realmById(v.realm);
  const arch = ARCHETYPES.find((a) => a.realm === v.realm) || ARCHETYPES[0];
  const pool = TRIAL_INVITES[v.realm] || TRIAL_INVITES.wisdom;
  const invite = pool[h % pool.length](v);
  return {
    isoDate,
    salt,
    virtue: v,
    realm: r,
    archetype: arch,
    title: 'Trial of ' + v.name,
    invite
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

const REALM_STEP_COPY = {
  courage: { consult: (t) => 'Meet ' + t + ' at the Forge of Valor', seal: (n) => 'Return with one honest line and hammer ' + n + ' into your Sanctuary.' },
  justice: { consult: (t) => 'Weigh this with ' + t + ' in the Citadel of Equity', seal: (n) => 'Record what held true and seal ' + n + ' into your Sanctuary.' },
  humanity: { consult: (t) => 'Sit with ' + t + ' in the Oasis of Empathy', seal: (n) => 'Note what shifted and seal ' + n + ' into your Sanctuary.' },
  temperance: { consult: (t) => 'Find your measure with ' + t + ' in the Garden of Serenity', seal: (n) => 'Write one calm line and seal ' + n + ' into your Sanctuary.' },
  wisdom: { consult: (t) => 'Look through the Prism with ' + t, seal: (n) => 'Capture what became clearer and seal ' + n + ' into your Sanctuary.' },
  transcendence: { consult: (t) => 'Look up with ' + t + ' in the Nebula of Awe', seal: (n) => 'Name what endured and seal ' + n + ' into your Sanctuary.' }
};

function defaultStepsFor(v, archetypeId, focus) {
  const r = realmById(v.realm);
  const arch = ARCHETYPES.find((a) => a.id === archetypeId) || ARCHETYPES.find((a) => a.realm === v.realm) || ARCHETYPES[0];
  const consultTarget = v.portrait ? advisorTitle(v) : r.guardian.name;
  const copy = REALM_STEP_COPY[v.realm] || REALM_STEP_COPY.wisdom;
  const actPool = Array.isArray(arch.acts) && arch.acts.length ? arch.acts : [arch.act];
  const chosenAct = actPool[hashStr(v.slug + ':' + (focus || '')) % actPool.length];
  const focusBit = focus ? ' Focus: ' + focus + '.' : '';
  return [
    { id: 'consult', label: copy.consult(consultTarget), done: false },
    { id: 'act', label: chosenAct + focusBit, done: false },
    { id: 'seal', label: copy.seal(v.name), done: false }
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


export const PILGRIM_RANKS = Object.freeze([
  { min: 45, name: 'Luminous' },
  { min: 28, name: 'Keeper of the Axis' },
  { min: 15, name: 'Builder' },
  { min: 6, name: 'Kindler' },
  { min: 1, name: 'Seeker' },
  { min: 0, name: 'Wanderer' }
]);

export const CROSSROADS = Object.freeze([
  {
    id: 'unspoken-truth',
    title: 'The Unspoken Truth',
    scene: 'Someone you respect is walking straight into a costly mistake, and everyone else in the room is smiling politely. Speaking up may bruise the moment; staying quiet lets them pay the bill later.',
    options: [
      {
        virtue: 'honesty',
        stance: 'Speak plainly before the door closes.',
        counsel: 'Kindness without truth is just a slower betrayal. Say what you see cleanly, without heat.',
        outcome: 'You chose clear speech over easy comfort. Truth spoken early leaves a smaller scar than silence kept too long.'
      },
      {
        virtue: 'tact',
        stance: 'Pull them aside privately after the room clears.',
        counsel: 'A truth handed over in front of an audience feels like a verdict. Give it in private so they can actually hear it.',
        outcome: 'You protected their dignity while keeping your integrity intact. Timing turned a confrontation into counsel.'
      },
      {
        virtue: 'understanding',
        stance: 'Ask two honest questions before offering judgment.',
        counsel: 'You may be missing a piece of the map they are holding. Let curiosity open the door first.',
        outcome: 'You traded certainty for clarity. Listening first revealed what needed to be said and what did not.'
      }
    ]
  },
  {
    id: 'unfair-credit',
    title: 'The Unfair Credit',
    scene: 'Work you poured late nights into is praised in public, and someone else steps forward to accept the applause without mentioning your name. You feel the heat rise in your chest.',
    options: [
      {
        virtue: 'assertiveness',
        stance: 'Step in calmly and name your part in the work.',
        counsel: 'Standing up for your effort is not vanity. State the facts clearly and let the record stand.',
        outcome: 'You claimed what you built without making a scene. Self-respect needs no shouting to be heard.'
      },
      {
        virtue: 'dignity',
        stance: 'Hold your composure now and address them directly afterward.',
        counsel: 'Do not hand your steadiness to someone else in a crowded room. Speak eye to eye when the noise dies down.',
        outcome: 'You kept command of yourself first. A private reckoning carried twice the weight of a public flare.'
      },
      {
        virtue: 'detachment',
        stance: 'Let the applause pass and keep your eye on the craft itself.',
        counsel: 'Credit fades by next week; the skill you forged stays in your hands. Decide whether this battle is worth your peace.',
        outcome: 'You refused to let someone else price your worth. The work itself remains yours.'
      }
    ]
  },
  {
    id: 'crowded-hour',
    title: 'The Crowded Hour',
    scene: 'Three good people ask for your help in the same week, while your own energy is already running thin. Saying yes to all of them means showing up half-present for everyone, including yourself.',
    options: [
      {
        virtue: 'moderation',
        stance: 'Accept one request fully and decline the other two honestly.',
        counsel: 'A clean no protects the yes you actually mean. Spread too thin, even good intentions turn brittle.',
        outcome: 'You guarded your limits so your presence stayed real. One kept promise outweighs three exhausted ones.'
      },
      {
        virtue: 'generosity',
        stance: 'Give a small, focused slice of help where it matters most.',
        counsel: 'You do not have to carry the whole weight to lighten someone else. Offer ten honest minutes where they count.',
        outcome: 'You found the middle path between burnout and withdrawal. Small, steady gifts travel far.'
      },
      {
        virtue: 'orderliness',
        stance: 'Pause, map the week on paper, and set clear times before answering.',
        counsel: 'Chaos makes every request feel urgent. Put the hours in front of your eyes and let reality decide.',
        outcome: 'You replaced guilt with structure. Seeing the real shape of the week quieted the noise.'
      }
    ]
  },
  {
    id: 'quiet-fracture',
    title: 'The Quiet Fracture',
    scene: 'A friendship that used to feel effortless has cooled into brief, polite messages. Neither of you named what shifted, and the distance grows heavier every month.',
    options: [
      {
        virtue: 'courage',
        stance: 'Send the first honest message and name the distance.',
        counsel: 'Someone has to step across the awkward ground first. Risk a small vulnerability to save a real bond.',
        outcome: 'You broke the stalemate with candor. Even an imperfect opening beats a slow fade.'
      },
      {
        virtue: 'compassion',
        stance: 'Reach out with warmth and zero demand for an explanation.',
        counsel: 'They may be carrying a season you cannot see. Let them feel welcome before asking why they went quiet.',
        outcome: 'You led with grace instead of keeping score. Warmth without pressure opens doors that pride keeps shut.'
      },
      {
        virtue: 'acceptance',
        stance: 'Honor what the season was without forcing it to stay the same.',
        counsel: 'Not every bond keeps the same shape forever. Gratitude for what was leaves room for what comes next.',
        outcome: 'You released the grip of resentment. Holding a relationship lightly let peace return.'
      }
    ]
  },
  {
    id: 'fork-without-map',
    title: 'The Fork Without a Map',
    scene: 'A real opportunity sits in front of you, but the path is unproven and the safe route is right beside it. Everyone around you has a confident opinion, and none of them have to live with the result.',
    options: [
      {
        virtue: 'resolve',
        stance: 'Commit to the unproven path with a clear first milestone.',
        counsel: 'Waiting for certainty is just choosing the safe route by default. Step forward and let action teach you.',
        outcome: 'You chose movement over hesitation. Courage turns an unmarked road into your own ground.'
      },
      {
        virtue: 'preparedness',
        stance: 'Test the new path on a small scale before burning the bridge.',
        counsel: 'Boldness does not require blindness. Run a real experiment so your leap lands on solid rock.',
        outcome: 'You paired ambition with craft. Testing the ground turned a gamble into a deliberate stride.'
      },
      {
        virtue: 'vision',
        stance: 'Ask which choice you will be proud to explain ten years from now.',
        counsel: 'Short-term comfort is loud; long-term regret is quiet and permanent. Zoom out until the right road clears.',
        outcome: 'You judged the fork by the life you want to build, not the fear of the afternoon.'
      }
    ]
  },
  {
    id: 'heavy-crown',
    title: 'The Heavy Crown',
    scene: 'Others are looking to you for steady leadership during a messy week when you feel just as uncertain as they do. Pretending you know everything feels hollow; showing panic will rattle the room.',
    options: [
      {
        virtue: 'sincerity',
        stance: 'Admit what is unknown, then name the next steady step.',
        counsel: 'People do not need a flawless statue. They need someone honest enough to face the storm with them.',
        outcome: 'Your candor steadied the room more than false confidence ever could.'
      },
      {
        virtue: 'resilience',
        stance: 'Absorb the shock, keep your voice calm, and hold the line.',
        counsel: 'Strength is often just refusing to pass your panic downstream. Stand firm until the dust settles.',
        outcome: 'You became the anchor the room needed. Composure under weight is quiet power.'
      },
      {
        virtue: 'cooperation',
        stance: 'Bring the sharpest voices together and share the problem openly.',
        counsel: 'Carrying the whole roof alone is pride dressed up as duty. Shared load builds shared ownership.',
        outcome: 'You traded solitary strain for collective strength. The answer came faster together.'
      }
    ]
  },
  {
    id: 'borrowed-certainty',
    title: 'The Borrowed Certainty',
    scene: 'You catch yourself repeating an old belief you inherited years ago, and for the first time you notice it no longer fits what you have actually lived. Letting it go feels like losing firm footing.',
    options: [
      {
        virtue: 'authenticity',
        stance: 'Examine it honestly and keep only what rings true in your own life.',
        counsel: 'A conviction you never tested is only rented. Make your beliefs yours or set them down.',
        outcome: 'You traded borrowed armor for lived truth. Real footing is built from the inside out.'
      },
      {
        virtue: 'humility',
        stance: 'Admit you might have been wrong and stay open to learning.',
        counsel: 'Growth begins the second you stop defending an old draft of yourself. Let wonder outrank pride.',
        outcome: 'You made room to grow without condemning who you used to be.'
      },
      {
        virtue: 'wonder',
        stance: 'Treat the question as an open horizon rather than a threat.',
        counsel: 'Not knowing is not failure; it is the doorway to seeing with fresh eyes.',
        outcome: 'You turned doubt into curiosity. The world grew wider the moment you stopped forcing it small.'
      }
    ]
  },
  {
    id: 'unfinished-debt',
    title: 'The Unfinished Debt',
    scene: 'You made a small promise weeks ago that slipped through the cracks. The other person has probably forgotten, and nobody will call you out if you quietly let it vanish.',
    options: [
      {
        virtue: 'integrity',
        stance: 'Keep the promise anyway, even late.',
        counsel: 'Your word matters most when nobody is watching. Close the loop so your own mind knows you mean what you say.',
        outcome: 'You repaired an invisible crack before it could widen. Trust in yourself grew stronger.'
      },
      {
        virtue: 'responsibility',
        stance: 'Own the miss plainly and offer a clear way to make it right.',
        counsel: 'A clean apology without excuses earns more respect than silent avoidance ever will.',
        outcome: 'You faced a small lapse head-on and turned it into proof of reliability.'
      },
      {
        virtue: 'forgiveness',
        stance: 'Release the shame of the slip so you can act cleanly now.',
        counsel: 'Beating yourself up stalls repair. Forgive the mistake, then do the next right thing.',
        outcome: 'You stepped out of guilt and back into motion.'
      }
    ]
  },
  {
    id: 'loud-room',
    title: 'The Loud Room',
    scene: 'An argument flares online or around the table, and every side is sharpening its cleverest jab. You have a sharp reply ready that would win the room and harden every heart in it.',
    options: [
      {
        virtue: 'serenity',
        stance: 'Hold your fire and let the noise spend itself.',
        counsel: 'Not every spark deserves your oxygen. Peace is not weakness; it is refusing to be baited.',
        outcome: 'You kept your center while the room spun. Silence said more than another clever line.'
      },
      {
        virtue: 'gentleness',
        stance: 'Lower the temperature with one calm, human sentence.',
        counsel: 'A soft answer breaks the rhythm of hostility. Speak to the person, not the performance.',
        outcome: 'You shifted the gravity of the room with quiet steadiness.'
      },
      {
        virtue: 'equanimity',
        stance: 'Step back and weigh what is actually true beneath the heat.',
        counsel: 'When everyone is performing certainty, balance is the rarest gift in the room.',
        outcome: 'You saw past the spectacle and kept your judgment clear.'
      }
    ]
  },
  {
    id: 'sudden-windfall',
    title: 'The Unexpected Margin',
    scene: 'A surprise gap opens in your week or your resources: extra time, unexpected energy, or a rare quiet afternoon. Habit pulls you straight toward busywork or mindless scrolling.',
    options: [
      {
        virtue: 'gratitude',
        stance: 'Pause, savor the breathing room, and thank someone who helped you get here.',
        counsel: 'Abundance feels thin until you actually notice it. Receive the gift with open hands.',
        outcome: 'You turned a spare afternoon into genuine fullness instead of letting it evaporate.'
      },
      {
        virtue: 'creativity',
        stance: 'Spend the quiet hour building something that did not exist this morning.',
        counsel: 'Unscheduled margin is the rarest soil for original work. Plant something small and real.',
        outcome: 'You used free time to create rather than consume, and left a mark that lasts.'
      },
      {
        virtue: 'service',
        stance: 'Use part of the margin to quietly lift a burden off someone else.',
        counsel: 'Overflow is meant to move. One unhurried act of help multiplies the gift.',
        outcome: 'You turned spare strength into shelter for someone who needed it.'
      }
    ]
  },
  {
    id: 'second-chance',
    title: 'The Second Chance',
    scene: 'Someone who let you down before comes back asking for another shot. They seem genuinely changed, yet the memory of the last disappointment is still sharp.',
    options: [
      {
        virtue: 'fairness',
        stance: 'Offer a clear, bounded path to rebuild trust step by step.',
        counsel: 'Grace and boundaries belong together. Give them a real chance without erasing what you learned.',
        outcome: 'You balanced mercy with clarity. Trust can grow again on honest terms.'
      },
      {
        virtue: 'hope',
        stance: 'Bet on who they are becoming rather than freezing them in their worst day.',
        counsel: 'People grow when someone leaves the door slightly open. Let hope lead with eyes open.',
        outcome: 'You offered the rarest gift: room to become better than yesterday.'
      },
      {
        virtue: 'patience',
        stance: 'Say you are open, and let steady actions over time answer the question.',
        counsel: 'Time is the truest test of change. You do not need to decide everything in one afternoon.',
        outcome: 'You let time do the sorting instead of rushing into either bitterness or blind trust.'
      }
    ]
  },
  {
    id: 'long-silence',
    title: 'The Long Silence',
    scene: 'You have been working hard toward something that matters, and nothing seems to be moving yet. No applause, no breakthrough, just ordinary days that feel invisible.',
    options: [
      {
        virtue: 'perseverance',
        stance: 'Keep laying bricks today without checking the scoreboard.',
        counsel: 'Roots grow underground long before a leaf breaks the soil. Stay faithful to the craft.',
        outcome: 'You refused to quit in the quiet middle. Endurance turns ordinary days into foundations.'
      },
      {
        virtue: 'flexibility',
        stance: 'Step back, inspect your approach, and try one fresh angle.',
        counsel: 'Stubbornness repeats a stuck move; wisdom adjusts the sail while keeping the destination.',
        outcome: 'You kept the goal alive by letting the method evolve.'
      },
      {
        virtue: 'faith',
        stance: 'Rest in the quiet conviction that honest work is never wasted.',
        counsel: 'Even unseen effort shapes the builder. Walk steady through the mist.',
        outcome: 'You found calm inside the waiting. The silence no longer felt empty.'
      }
    ]
  }
]);

export function pilgrimRank(state) {
  const light = computeLight(state);
  for (const r of PILGRIM_RANKS) {
    if (light >= r.min) return r.name;
  }
  return 'Wanderer';
}

export function dominantTemple(state) {
  let best = null;
  for (const id of REALM_ORDER) {
    const p = realmProgress(state, id);
    if (p.kindled > 0 && (!best || p.kindled > best.kindled)) {
      best = { realmId: id, name: realmById(id).name, kindled: p.kindled, rank: p.rank };
    }
  }
  return best;
}

export function chooseCrossroads(state, dilemmaId, virtueSlug, isoDate) {
  const d = CROSSROADS.find((x) => x.id === dilemmaId);
  const opt = d && d.options.find((o) => o.virtue === virtueSlug);
  const v = virtueBySlug(virtueSlug);
  if (!d || !opt || !v) return { state, ok: false };
  const prev = Array.isArray(state.crossroads) ? state.crossroads : [];
  const already = prev.some((c) => c.id === dilemmaId);
  const entry = { id: dilemmaId, title: d.title, virtue: virtueSlug, realm: v.realm, at: isoDate };
  const nextChronicle = [entry, ...prev.filter((c) => c.id !== dilemmaId)].slice(0, 40);
  const withChoice = { ...state, crossroads: nextChronicle };
  const { state: withKindle } = kindleVirtue(withChoice, virtueSlug, isoDate);
  return { state: withKindle, ok: true, newlyChosen: !already, dilemma: d, option: opt, virtue: v };
}

export function guideWhisper(state, isoDate = '') {
  const light = computeLight(state);
  const rank = pilgrimRank(state);
  const active = (state.quests || []).filter((q) => !q.completedAt);
  const dom = dominantTemple(state);
  const cr = Array.isArray(state.crossroads) ? state.crossroads : [];
  const g = guideLabel();
  const h = hashStr(String(isoDate || 'today') + ':' + light + ':' + cr.length);
  if (active.length) {
    const q = active[0];
    const s0 = q.steps && q.steps[0];
    const s1 = q.steps && q.steps[1];
    if (s0 && !s0.done) {
      return { rank, action: 'quests', text: rank + ' · "' + q.title + '" is open. Speak with its advisor first.' };
    }
    if (s1 && !s1.done) {
      return { rank, action: 'quests', text: rank + ' · "' + q.title + '" waits on your real-world step.' };
    }
    return { rank, action: 'quests', text: rank + ' · "' + q.title + '" is ready to seal into your Sanctuary.' };
  }
  const readyLm = unlockedLandmarks(state).find((l) => l.unlocked && !l.placed);
  if (readyLm && light >= 3 && (h % 2 === 0)) {
    return {
      rank,
      action: 'sanctuary',
      text: rank + ' · ' + readyLm.name + ' is ready to rise on your Sanctuary ring.'
    };
  }
  if (light === 0) {
    const fresh = [
      rank + ' · ' + g + ' invites you to face a Crossroads or kindle your first star.',
      rank + ' · Six temples wait around the plaza. Step through a door or draw from the Axis.',
      rank + ' · Begin with one honest tension at the Crossroads, or meet ' + g + ' at the center.'
    ];
    return { rank, action: 'quests', text: fresh[h % fresh.length] };
  }
  const unlit = REALM_ORDER.filter((id) => realmProgress(state, id).kindled === 0);
  if (light >= 5 && cr.length < 2) {
    return {
      rank,
      action: 'quests',
      text: rank + ' · A Crossroads waits in the plaza. Three virtues are ready to argue their case.'
    };
  }
  if (cr.length && (h % 3 === 0)) {
    const lastCr = cr[0];
    const cv = virtueBySlug(lastCr.virtue);
    return {
      rank,
      action: 'quests',
      text: rank + ' · You chose ' + (cv ? cv.name : lastCr.virtue) + ' at ' + lastCr.title + '. Carry that edge forward.'
    };
  }
  if (dom && unlit.length && light >= 6 && (h % 3 === 1)) {
    const quietRealm = realmById(unlit[h % unlit.length]);
    return {
      rank,
      action: 'sanctuary',
      text: rank + ' · ' + dom.name + ' burns brightest (' + light + ' Light), while ' + quietRealm.name + ' still waits for its first spark.'
    };
  }
  if (dom && light >= 3) {
    const domLines = [
      rank + ' · ' + dom.name + ' leads your Sanctuary at ' + dom.rank + ' rank (' + light + ' Light).',
      rank + ' · ' + light + ' Light gathered. ' + dom.name + ' glows brightest on the orbital ring.'
    ];
    return { rank, action: 'sanctuary', text: domLines[h % domLines.length] };
  }
  return {
    rank,
    action: 'oracle',
    text: rank + ' · ' + light + ' Light gathered. Draw a fresh virtue from the Axis or walk the Shadow bridge.'
  };
}

export function sanctuary3DModel(state) {
  const light = computeLight(state);
  const temples = REALM_ORDER.map((id, i) => {
    const angle = (i / REALM_ORDER.length) * Math.PI * 2 - Math.PI / 2;
    const prog = realmProgress(state, id);
    const r = realmById(id);
    const frac = prog.total ? prog.kindled / prog.total : 0;
    return {
      id,
      name: r.name,
      temple: r.temple,
      angle,
      kindled: prog.kindled,
      total: prog.total,
      rank: prog.rank,
      height: 0.34 + frac * 1.15,
      glow: 0.18 + frac * 0.82,
      stars: prog.virtues.map((v, vi) => ({
        slug: v.slug,
        name: v.name,
        lit: !!state.kindled[v.slug],
        orbitA: (vi / prog.virtues.length) * Math.PI * 2,
        orbitR: 0.24 + (vi % 2) * 0.09,
        orbitY: 0.18 + (vi % 3) * 0.24
      }))
    };
  });
  const landmarks = unlockedLandmarks(state).map((l, i) => {
    const angle = (i / LANDMARKS.length) * Math.PI * 2 - Math.PI / 3;
    return { ...l, angle, radius: 1.56 };
  });
  return {
    light,
    rank: pilgrimRank(state),
    kindledTotal: Object.keys(state.kindled || {}).length,
    temples,
    landmarks,
    shadowId: SHADOW_ID
  };
}
