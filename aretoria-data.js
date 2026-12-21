/**
 * Aretoria v1 — realm, guardian and dialogue data (no DOM, importable in node for tests).
 *
 * Cosmology: V1 "horizontal" Aretoria — six VIA-virtue realms plus the Shadow Realm
 * (seven environments), entered from the Axial Realm (the shared realm of existence; the golden thread is the
 * gold light running through every bridge and portal that joins the realms into one whole). Irishnu, the Guide, greets
 * you in the hub. Names, temples and virtues come from the author's Aretoria project notes;
 * the Shadow Realm has no named central guardian there, so it uses the neutral name
 * "Guardian of the Veil". Since v25 every realm host is presented as that realm's
 * Guardian and described as a warrior suited to the realm (guardian.warrior).
 * v26 wires painted guardian portraits, Irishnu's portrait, and realm backdrops.
 * v27 adds the Axial hub painted backdrop (HUB.realmBackdrop = RP('axial')); entry still uses SHRINE_IMAGE.
 * v28: mobile portrait siblings under .../mobile/ (~576×1024); pickArtPath + ART_MOBILE_MQ for responsive art.
 *
 * (Authoring note: Irishnu (the default guide) is the author's in-game self, his old LARP name (he/him), in ivory-and-sapphire armor,
 * never a jester. In-world he calls himself the self the visitor sends ahead; the LARP backstory stays off-screen.
 * The visitor arrives through the central blue portal of the Axial Realm and Irishnu greets him there (v35
 * 'arrive' node). He does what is needed and often wraps it in dry wit, a riddle or gentle misdirection, but
 * the sincere guidance always comes first and the humour is never announced or named. v35 lore pass: robe →
 * armor, portal arrival, Shadow lies across its own bridge. v66: Guardians are warriors who protect their realms
 * (they may offer advice now and then); the virtues housed in each temple are its advisors.
 * v36 (author): six great temples, each holding one great virtue; the 81 virtues are shared among the six
 * temples (14/14/14/13/13/13), none on the axis. The golden thread is a feature of the world, not a being:
 * nobody holds or weaves it.)
 *
 * Dialogue trees are scripted (no AI). A choice's `next` is a node id in the same tree
 * or one of: '@hub' (return to the Axial hub), '@close' (close the dialogue),
 * '@realm:<id>' (travel straight to another realm). A choice with `save: true` stores the
 * text typed in that node's input under the legacy per-day key
 * "mec-realm:YYYY-MM-DD:<realm>" (same key portal.js has always used).
 */

export const GROUNDING = 'How does this fit my real circumstances?';

/* The author's own words (from the Aretoria note and creed). Keep verbatim; never paraphrase. */
export const OPENING = "Within me blooms Aretoria, a constellation of legendary realms where ancient advisors, masters of space and time, guide adventurous souls who rise to the challenge of creating, building, and adventuring in an ever-expanding universe.";
export const CLOSING = "Thus, I stand—a testament to the power of a life lived with intention and grace.";
export const CREED = {
  title: "The Divine Evolution Creed",
  paragraphs: [
      "I affirm one infinite, eternal God: omnipotent, omniscient, omnipresent, omni-benevolent, and omnitemporal, encompassing the ruliad of all possible rules, computations, histories, and possibilities. All that is, all that could be, all that is imagined, and even all that appears as non-being or impossibility exists within and as expressions of this single self-existent reality, with the material realm, and nature itself, existing as a portion of this reality.",
      "Within this oneness exists eternal relationality: a divine community of persons in perfect unity, love, and distinction, the fundamental pattern of consciousness and relationship.",
      "Humanity is not separate from this reality but literally of its kind: intelligences on an eternal journey of growth, refinement, and exaltation. Our purpose is to progress toward godhood: to become joint-heirs and co-creators, increasing in glory, intelligence, and creative power forever.",
      "We live this truth through reason, science, ethical discipline, and secular wisdom in daily life. Evidence, liberty, critical inquiry, and human flourishing are the proper methods for navigating existence. Revelation, when it occurs, aligns with and accelerates natural law rather than violating it.",
      "Thus, the cosmos is a living, evolving divinity awakening and dancing through us, as us. Through God, we are becoming more fully conscious and glorious in and as the universe. Every act of learning, creation, love, and moral courage participates in this grand divinization. We are evolving facets of the divine, called to consciously accelerate its unfolding."
  ],
  affirmation: ["This is the nature of reality.", "This is who we are.", "I am part of this."]
};


/**
 * How long a narration line (the opening line, the closing line) stays on screen before
 * it moves on by itself: about 4 s plus 60 ms per character. Visitors can always tap,
 * click, or press Enter/Space to move on sooner.
 */
export const READ_BASE_MS = 4000;
export const READ_PER_CHAR_MS = 60;
export function readMs(text) {
  const n = String(text == null ? '' : text).trim().length;
  return READ_BASE_MS + READ_PER_CHAR_MS * n;
}

/** Legacy-compatible storage key for a realm's reflection on a Gregorian date. */
export function reflectionKey(iso, realmId) {
  return `mec-realm:${iso}:${realmId}`;
}

const pad = (n) => String(n).padStart(2, '0');
export function isoDate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Which of the author's rituals falls on this (local) date, and which realm suits it.
 * Sunday → weekly self-audit (Justice) · 1st/3rd Saturday → relationship reflection
 * (Humanity) · last day of the month → monthly review (Temperance) · otherwise the
 * daily reflection (Wisdom).
 */
export function ritualFor(date, gentle = false) {
  const dow = date.getDay();
  const dom = date.getDate();
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  // Family links (v70): the same days and realms, offered as gentle invitations, never as the visitor's fixed routine.
  if (gentle) {
    if (dow === 0) return { id: 'sunday-audit', name: 'a quiet look back on the week', realm: 'justice',
      line: 'It is Sunday, a good evening to look back on your week, if you like: what went well, and what you would weigh differently.' };
    if (dow === 6 && (dom <= 7 || (dom >= 15 && dom <= 21))) return { id: 'relationship', name: 'a thought for the people you love', realm: 'humanity',
      line: 'It is Saturday, a gentle day to think of the people closest to you, perhaps with Empathy and Compassion in the Hearth of Hearts.' };
    if (dom === last) return { id: 'monthly', name: 'a look back on the month', realm: 'temperance',
      line: 'It is the last day of the month, a quiet moment to look back on it, if you wish.' };
    return { id: 'daily', name: 'a small reflection', realm: 'wisdom',
      line: 'Today is open; any small reflection will do.' };
  }
  if (dow === 0) return { id: 'sunday-audit', name: 'the Sunday self-audit', realm: 'justice',
    line: 'It is Sunday: the evening of your weekly self-audit and 1–10 scorecard.' };
  if (dow === 6 && (dom <= 7 || (dom >= 15 && dom <= 21))) return { id: 'relationship', name: 'the relationship reflection', realm: 'humanity',
    line: 'It is the ' + (dom <= 7 ? 'first' : 'third') + ' Saturday: your relationship reflection, with Empathy and Compassion in the Hearth of Hearts.' };
  if (dom === last) return { id: 'monthly', name: 'the monthly review', realm: 'temperance',
    line: 'It is the last day of the month: time for your monthly review.' };
  return { id: 'daily', name: 'the daily reflection', realm: 'wisdom',
    line: 'Today is a day for your daily reflection.' };
}

/** Replace {tokens} in dialogue text. Unknown tokens are left as-is (tests catch them). */
export function fillTokens(text, ctx) {
  return String(text).replace(/\{(\w+)\}/g, (m, k) => (ctx && ctx[k] != null ? String(ctx[k]) : m));
}

export const TOKENS = ['ritual', 'ritualLine', 'suggest', 'suggestTemple', 'suggestId', 'weekday', 'name', 'Name', 'guide'];

/* ---------- the visitor's name (v37): asked once, kept in this browser only ----------
   Dialogue never hard-codes a person: {name} mid-sentence, {Name} at the start of a sentence, both filled at
   render time from localStorage (NAME_KEY). Skipping uses the fallback "traveler" ("Traveler." at a sentence
   start). Names are cleaned to letters (any script), spaces, hyphens and apostrophes, at most NAME_MAX. */
export const NAME_KEY = 'mec-aretoria:name';
export const NAME_ASKED_KEY = 'mec-aretoria:name-asked';
/** Set once the visitor's first conversation with the guide ends; later visits get the short return greeting. */
export const FIRST_VISIT_KEY = 'mec-aretoria:first-visit-done';
export const NAME_FALLBACK = 'traveler';
export const NAME_MAX = 24;
export function cleanName(raw) {
  let s = String(raw == null ? '' : raw).normalize('NFC').replace(/[^\p{L}\p{M}\s'’-]/gu, '').replace(/\s+/gu, ' ').trim();
  s = Array.from(s).slice(0, NAME_MAX).join('').trim();
  return /\p{L}/u.test(s) ? s : '';
}
/** {name} / {Name} values: the cleaned name as typed (first letter raised at a sentence start), or the fallback. */
export function nameForms(raw) {
  const n = cleanName(raw) || NAME_FALLBACK;
  const first = Array.from(n)[0];
  return { name: n, Name: first.toLocaleUpperCase() + n.slice(first.length) };
}

export function tokenContext(date, realms = REALMS, visitorName = '') {
  const r = ritualFor(date, isFamilyGuide());
  const sug = realms.find((x) => x.id === r.realm) || realms[0];
  return {
    ...nameForms(visitorName),
    guide: guideName(),
    ritual: r.name,
    ritualLine: r.line,
    suggest: sug.name,
    suggestTemple: sug.temple,
    suggestId: sug.id,
    weekday: date.toLocaleDateString('en-US', { weekday: 'long' })
  };
}

/* -------------------------------------------------------------------------- */
/* Hub: the Axial Realm and Irishnu                                            */
/* -------------------------------------------------------------------------- */

export const HUB = {
  id: 'axial',
  name: 'The Axial Realm',
  sub: 'The shared realm of existence',
  // no virtues live on the axis (v36): all 81 are shared among the six great temples
  thread: 'The golden thread: the gold light running through every bridge and portal, joining the realms into one whole.'
};

/* The reflection guide is swappable (ROADMAP: each visitor may later name their own guide and design its
   costume). Dialogue says {guide}, never the name; the portraits live in GUIDE_ART only. */
export const GUIDE_NAME_DEFAULT = 'Irishnu';

/* Family guides (v68): owner-made guides, one per person, chosen by link. ?guide=<slug> (a lowercase first name)
   picks that person's guide and remembers it in this browser (GUIDE_KEY), so later visits without the param keep
   it; ?guide=default (or ?guide=irishnu) and the Hall's "Use the default guide" forget it. Each entry: the guide's
   name, the armor phrase in "Who are you, really?" (a family guide also carries its own self-description `who` and
   matching closing choice `whoGo`, so it speaks as this visitor's reflection, not Irishnu's lore; and may carry a longer
   `label`: the full name shown wherever the guide is labeled (card, name plate, Hall, alt and aria text, landing),
   while `name` is what the guide is called in spoken dialogue), the visitor's name to prefill (only when none is saved yet;
   still editable in the Hall), and the art (desktop hub card; its phone sibling comes from mobileArtPath; dialogue
   face; arrival layer). Family art lives in assets/aretoria/guides/<slug>/ and is built by
   qa/aretoria/family-guides/build/build_guide.py (the same scene-integration pass as Irishnu). Unknown slugs are
   ignored. The default link (no param, nothing saved) is always Irishnu. */
export const GUIDE_KEY = 'mec-aretoria:guide';
export const GUIDE_DEFAULT_ID = 'irishnu';
const familyArt = (slug) => ({ portrait: `assets/aretoria/guides/${slug}/card.jpg`, avatar: `assets/aretoria/guides/${slug}/face.jpg`, arrival: `assets/aretoria/guides/${slug}/arrival.webp` });
export const GUIDES = {
  irishnu: { name: GUIDE_NAME_DEFAULT, look: 'in ivory and sapphire', visitor: '',
    art: { portrait: 'assets/aretoria/guardians/irishnu.jpg', avatar: 'assets/aretoria/guardians/irishnu-face.jpg', arrival: 'assets/aretoria/arrival/irishnu.webp' } },
  jill: { name: 'Luz Liath', look: 'in violet and emerald', visitor: 'Jill', art: familyArt('jill'),
    who: "I am {guide}, your guide and your reflection: the self you send ahead into Aretoria, in violet and emerald, keeping watch at the center so you never forget why you came. Every realm out there is one face of the same whole, {name}, and so are you. Choose any gate and I will be beside you on the bridge, and here at the center when you return.",
    whoGo: 'Then walk with me: let me explore.' },
  jaycee: { name: 'Elysia Starweaver', look: 'in gold and teal', visitor: 'Jaycee', art: familyArt('jaycee'),
    who: "I am {guide}, your guide and your reflection: the self you send ahead into Aretoria, in gold and teal, so that someone at the center holds the thread of why you came. Every realm out there is one face of the same whole, {name}, and so are you. Wherever you wander, follow the golden thread home; I will be at the center, keeping the way back lit.",
    whoGo: 'Then light the way: let me explore.' },
  chaz: { name: 'Lucid', label: 'Lucid Leridian Zol Gottsbrakiyre son of Svordsythe Zol Gottsbrakiyre', look: 'in black and opal', visitor: 'Chaz', art: familyArt('chaz'),
    who: "I am {guide}, your guide and your reflection: the self you send ahead into Aretoria, in black and opal, standing ready at the center so you always remember why you came. Every realm out there is one face of the same whole, {name}, and so are you. Choose any gate; I will hold this ground until you return.",
    whoGo: 'Then hold the center: let me explore.' }
};
const hasGuide = (id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(GUIDES, id);
/** Which guide a visit gets: { id, save: 'set' | 'clear' | null, fromLink }. Pure (no storage access). */
export function resolveGuide(search, stored) {
  let q = null;
  try { q = new URLSearchParams(search || '').get('guide'); } catch { q = null; }
  q = q == null ? null : String(q).trim().toLowerCase();
  if (q === 'default' || q === GUIDE_DEFAULT_ID) return { id: GUIDE_DEFAULT_ID, save: 'clear', fromLink: true };
  if (q && hasGuide(q)) return { id: q, save: stored === q ? null : 'set', fromLink: true };
  return { id: hasGuide(stored) ? stored : GUIDE_DEFAULT_ID, save: null, fromLink: false };
}
function bootGuide() {
  if (typeof window === 'undefined' || typeof location === 'undefined') return GUIDE_DEFAULT_ID;
  let stored = null;
  try { stored = localStorage.getItem(GUIDE_KEY); } catch { stored = null; }
  const r = resolveGuide(location.search, stored);
  try {
    if (r.save === 'set') localStorage.setItem(GUIDE_KEY, r.id);
    if (r.save === 'clear') localStorage.removeItem(GUIDE_KEY);
    const v = cleanName(GUIDES[r.id].visitor || '');
    if (r.fromLink && v && !cleanName(localStorage.getItem(NAME_KEY) || '')) { localStorage.setItem(NAME_KEY, v); localStorage.setItem(NAME_ASKED_KEY, '1'); }
  } catch { /* private mode: the link still works for this visit */ }
  return r.id;
}
/** The guide for this visit (family link, remembered family guide, or Irishnu). */
export const GUIDE_ID = bootGuide();
export const ACTIVE_GUIDE = GUIDES[GUIDE_ID];
export const isFamilyGuide = () => GUIDE_ID !== GUIDE_DEFAULT_ID;
/* Personal lines (v70, the author's plan): the default link keeps every line exactly as written. Family links soften the
   author's own routines into gentle invitations, frame the Creed as the Creed of Aretoria and use a visitor-neutral
   Hall lead; the opening and closing narration stay as an epigraph. */
const FAMILY_GENTLE = isFamilyGuide();
const CREED_REF = FAMILY_GENTLE ? 'the Creed of Aretoria' : 'your Creed';
const CREED_CHOICE = FAMILY_GENTLE ? 'Read the Creed of Aretoria' : 'Read my Creed';
export const HALL_LEAD = FAMILY_GENTLE ? 'The virtues to compound within yourself:' : 'The virtues I seek to compound within myself:';
export const CREED_FRAME = FAMILY_GENTLE ? 'The Creed of Aretoria' : '';
const ARRIVE_TEXT = "{Name}. Steady now; the portal sets everyone down a little dazzled. You are standing at the center of the Axial Realm, the shared realm of existence: one whole, with every realm held inside it. The golden thread runs through every bridge and portal. I hold the threshold, and, when it is needed, the traveler’s attention.";
const WHO_GO = ACTIVE_GUIDE.whoGo || 'Then remind me: let me explore.';
const WHO_TEXT = ACTIVE_GUIDE.who || "Your guide, and your reflection: the self you send ahead into Aretoria, " + ACTIVE_GUIDE.look + ", so that someone at the center always remembers why you came. I point at doors, and now and then at the one walking through them; you are the door that matters most and opens least. Every realm out there is one face of the same whole, {name}, and so are you. I am simply the reminder, armored so you will take me seriously.";
const REALMS_TEXT = "Six great temples, {name}, each holding one great virtue. From left to right around this hall: Courage in the Forge of Valor, Justice in the Scales of Equity, Humanity in the Hearth of Hearts, Temperance in the Veil of Balance, Wisdom in the Prism of Insight, and Transcendence in the Nebula of Awe. The eighty-one virtues are shared among those six temples, each with a single home. Every temple’s Guardian serves to protect that realm: Valorix, Justar, Amara, Moder, Sophia and Auria, in that order. The virtues housed in each temple are its advisors. Across its own bridge lies the Shadow Realm, watched by the Guardian of the Veil from the Veil of Shadows: where what is out of balance gets looked at honestly instead of hidden. And this is the Axial Realm, the shared hall that joins them all; the portal set you down in the middle of it. Every door opens from here. That is rather the point of a hall.";
const GREET_TEXT = "Ah, {name}. Right on time, or time is right on you; from the center it is hard to tell which. This is the Axial Realm, the shared realm of existence: one whole, with every realm held inside it. The golden thread runs through every bridge and portal. I hold the threshold, and, when it is needed, the traveler’s attention.";

export const GUIDE = {
  id: GUIDE_ID,
  name: ACTIVE_GUIDE.name,
  label: ACTIVE_GUIDE.label || ACTIVE_GUIDE.name,
  title: 'the Guide',
  source: 'notes', // name/persona from notes; appearance per the author: ivory-and-sapphire armor
  look: 'ivory-and-sapphire armor',
  color: '#f1d58e',
  dialogue: {
    start: 'greet',
    arrivalStart: 'arrive', // the greeting at the portal (Axial arrival); later taps on his card open 'greet'
    firstStart: 'greetFirst', firstArrivalStart: 'arriveFirst', // first visit only (see FIRST_VISIT_KEY)
    nodes: {
      // First visit (no FIRST_VISIT_KEY yet): the realms first, or who he is. The Shadow question only appears
      // once the realms have been explained. Node variants track what has been asked: realms / realmsAfterWho,
      // who (before the realms) / whoAfterRealms.
      arriveFirst: {
        text: ARRIVE_TEXT,
        choices: [
          { label: 'What are the realms?', next: 'realms' },
          { label: 'Who are you, really?', next: 'who' }
        ]
      },
      greetFirst: {
        text: GREET_TEXT,
        choices: [
          { label: 'What are the realms?', next: 'realms' },
          { label: 'Who are you, really?', next: 'who' }
        ]
      },
      // Every later visit: straight to the day, or out the door.
      arrive: {
        text: ARRIVE_TEXT,
        choices: [
          { label: 'Where should I go today?', next: 'today' },
          { label: 'I know the way. Let me explore.', next: 'go' }
        ]
      },
      greet: {
        text: GREET_TEXT,
        choices: [
          { label: 'Where should I go today?', next: 'today' },
          { label: 'I know the way. Let me explore.', next: 'go' }
        ]
      },
      realms: {
        text: REALMS_TEXT,
        choices: [
          { label: 'And the Shadow Realm?', next: 'shadow' },
          { label: 'Who are you, really?', next: 'whoAfterRealms' },
          { label: 'Where should I go today?', next: 'today' },
          { label: 'Let me explore.', next: 'go' }
        ]
      },
      realmsAfterWho: {
        text: REALMS_TEXT,
        choices: [
          { label: 'And the Shadow Realm?', next: 'shadow' },
          { label: 'Where should I go today?', next: 'today' },
          { label: 'Let me explore.', next: 'go' }
        ]
      },
      who: {
        text: WHO_TEXT,
        choices: [
          { label: 'What are the realms?', next: 'realmsAfterWho' },
          { label: 'Where should I go today?', next: 'today' },
          { label: WHO_GO, next: 'go' }
        ]
      },
      whoAfterRealms: {
        text: WHO_TEXT,
        choices: [
          { label: 'And the Shadow Realm?', next: 'shadow' },
          { label: 'Where should I go today?', next: 'today' },
          { label: WHO_GO, next: 'go' }
        ]
      },
      today: {
        text: '{ritualLine} I could pretend to consult the stars, but the calendar already did: the {suggest} Realm suits it, and its Guardian waits in the {suggestTemple}. Whatever door you take, keep one small question in your pocket on the way back: how does this fit my real circumstances? It is a little question. It opens all the big doors.',
        choices: [
          { label: 'Take me to {suggest}.', next: '@realm:{suggestId}' },
          { label: 'Tell me about the realms first.', next: 'realms' },
          { label: 'I’ll choose my own gate.', next: 'go' }
        ]
      },
      shadow: {
        text: "Every lamp worth lighting throws a shadow. That is not the lamp failing; that is the lamp working. Aretoria walks the middle path: darkness is not evil to deny but a distortion, an imbalance on the way to becoming whole. Across its own bridge from the plaza lies the Veil of Shadows, an obsidian labyrinth with a mirror pool and a dim flame of awareness, watched by the Guardian of the Veil. Its far bridges reach Courage, Humanity and Temperance, so no one has to find the way out alone. Go there when anger, envy or regret calls. No one is judged there. The mirror does not even remember faces.",
        choices: [
          { label: 'What are the realms of light?', next: 'realms' },
          { label: 'Where should I go today?', next: 'today' },
          { label: 'I understand. Let me explore.', next: 'go' }
        ]
      },
      go: {
        text: "Then choose a gate. Touch one and you will cross; I have yet to see one refuse. To come home, follow the golden thread back to the axis, the only road in Aretoria that grows shorter the farther you walk it. The Hall of Virtues keeps all eighty-one, and " + CREED_REF + " waits beside it. As for me, look to the corner of your eye: I will be there, pretending not to wait. Someone has to be at the center when you get back.",
        choices: [
          { label: 'Walk the realms', next: '@close' },
          { label: 'Open the Hall of Virtues', next: '@hall' },
          { label: CREED_CHOICE, next: '@creed' }
        ]
      }
    }
  }
};

/* -------------------------------------------------------------------------- */
/* The seven environments                                                      */
/* -------------------------------------------------------------------------- */

/** Guardian portraits: assets/aretoria/guardians/<guardian slug>.jpg (landscape 1024×576). */
export const GUARDIAN_DIR = 'assets/aretoria/guardians/';
export const GP = (slug) => `${GUARDIAN_DIR}${slug}.jpg`;
/** Mobile portrait guardians: assets/aretoria/guardians/mobile/<slug>.jpg (~576×1024). */
export const GPm = (slug) => `${GUARDIAN_DIR}mobile/${slug}.jpg`;

/** Realm painted backdrops: assets/aretoria/realms/<realm id>.jpg (landscape 1024×576). */
export const REALM_DIR = 'assets/aretoria/realms/';
export const RP = (realmId) => `${REALM_DIR}${realmId}.jpg`;
/** Mobile portrait realm backdrops: assets/aretoria/realms/mobile/<id>.jpg (~576×1024). */
export const RPm = (realmId) => `${REALM_DIR}mobile/${realmId}.jpg`;

/** matchMedia query for portrait art (aligned with CSS @media max-width: 699px). */
export const ART_MOBILE_MQ = '(max-width: 699px)';

export const REALMS = [
  {
    id: 'courage', name: 'Courage', color: '#ef7a4f', order: 1,
    temple: 'Forge of Valor',
    templeDesc: 'An anvil-shaped fortress of obsidian, glowing with inner flames, where virtues are tempered like steel.',
    landscape: 'Jagged mountains, rivers of molten determination, storm-swept peaks.',
    virtues: ['Courage', 'Assertiveness', 'Confidence', 'Determination', 'Enthusiasm', 'Optimism', 'Passion', 'Perseverance', 'Resilience', 'Tenacity', 'Honesty', 'Resolve', 'Zest'],
    particles: 'embers',
    guardianPortrait: GP('valorix'),
    realmBackdrop: RP('courage'),
    guardian: {
      name: 'Valorix', title: 'the Stormheart', source: 'notes',
      warrior: 'storm-forged champion',
      look: 'Storm-forged champion: colossal knight armored in lightning-forged plates, mane of thunderclouds, eyes like embers.'
    },
    dialogue: {
      "start": "greet",
      "nodes": {
        "greet": {
          "text": "{Name}! Good. Boots on the anvil-ground. I am Valorix the Stormheart, Guardian of Courage. Courage is not the absence of fear, but the thunder that drowns it out. So. What battle brought you to the Forge of Valor?",
          "choices": [
            {
              "label": "Something I’ve been avoiding.",
              "next": "virtue"
            },
            {
              "label": "I’m angry and need somewhere to put it.",
              "next": "anger"
            },
            {
              "label": "Who are you, under the armor?",
              "next": "who"
            },
            {
              "label": "Tell me about your realm.",
              "next": "virtue"
            }
          ]
        },
        "who": {
          "text": "The first storm that made me broke my first armor. I walked out of it anyway. That is the whole story. Moder trained beside me here once, and still cools my steel at the tempering pool. {guide} calls me “loud.” {guide} is correct.",
          "choices": [
            {
              "label": "And the realm itself?",
              "next": "virtue"
            },
            {
              "label": "Then help me face something.",
              "next": "reflect"
            }
          ]
        },
        "virtue": {
          "text": "I guard the forge. Its virtues do the counseling: Assertiveness, Determination, Resilience, Perseverance, Honesty. Resilience wears her scars as veins of gold. Optimism swears every night ends. Find their gates along the ridge.",
          "choices": [
            {
              "label": "Help me face it.",
              "next": "reflect"
            },
            {
              "label": "What about anger?",
              "next": "anger"
            }
          ]
        },
        "anger": {
          "text": "Then strike the anvil, not the person. Shaped anger holds a boundary and speaks plainly. Unshaped, it only burns, and that is my realm’s shadow: bravado, wrath, charging just to feel brave. Let us shape it.",
          "choices": [
            {
              "label": "Show me what to forge.",
              "next": "reflect"
            }
          ]
        },
        "reflect": {
          "text": "For your weekly scorecard. One fear. Not five. Name the one you will walk toward this week, and the first step you will take.",
          "input": {
            "placeholder": "The fear… my first step…"
          },
          "choices": [
            {
              "label": "Seal it in the forge",
              "next": "bless",
              "save": true
            },
            {
              "label": "I’ll carry it unwritten",
              "next": "bless"
            }
          ]
        },
        "bless": {
          "text": "Fist to chest: “I feel the edge. I choose the step. I am the force.” Again, louder. Good. The forge will be hot when you come back to tell me how it went.",
          "choices": [
            {
              "label": "Return to the Axial hub",
              "next": "@hub"
            },
            {
              "label": "Stay by the forge",
              "next": "@close"
            }
          ]
        }
      }
    }
  },
  {
    id: 'justice', name: 'Justice', color: '#f1d58e', order: 2,
    temple: 'Scales of Equity',
    templeDesc: 'An enormous balance beam suspended in the air, engraved in gold with laws and oaths.',
    landscape: 'Grand halls of marble and balanced scales amid orderly cities.',
    virtues: ['Justice', 'Fairness', 'Integrity', 'Honor', 'Loyalty', 'Trust', 'Sincerity', 'Truthfulness', 'Respect', 'Responsibility', 'Reliability', 'Dignity', 'Authenticity', 'Cooperation'],
    particles: 'dust',
    guardianPortrait: GP('justar'),
    realmBackdrop: RP('justice'),
    guardian: {
      name: 'Justar', title: 'the Balancer', source: 'notes',
      warrior: 'paladin of the balance',
      look: 'Paladin of the balance: scale-bearing holy knight upholding fairness.'
    },
    dialogue: {
      "start": "greet",
      "nodes": {
        "greet": {
          "text": "Be welcome under the Scales of Equity, {name}. I am Justar the Balancer, Guardian of Justice. My blade stays sheathed; the scale does my fighting. Every oath on this beam began as a small choice. I do not condemn. I weigh. What would you place on the scales?",
          "choices": [
            {
              "label": "My week.",
              "next": "audit"
            },
            {
              "label": "What do the scales measure?",
              "next": "virtue"
            },
            {
              "label": "Have you ever weighed wrong?",
              "next": "who"
            }
          ]
        },
        "who": {
          "text": "Once. Early. I weighed a traveler and found only debt. Amara sat him at her hearth and found the reason. Since then the beam carries mercy as a counterweight. {guide} calls that the one joke I have ever told.",
          "choices": [
            {
              "label": "What do the scales measure?",
              "next": "virtue"
            },
            {
              "label": "Then weigh my week.",
              "next": "audit"
            }
          ]
        },
        "virtue": {
          "text": "My advisors are the virtues engraved here: Integrity, Fairness, Honor, Trust, Truthfulness, Responsibility. Honor keeps your vows; Trust guards what others gave you. Hear them before you hear me. Justice begins with what was yours to carry.",
          "choices": [
            {
              "label": "Weigh my week with me.",
              "next": "audit"
            }
          ]
        },
        "audit": {
          "text": FAMILY_GENTLE ? "Weigh the way a quiet look back on the week might, if you keep one. Separate what you could control from what you could not. Hold yourself to the first. Release the second without shame. A scale that only punishes is broken; that is this realm’s shadow." : "Weigh as your Sunday self-audit does. Separate what you could control from what you could not. Hold yourself to the first. Release the second without shame. A scale that only punishes is broken; that is this realm’s shadow.",
          "choices": [
            {
              "label": "I’m ready to weigh it.",
              "next": "reflect"
            },
            {
              "label": "Remind me of the virtues first.",
              "next": "virtue"
            }
          ]
        },
        "reflect": {
          "text": "Then the plain question: what promise do you owe, and to whom? Yourself counts. Name it, and the day you will keep it.",
          "input": {
            "placeholder": "The promise, to whom, and when…"
          },
          "choices": [
            {
              "label": "Engrave it on the beam",
              "next": "bless",
              "save": true
            },
            {
              "label": "Weigh it in silence",
              "next": "bless"
            }
          ]
        },
        "bless": {
          "text": "The beam steadies. Balance is not perfection, {name}; it is honest correction, made again and again. I will keep this page open until the promise is paid.",
          "choices": [
            {
              "label": "Return to the Axial hub",
              "next": "@hub"
            },
            {
              "label": "Remain in the marble halls",
              "next": "@close"
            }
          ]
        }
      }
    }
  },
  {
    id: 'humanity', name: 'Humanity', color: '#6fd39a', order: 3,
    temple: 'Hearth of Hearts',
    templeDesc: 'A circular pavilion of living wood and crystal veins, warm as an eternal bonfire, with a fountain of empathy at its core.',
    landscape: 'Blooming meadows, rivers of empathy, groves of bioluminescent vines, bridges of woven light.',
    virtues: ['Love', 'Empathy', 'Compassion', 'Unity', 'Kindness', 'Generosity', 'Gentleness', 'Caring', 'Consideration', 'Encouragement', 'Friendliness', 'Helpfulness', 'Tolerance', 'Xeniality'],
    particles: 'lanterns',
    guardianPortrait: GP('amara'),
    realmBackdrop: RP('humanity'),
    guardian: {
      name: 'Amara', title: 'the Heartbloom', source: 'notes',
      warrior: 'warrior-healer',
      look: 'Warrior-healer: vine- and rose-crowned defender whose chest opens into an infinite garden of light.'
    },
    dialogue: {
      "start": "greet",
      "nodes": {
        "greet": {
          "text": "Come in from the cold, dear one. I am Amara the Heartbloom, Guardian of Humanity. These hands bind wounds, and when a heart must be defended, they hold the shield. The fountain of empathy has been flowing all day for you. How is your heart, {name}?",
          "choices": [
            {
              "label": "Full. I want to share it.",
              "next": "virtue"
            },
            {
              "label": "Heavy. Someone is on my mind.",
              "next": "heavy"
            },
            {
              "label": "How did your garden begin?",
              "next": "who"
            }
          ]
        },
        "who": {
          "text": "With a wound I refused to let scar shut. Things grew in it. Justar learned mercy at this fire, and I learned from Justar that love without truth is only comfort. The golden thread runs warmest here. I like to think that is my doing.",
          "choices": [
            {
              "label": "Tell me about the Hearth.",
              "next": "virtue"
            },
            {
              "label": "Someone is on my mind.",
              "next": "heavy"
            }
          ]
        },
        "virtue": {
          "text": "I keep watch over this hearth, dear one; the counsel comes from those around its fire: Empathy, Compassion, Kindness, Generosity, Unity. Empathy will sit inside your view; Compassion will get up and do something about it. I keep the fire going and the door safe while you all talk.",
          "choices": [
            {
              "label": "Help me reflect on my people.",
              "next": "reflect"
            },
            {
              "label": "Someone is weighing on me.",
              "next": "heavy"
            }
          ]
        },
        "heavy": {
          "text": "Then we won’t hurry. Gentleness lives here too, and Kindness can soften almost any storm. One warning, gently: this realm’s shadow is giving until you vanish. Your heart is one of the people at this hearth.",
          "choices": [
            {
              "label": "I’m ready to reflect.",
              "next": "reflect"
            }
          ]
        },
        "reflect": {
          "text": FAMILY_GENTLE ? "Here is a gentle invitation, whenever it suits you: who should feel your love this week, and how will they know it?" : "This is your relationship reflection, first and third Saturdays. Who should feel your love this week, and how will they know it?",
          "input": {
            "placeholder": "Who, and how they’ll know…"
          },
          "choices": [
            {
              "label": "Let the fountain keep it",
              "next": "bless",
              "save": true
            },
            {
              "label": "Hold it in my heart",
              "next": "bless"
            }
          ]
        },
        "bless": {
          "text": "Oh, that’s lovely. May your kindness be a spark in Aretoria’s dawn. Go and love someone in a way they can feel, and come back and tell me their face.",
          "choices": [
            {
              "label": "Return to the Axial hub",
              "next": "@hub"
            },
            {
              "label": "Stay by the hearth",
              "next": "@close"
            }
          ]
        }
      }
    }
  },
  {
    id: 'temperance', name: 'Temperance', color: '#8fd8d0', order: 4,
    temple: 'Veil of Balance',
    templeDesc: 'A translucent dome of silk-like energy that shifts to keep its equilibrium.',
    landscape: 'Serene meadows and calm seas with minimalist architecture; a tempering pool.',
    virtues: ['Temperance', 'Moderation', 'Self-discipline', 'Forgiveness', 'Humility', 'Contentment', 'Patience', 'Harmony', 'Tact', 'Commitment', 'Modesty', 'Serenity', 'Quietudeness', 'Cleanliness'],
    particles: 'mist',
    guardianPortrait: GP('moder'),
    realmBackdrop: RP('temperance'),
    guardian: {
      name: 'Moder', title: 'the Equilibrator', source: 'notes',
      warrior: 'disciplined monk-warrior',
      look: 'Disciplined monk-warrior: silk-robed balancer harmonizing extremes.'
    },
    dialogue: {
      "start": "greet",
      "nodes": {
        "greet": {
          "text": "Breathe with the tide, {name}. In… and out. I am Moder the Equilibrator, Guardian of Temperance. I trained a lifetime to strike once… and to know when not to strike at all. The Veil of Balance moves so it never breaks. What feels out of balance?",
          "choices": [
            {
              "label": "I’ve been running hot.",
              "next": "pool"
            },
            {
              "label": "Teach me balance.",
              "next": "virtue"
            },
            {
              "label": "Where did you learn stillness?",
              "next": "who"
            }
          ]
        },
        "who": {
          "text": "At Valorix’s forge. I was the hottest student there. Burned every blade. So I walked here… and sat… for a long time. He still visits. I still cool his steel. {guide} says we are one guardian with two moods.",
          "choices": [
            {
              "label": "Teach me balance.",
              "next": "virtue"
            },
            {
              "label": "I’ve been running hot.",
              "next": "pool"
            }
          ]
        },
        "virtue": {
          "text": "Your advisors here are quiet ones. Moderation. Self-discipline. Forgiveness. Contentment. Humility. Listen to them one at a time. Restraint and release… two hands on the same thread. Too much restraint, and you go numb. That is my realm’s shadow.",
          "choices": [
            {
              "label": "Let me reflect.",
              "next": "reflect"
            },
            {
              "label": "Where do I cool down?",
              "next": "pool"
            }
          ]
        },
        "pool": {
          "text": "The tempering pool. The archway from the Shadow Realm opens here. Fire cools… into measured passion. Put your hands in. Ask the water how to keep the flame without the burn.",
          "choices": [
            {
              "label": "I’m ready to reflect.",
              "next": "reflect"
            }
          ]
        },
        "reflect": {
          "text": FAMILY_GENTLE ? "Let any look back begin in the stillness. One thing. What will you set down: a habit, a grudge, a weight that was never yours?" : "Let your monthly review begin in the stillness. One thing. What will you set down: a habit, a grudge, a weight that was never yours?",
          "input": {
            "placeholder": "I will set down…"
          },
          "choices": [
            {
              "label": "Let the veil hold it",
              "next": "bless",
              "save": true
            },
            {
              "label": "Release it to the tide",
              "next": "bless"
            }
          ]
        },
        "bless": {
          "text": "Enough is a feast, {name}. Take one breath slower than you want to. There. Balance travels with you.",
          "choices": [
            {
              "label": "Return to the Axial hub",
              "next": "@hub"
            },
            {
              "label": "Linger by the calm sea",
              "next": "@close"
            }
          ]
        }
      }
    }
  },
  {
    id: 'wisdom', name: 'Wisdom', color: '#7fb8ff', order: 5,
    temple: 'Prism of Insight',
    templeDesc: 'A towering structure of iridescent crystal that refracts light into rainbows of wisdom.',
    landscape: 'Ancient forests of glowing trees, crystal-clear lakes reflecting infinite possibilities, floating libraries.',
    virtues: ['Wisdom', 'Vision', 'Understanding', 'Creativity', 'Imagination', 'Equanimity', 'Wonder', 'Orderliness', 'Purposefulness', 'Preparedness', 'Idealism', 'Flexibility', 'Ethicality'],
    particles: 'motes',
    guardianPortrait: GP('sophia'),
    realmBackdrop: RP('wisdom'),
    guardian: {
      name: 'Sophia', title: 'the Eternal Oracle', source: 'notes',
      warrior: 'battle-sage',
      look: 'Battle-sage: luminous figure with eyes holding the weight of ages, robes woven from threads of time.'
    },
    dialogue: {
      "start": "greet",
      "nodes": {
        "greet": {
          "text": "Welcome, {name}. I am Sophia the Eternal Oracle, Guardian of Wisdom, a battle-sage who wins most battles before they begin. The Prism has been turning your light into colors all day. I have no quick answers, only the quiet truth that lasts. What are you seeking?",
          "choices": [
            {
              "label": "Clarity on a decision.",
              "next": "virtue"
            },
            {
              "label": "To understand my day.",
              "next": "reflect"
            },
            {
              "label": "Tell me of your realm.",
              "next": "lore"
            },
            {
              "label": "Do you ever doubt?",
              "next": "who"
            }
          ]
        },
        "who": {
          "text": "Doubt is how I keep my robes woven. {guide} and I have argued since before the axis had a name; I ask why, {guide} asks why not. The golden thread passes through my Prism and comes out as seven colors. Which one is the true thread? Yes.",
          "choices": [
            {
              "label": "Tell me of your realm.",
              "next": "lore"
            },
            {
              "label": "Help me reflect.",
              "next": "reflect"
            }
          ]
        },
        "lore": {
          "text": "Floating libraries drift over lakes that reflect every possibility. My advisors are the virtues who shelve them: Vision looks down the roads ahead, Imagination asks “what if?”, Equanimity keeps the water still enough to read.",
          "choices": [
            {
              "label": "And what of a decision?",
              "next": "virtue"
            },
            {
              "label": "Let me reflect.",
              "next": "reflect"
            }
          ]
        },
        "virtue": {
          "text": "Wisdom balances heart and mind. Vision shows the road; Understanding shows the people on it. But beware this realm’s shadow: the library can become a hiding place. Thinking forever is just a slower way of not choosing.",
          "choices": [
            {
              "label": "Help me reflect.",
              "next": "reflect"
            }
          ]
        },
        "reflect": {
          "text": "For your daily reflection, look into the lake: what are you seeing more clearly today than you did yesterday?",
          "input": {
            "placeholder": "Today I see more clearly…"
          },
          "choices": [
            {
              "label": "Write it in the floating library",
              "next": "bless",
              "save": true
            },
            {
              "label": "Keep it in silence",
              "next": "bless"
            }
          ]
        },
        "bless": {
          "text": "Light passes through you and becomes many colors; that is not confusion, it is richness. One last thing: which belief of yours deserves a second look? Carry that question, not an answer. Go gently, {name}.",
          "choices": [
            {
              "label": "Return to the Axial hub",
              "next": "@hub"
            },
            {
              "label": "Stay beneath the Prism",
              "next": "@close"
            }
          ]
        }
      }
    }
  },
  {
    id: 'transcendence', name: 'Transcendence', color: '#c9a7f0', order: 6,
    temple: 'Nebula of Awe',
    templeDesc: 'A swirling galaxy-shaped sanctuary that expands with every act of appreciation.',
    landscape: 'Ethereal clouds and starry voids, where the Nebula of Awe phases in and out of visibility.',
    virtues: ['Gratitude', 'Hope', 'Joyfulness', 'Beauty', 'Reverence', 'Faith', 'Peace', 'Acceptance', 'Detachment', 'Excellence', 'Graciousness', 'Service', 'Thankfulness'],
    particles: 'stars',
    guardianPortrait: GP('auria'),
    realmBackdrop: RP('transcendence'),
    guardian: {
      name: 'Auria', title: 'the Awestruck', source: 'notes',
      warrior: 'celestial seraph-knight',
      look: 'Celestial seraph-knight: galaxy-robed, winged, inspiring wonder.'
    },
    dialogue: {
      "start": "greet",
      "nodes": {
        "greet": {
          "text": "Oh, {name}, look up! I am Auria the Awestruck, Guardian of Transcendence. My wings are for lifting others, my lance for keeping wonder safe. The Nebula grew a little when you arrived; it grows with every act of appreciation. What have you come to celebrate?",
          "choices": [
            {
              "label": "Something good happened.",
              "next": "virtue"
            },
            {
              "label": "I need hope.",
              "next": "hope"
            },
            {
              "label": "Why are you always so amazed?",
              "next": "who"
            }
          ]
        },
        "who": {
          "text": "Because I almost stopped being! Long ago I flew so high I forgot the ground, and the stars went dull. Amara sent me down to sit with people again. Now I come back to the axis just to watch the golden thread shine as the bridges catch the light. It never gets old. Nothing does, if you look.",
          "choices": [
            {
              "label": "Show me your realm.",
              "next": "virtue"
            },
            {
              "label": "I need hope.",
              "next": "hope"
            }
          ]
        },
        "virtue": {
          "text": "Meet my advisors, the brightest virtues in the sky: Gratitude, Joyfulness, Beauty, Reverence, Service. Gratitude sings over every gift; Joyfulness can’t sit still. Festivals are sacred work here. Joy shared is joy made real!",
          "choices": [
            {
              "label": "Let me give thanks.",
              "next": "reflect"
            },
            {
              "label": "And hope?",
              "next": "hope"
            }
          ]
        },
        "hope": {
          "text": "Hope carries a lantern for dark paths. It isn’t pretending the night isn’t there; it’s knowing the stars are still in it. And careful: wonder can turn into floating away from what hurts. That’s my realm’s shadow. Bring your feet with you.",
          "choices": [
            {
              "label": "Let me reflect.",
              "next": "reflect"
            }
          ]
        },
        "reflect": {
          "text": "Name it so the Nebula can grow: what filled you with awe, hope or gratitude recently?",
          "input": {
            "placeholder": "I’m grateful for…"
          },
          "choices": [
            {
              "label": "Add it to the stars",
              "next": "bless",
              "save": true
            },
            {
              "label": "Keep it as a private star",
              "next": "bless"
            }
          ]
        },
        "bless": {
          "text": "There! Did you see it brighten? Now: what small wonder will you stop for this week, on purpose, even if it makes you late? Your next festival is closer than you think.",
          "choices": [
            {
              "label": "Return to the Axial hub",
              "next": "@hub"
            },
            {
              "label": "Float among the stars",
              "next": "@close"
            }
          ]
        }
      }
    }
  },
  {
    id: 'shadow', name: 'Shadow', color: '#8a7fa6', order: 7,
    temple: 'Veil of Shadows',
    templeDesc: 'An obsidian labyrinth of veiled chambers; a mirror pool reveals inner distortions, and a dim flame of awareness burns at its heart.',
    landscape: 'A misty twilight expanse of echoing caverns, thorny thickets and twisted mirrors, with bridges to Courage, Humanity and Temperance.',
    virtues: [], // cautionary aspects, not virtues
    aspects: ['Revenge (Vexara)', 'Envy (Invidia)', 'Deceit (Slytheron)', 'Destructive Desire (Ravena)', 'Greed (Aurum)', 'Wrath'],
    particles: 'fog',
    guardianPortrait: GP('shadow'),
    realmBackdrop: RP('shadow'),
    guardian: {
      name: 'Guardian of the Veil', title: 'the Veiled Sentinel', source: 'neutral',
      warrior: 'veiled sentinel',
      look: 'Veiled sentinel: hooded guardian holding the dim flame of awareness (no central guardian is named in the notes).'
    },
    dialogue: {
      "start": "greet",
      "nodes": {
        "greet": {
          "text": "You came through the veil, {name}. That took honesty. I am the Guardian of the Veil. I keep watch where the light grows thin. Nothing here is judged. The mirror pool only shows what is bent, so it can be made straight. What calls you here?",
          "choices": [
            {
              "label": "Something dark is pulling at me.",
              "next": "aspects"
            },
            {
              "label": "What is this place?",
              "next": "veil"
            },
            {
              "label": "Why have you no name?",
              "next": "who"
            },
            {
              "label": "Show me the way out.",
              "next": "bridges"
            }
          ]
        },
        "who": {
          "text": "A name is something to hide behind. Here, nothing hides. The other guardians cross my bridges when their own shadows grow. {guide} does not joke here. Even the golden thread passes through, dimmed, never cut.",
          "choices": [
            {
              "label": "What is this place?",
              "next": "veil"
            },
            {
              "label": "Something is pulling at me.",
              "next": "aspects"
            }
          ]
        },
        "veil": {
          "text": "The Veil of Shadows. Around us lie the aspect temples: Vexara’s smoldering fortress of revenge, Invidia’s tower of cracked emeralds, Slytheron’s halls of masks, Ravena’s volcanic pit, Aurum’s vault of crumbling gold. None is evil to deny; each is a distortion asking to be made whole.",
          "choices": [
            {
              "label": "I recognize one of them.",
              "next": "aspects"
            },
            {
              "label": "Where do the bridges lead?",
              "next": "bridges"
            }
          ]
        },
        "aspects": {
          "text": "Then name it, and the dim flame grows. Every shadow protects something. Revenge guards a wound. Envy hides a longing. Deceit shields a fear. Look into the pool.",
          "choices": [
            {
              "label": "I’ll look.",
              "next": "reflect"
            }
          ]
        },
        "reflect": {
          "text": "What feeling are you resisting? And what is it trying to protect?",
          "input": {
            "placeholder": "The feeling… what it protects…"
          },
          "choices": [
            {
              "label": "Let the pool hold it",
              "next": "bridges",
              "save": true
            },
            {
              "label": "Leave it unspoken",
              "next": "bridges"
            }
          ]
        },
        "bridges": {
          "text": "From shadow to wholeness. The iron bridge to Courage, for resilience. The living vines to Humanity, for empathy. The twilight arch to Temperance, where fire cools. Which will you cross? And what will you carry back into the light?",
          "choices": [
            {
              "label": "Cross the iron bridge to Courage",
              "next": "@realm:courage"
            },
            {
              "label": "Follow the vines to Humanity",
              "next": "@realm:humanity"
            },
            {
              "label": "Pass the twilight arch to Temperance",
              "next": "@realm:temperance"
            },
            {
              "label": "Return to the Axial hub",
              "next": "@hub"
            }
          ]
        }
      }
    }
  }
];

export const REALM_IDS = REALMS.map((r) => r.id);
/** v67 (the author's rule): the six realms ALWAYS appear in the order their temples sit in the Axial hub painting,
    left to right (the desktop gates follow the temples: HUB_ART.desk.gates x ascending). Every list of realms,
    temples or Guardians (data, dialogue, Hall filters, landing, phone gate grid) follows this one constant.
    Shadow is not in that row: its gate sits front-centre on the bridge below the plaza, so it is listed after the six. */
export const REALM_ORDER = Object.freeze(['courage', 'justice', 'humanity', 'temperance', 'wisdom', 'transcendence']);
export const SHADOW_ID = 'shadow';
if (REALM_IDS.join() !== [...REALM_ORDER, SHADOW_ID].join()) throw new Error('REALMS must follow REALM_ORDER (hub left to right), then Shadow');

/* -------------------------------------------------------------------------- */
/* Guardians + Guide portraits; realm painted backdrops                        */
/*                                                                            */
/* Guardian: assets/aretoria/guardians/<slug>.jpg via GP('<slug>').            */
/* Guide:    assets/aretoria/guardians/irishnu.jpg via IRISHNU_PORTRAIT.       */
/* Backdrop: assets/aretoria/realms/<realm id>.jpg via RP('<realm id>').       */
/* Axial hub: HUB.realmBackdrop = RP('axial'); entry cinematic keeps SHRINE_IMAGE. */
/* All are lazy-loaded (never precached); drawn SVG / CSS scenes are fallback. */
/* -------------------------------------------------------------------------- */

/* GUARDIAN_DIR / GP() / REALM_DIR / RP() are defined above REALMS. */
/** Every picture of the guide in one place (desktop card; mobile sibling via mobileArtPath; dialogue face; the
    figure standing in the arrival scene). Swap these (and GUIDE.name) to give the visitor their own guide. */
export const GUIDE_ART = {
  portrait: ACTIVE_GUIDE.art.portrait,
  avatar: ACTIVE_GUIDE.art.avatar,
  arrival: ACTIVE_GUIDE.art.arrival
};
export const IRISHNU_PORTRAIT = GUIDE_ART.portrait;
GUIDE.portrait = GUIDE_ART.portrait;
/** The guide's display name (today the default; later the visitor's chosen fantasy name). */
export function guideName() { return (GUIDE && GUIDE.name) || GUIDE_NAME_DEFAULT; }
/** The guide's full label (card, name plate, Hall, alt/aria text); same as guideName() unless the guide has a long `label`. */
export function guideLabel() { return (GUIDE && GUIDE.label) || guideName(); }
/** Irishnu is the author's own LARP persona (he/him); the guide is swappable via GUIDE_ART / GUIDE.name. Face crop for the round dialogue avatar. */
export const IRISHNU_AVATAR = GUIDE_ART.avatar;
/** Axial hub painted floating-island backdrop (entry cinematic still uses SHRINE_IMAGE). */
HUB.realmBackdrop = RP('axial');

/* HUB_ART:BEGIN — v3 repaint anchors (hand-placed on the new art; qa/aretoria/axial-repaint/build) */
/**
 * Axial hub art anchors, in backdrop-image pixels. Each realm point is where that gate's ARCH sits:
 * the end of its painted path. `rune` is the floor sigil the Creed orb sits on. Shadow's x is always
 * the viewport centre (cx); only its y comes from here. layoutHub() maps these through background
 * cover + position (posX/posY) + the .ar-layer scale(1.06), so gates stay on their paths at any size.
 */
export const HUB_ART = {
  desk: { w: 1280, h: 720, posX: 0.5, posY: 0.45, rune: [640, 419], gates: { courage: [269, 375], justice: [425, 328], humanity: [600, 300], temperance: [763, 306], wisdom: [919, 331], transcendence: [1038, 388], shadow: [640, 540] } },
  mob: { w: 576, h: 1248, posX: 0.5, posY: 0.45, rune: [288, 669], layout: 'arc', band: [4, 515, 572, 800], temples: { courage: [43, 527], justice: [145, 527], humanity: [261, 534], temperance: [374, 527], wisdom: [481, 509], transcendence: [550, 562], shadow: [288, 780] } }
};
/* HUB_ART:END */

/* Axial arrival (first hub entry per session): the approved close greeting painting, cropped so the frame's
   bottom edge sits at source y 590 (the swirl centre, y 652, is never shown: we hover above it). Irishnu is a
   separate layer placed in art px (feet just past the portal's far gold rim, 150 px tall: true perspective with
   the hip-height balustrade and a 5.5 ft eye line), so he can shrink into his hub card on the pull-back.
   Desktop: a static window centred on the portal (approved v10-b590). Portrait screens: a slow pan from the
   garden arch (x0 130) to Irishnu at 60% across, 0.6 s hold then 4.5 s sine ease-in-out. */
export const ARRIVAL = {
  image: 'assets/aretoria/arrival/arrival.jpg', w: 1280, h: 590,
  irishnu: { src: GUIDE_ART.arrival, box: ACTIVE_GUIDE.art.arrivalBox || [671, 412, 799, 584], feet: [735, 566] },
  wisps: { desk: 'assets/aretoria/arrival/wisps-desk.webp', phone: 'assets/aretoria/arrival/wisps-phone.webp' },
  desk: { cx: 640 },
  phone: { x0: 130, irsAt: 0.6, holdMs: 600, panMs: 4500, ease: 'cubic-bezier(0.37, 0, 0.63, 1)' },
  pullMs: 1800, fadeMs: 300, sessionKey: 'mec-aretoria:arrived'
};
/** The camera window (art px) for a viewport: full height down to y 590 (or less on very wide screens, keeping
    the bottom edge at 590), width from the viewport aspect. Portrait viewports pan x0 → x1; landscape is still. */
export function arrivalWindow(vw, vh) {
  const A = ARRIVAL, a = vw / vh, pan = a < 1;
  let h = A.h, w = h * a, y0 = 0;
  if (w > A.w) { w = A.w; h = w / a; y0 = A.h - h; }
  const cx = (x) => Math.min(Math.max(x, 0), A.w - w);
  if (pan) return { pan, w, h, y0, x0: cx(A.phone.x0), x1: cx(A.irishnu.feet[0] - A.phone.irsAt * w) };
  const x = cx(A.desk.cx - w / 2);
  return { pan, w, h, y0, x0: x, x1: x };
}

/** "Guardian of Courage" … "Guardian of the Shadow Realm". */
export function guardianRole(r) {
  return r.id === 'shadow' ? 'Guardian of the Shadow Realm' : `Guardian of ${r.name}`;
}
/** Full name with epithet, e.g. "Valorix the Stormheart" / "Guardian of the Veil". */
export function guardianFullName(r) {
  const g = r.guardian;
  return g.source === 'notes' ? `${g.name} ${g.title}` : g.name;
}
/** One-line description, e.g. "Valorix the Stormheart, Guardian of Courage, a storm-forged champion". */
export function guardianLine(r) {
  const g = r.guardian;
  return r.id === 'shadow'
    ? `${g.name}, ${g.title} of the Shadow Realm`
    : `${guardianFullName(r)}, ${guardianRole(r)}, ${article(g.warrior)} ${g.warrior}`;
}
function article(w) { return /^[aeiou]/i.test(w || '') ? 'an' : 'a'; }
/** Portrait path for a realm's Guardian, or null to use the drawn figure. */
export function guardianPortraitPath(r) {
  return r && typeof r.guardianPortrait === 'string' && r.guardianPortrait ? r.guardianPortrait : null;
}
/** Irishnu the Guide portrait path, or null to use the drawn Guide figure. */
export function irishnuPortraitPath() {
  return GUIDE && typeof GUIDE.portrait === 'string' && GUIDE.portrait ? GUIDE.portrait : null;
}
/** Painted realm backdrop path, or null to keep the CSS/SVG-only scene. */
export function realmBackdropPath(r) {
  return r && typeof r.realmBackdrop === 'string' && r.realmBackdrop ? r.realmBackdrop : null;
}

/**
 * Map a desktop landscape art URL to its mobile portrait sibling.
 * Scheme: insert `/mobile/` before the filename.
 *   assets/aretoria/realms/courage.jpg     → assets/aretoria/realms/mobile/courage.jpg
 *   assets/aretoria/guardians/valorix.jpg  → assets/aretoria/guardians/mobile/valorix.jpg
 *   assets/aretoria/shrine.jpg             → assets/aretoria/mobile/shrine.jpg
 * Virtue advisor thumbs stay shared (no mobile/ siblings in this pass).
 */
export function mobileArtPath(desktopPath) {
  if (!desktopPath || typeof desktopPath !== 'string') return null;
  if (desktopPath === SHRINE_IMAGE) return SHRINE_IMAGE_MOBILE;
  const i = desktopPath.lastIndexOf('/');
  if (i < 0) return null;
  // already a mobile path
  if (desktopPath.slice(0, i).endsWith('/mobile')) return desktopPath;
  return `${desktopPath.slice(0, i + 1)}mobile/${desktopPath.slice(i + 1)}`;
}

/** Pick desktop or mobile art URL. `preferMobile` comes from matchMedia(ART_MOBILE_MQ). */
export function pickArtPath(desktopPath, preferMobile) {
  if (!desktopPath) return null;
  if (preferMobile) {
    const m = mobileArtPath(desktopPath);
    if (m) return m;
  }
  return desktopPath;
}

/* -------------------------------------------------------------------------- */
/* Integrity checks (used by mec.test.js and as a dev-time guard)              */
/* -------------------------------------------------------------------------- */

export const SPECIAL = ['@hub', '@close', '@hall', '@creed'];

/** Resolve a templated `next` (e.g. '@realm:{suggestId}') for validation. */
function resolveNext(next, ctx) {
  return String(next).replace(/\{(\w+)\}/g, (m, k) => (ctx && ctx[k] != null ? ctx[k] : m));
}

/** Returns a list of problems (empty array = OK) for one dialogue tree. */
export function validateTree(tree, realmIds = REALM_IDS, ctx = { suggestId: 'wisdom' }) {
  const errs = [];
  if (!tree || !tree.nodes) return ['missing tree'];
  const ids = Object.keys(tree.nodes);
  if (!tree.nodes[tree.start]) errs.push(`start node "${tree.start}" missing`);
  for (const k of ['arrivalStart', 'firstStart', 'firstArrivalStart']) if (tree[k] && !tree.nodes[tree[k]]) errs.push(`${k} node "${tree[k]}" missing`);
  // a tree may have a second entry point (Irishnu's arrival greeting); both roots count for reachability
  const seen = new Set([tree.start, ...['arrivalStart', 'firstStart', 'firstArrivalStart'].filter((k) => tree[k]).map((k) => tree[k])]);
  const queue = [...seen];
  while (queue.length) {
    const id = queue.shift();
    const n = tree.nodes[id];
    if (!n) continue;
    if (!n.text || typeof n.text !== 'string') errs.push(`${id}: no text`);
    if (!Array.isArray(n.choices) || n.choices.length < 1 || n.choices.length > 4) errs.push(`${id}: needs 1-4 choices`);
    for (const c of n.choices || []) {
      if (!c.label) errs.push(`${id}: choice without label`);
      const nx = resolveNext(c.next, ctx);
      if (SPECIAL.includes(nx)) continue;
      if (nx.startsWith('@realm:')) {
        if (!realmIds.includes(nx.slice(7))) errs.push(`${id}: bad realm target ${nx}`);
        continue;
      }
      if (!tree.nodes[nx]) { errs.push(`${id}: choice points to missing node "${nx}"`); continue; }
      if (c.save && !n.input) errs.push(`${id}: save choice on node without input`);
      if (!seen.has(nx)) { seen.add(nx); queue.push(nx); }
    }
    if (n.input) {
      for (const c of n.choices || []) if (c.save && !c.next) errs.push(`${id}: save without next`);
    }
  }
  for (const id of ids) if (!seen.has(id)) errs.push(`${id}: unreachable`);
  return errs;
}

export function validateAll() {
  const errs = [];
  const gi = validateTree(GUIDE.dialogue);
  errs.push(...gi.map((e) => `irishnu/${e}`));
  for (const r of REALMS) {
    if (!r.guardian || !r.guardian.name) errs.push(`${r.id}: no guardian`);
    errs.push(...validateTree(r.dialogue).map((e) => `${r.id}/${e}`));
  }
  for (const v of VIRTUES) {
    if (!REALM_IDS.includes(v.realm)) errs.push(`virtue ${v.slug}: bad realm ${v.realm}`);
    errs.push(...validateTree(advisorDialogue(v)).map((e) => `virtue ${v.slug}/${e}`));
  }
  return errs;
}

/* -------------------------------------------------------------------------- */
/* Hall of Virtues: the single virtue list (the author's note, Acceptance..Zest)  */
/*                                                                            */
/* To reveal a new advisor later: drop <slug>.jpg into                         */
/* assets/aretoria/portraits/ and add `portrait: P('<slug>')` to that entry   */
/* (P = tall portrait, like the author's own; G = landscape/generated art).      */
/* All 81 virtues have art as of v24: 22 of the author's own + 59 generated.      */
/* Optional `greet` / `teach` / `ask` / `bless` lines customise the dialogue;  */
/* without them a gentle default script is used.                              */
/*                                                                            */
/* realm: from the V1 realm mapping in the author's Grok notes (fit: 'notes').    */
/* Six virtues are not mapped there and use a best fit (fit: 'best').          */
/* v36: eight moved to balance the temples at 14/14/14/13/13/13 ('balanced').  */
/* -------------------------------------------------------------------------- */

export const PORTRAIT_DIR = 'assets/aretoria/portraits/';
export const SHRINE_IMAGE = 'assets/aretoria/shrine.jpg';
/** Entry shrine mobile portrait (~576×1024), door-biased crop. */
export const SHRINE_IMAGE_MOBILE = 'assets/aretoria/mobile/shrine.jpg';
const P = (slug) => `${PORTRAIT_DIR}${slug}.jpg`;   // the author's own portraits (tall, ~2:3)
/* Generated portraits (1024×576 landscape, figure centred). The `wide` flag lets the UI
   show them in a landscape frame when an advisor speaks; small frames crop to the centre. */
const G = (slug) => { WIDE.add(slug); return P(slug); };
const WIDE = new Set();
export const slugify = (name) => String(name).toLowerCase().replace(/[^a-z]/g, '');

/* v36 balance (author): three temples hold 14 virtues and three hold 13, with the fewest moves from the notes'
   mapping; the eight moved virtues carry fit: 'balanced'. */
const BALANCED = new Set(['acceptance', 'detachment', 'peace', 'graciousness', 'patience', 'harmony', 'excellence', 'cleanliness']);
function V(name, realm, essence, extra = {}) {
  const slug = slugify(name);
  return { slug, name, realm, fit: BALANCED.has(slug) ? 'balanced' : 'notes', essence, ...extra, ...(WIDE.has(slug) ? { wide: true } : {}) };
}

export const VIRTUES = [
  V('Acceptance', 'transcendence', 'Embracing what is, so you can act from peace instead of resistance.', { portrait: P('acceptance'),
    greet: 'Come closer, {name}. I am woven of starlight and stillness. I do not ask the universe to be other than it is. I only ask it what comes next.',
    teach: 'Acceptance is not surrender. It is the ground you stand on before you move. Whatever you stop fighting, you can finally work with.',
    ask: 'What are you still arguing with that has already happened? What would change if you accepted it today?' }),
  V('Assertiveness', 'courage', 'Speaking your truth and holding your ground with respect.', { portrait: P('assertiveness'),
    greet: 'Stand up straight, {name}. I wear the red of a heart that refuses to stay silent. Say what you mean. Say it kindly. But say it.',
    teach: 'Assertiveness lives between silence and aggression. It is a boundary drawn clearly enough that no one has to guess where you stand.',
    ask: 'What needs to be said that you have been swallowing? To whom, and in what words?' }),
  V('Authenticity', 'justice', 'Living so that the outside matches the inside.', { fit: 'best', portrait: P('authenticity'),
    greet: 'I have worn many robes across many ages, {name}, and every color in them is my own. Be welcome. Here, no one needs a mask.',
    teach: 'Authenticity is integrity turned inward: your words, choices and face all telling the same story. It is the quiet justice you do to yourself.',
    ask: 'Where today did you act like someone you are not? What would the true version of you have done?' }),
  V('Beauty', 'transcendence', 'Seeing and creating splendor that lifts the spirit.', { portrait: P('beauty'),
    greet: 'Look into my mirror, {name}. It does not show a face. It shows what you are able to see. Today, let it show you something lovely.',
    teach: 'Beauty is not decoration. It is a doorway. Every time you notice it, you widen the world a little; every time you make it, you give that doorway to someone else.',
    ask: 'What was the most beautiful thing you noticed recently, and what will you make a little more beautiful before the week is out?' }),
  V('Caring', 'humanity', 'Tending to others and yourself with attention and warmth.', { portrait: P('caring'),
    greet: 'Sit, sit. You have been carrying a great deal, haven’t you? I keep a small light in my palm for travelers. Warm your hands a while.',
    teach: 'Caring is attention made practical: noticing what someone needs and quietly providing it. Do not forget to tend your own garden as well.',
    ask: 'Who needs tending this week, including you, and what is one small act of care you can give?' }),
  V('Cleanliness', 'temperance', 'Clearing clutter of space, body and mind so clarity can enter.', { portrait: P('cleanliness'),
    greet: 'Breathe, {name}. The air here has been washed by starlight. Clear water, clear space, clear mind. That is where good choices are born.',
    teach: 'Cleanliness is respect made visible: for your body, your home and the people who share them. A cleared surface invites a clear thought.',
    ask: 'What one space, habit or thought could you clear out this week to make room for clarity?' }),
  V('Commitment', 'temperance', 'Keeping faith with your promises over time.', { portrait: P('commitment'),
    greet: 'I hold a heart between two hands, {name}, bound by rings and an anchor. Every vow you keep makes it shine a little brighter.',
    teach: 'Commitment is temperance stretched across time: choosing the same good thing again on the days it is not exciting. Its strength is quiet and cumulative.',
    ask: 'Which promise, to yourself or someone else, most deserves your recommitment this week?' }),
  V('Compassion', 'humanity', 'Feeling with another’s suffering and moving to ease it.', { portrait: P('compassion'),
    greet: 'Your heart is welcome here, {name}, whole or bruised. See, I hold one too. It glows brighter when it is shared.',
    teach: 'Compassion is empathy that moves its feet. You feel the pain, and then you do something kind about it, for others and for yourself.',
    ask: 'Whose suffering touched you recently, and what is one kind thing you could do about it?' }),
  V('Confidence', 'courage', 'Trusting your worth and your ability to meet what comes.', { portrait: P('confidence'),
    greet: 'Raise your eyes, {name}. This crown is not for me alone. Every soul who knows its worth wears one, even if no one else can see it.',
    teach: 'Confidence is not certainty of success. It is certainty that you will meet the outcome with integrity. Build it from evidence: promises kept, fears faced.',
    ask: 'What evidence do you already have that you can handle what is in front of you?' }),
  V('Consideration', 'humanity', 'Thoughtful awareness: seeing all sides before acting.', { portrait: P('consideration'),
    greet: 'Pause with me, {name}. I hold a small scale of light, one pan for your needs and one for theirs. Let us see how it settles.',
    teach: 'Consideration is mindful deliberation, the gentle art of seeing all sides before acting. It turns reactions into choices.',
    ask: 'Whose perspective did you overlook recently? How might the situation look from where they stand?' }),
  V('Contentment', 'temperance', 'Profound inner peace and the gentle acceptance of what is.', { portrait: P('contentment'),
    greet: 'Rest a moment, {name}. My bowl is full of warm light, and it is enough. I think you may already have more than you notice.',
    teach: 'Contentment is quiet fulfillment: not wanting nothing, but knowing that what is here is sufficient for this moment. Enough is a feast.',
    ask: 'What in your life right now is already enough? Name three things.' }),
  V('Cooperation', 'justice', 'Unity, mutual support and the joyful power of working together.', { portrait: P('cooperation'),
    greet: 'Open your hands, {name}. Light grows strongest where many hands meet. Who are you building with?',
    teach: 'Cooperation is the joyful power of working toward a shared purpose. It asks you to bring your strength and leave room for everyone else’s.',
    ask: 'Where could you invite someone in instead of carrying it alone?' }),
  V('Courage', 'courage', 'Acting in the presence of fear when the action serves your principles.', { portrait: P('courage'),
    greet: '{Name}. I have walked through the abyss and come back. Stand at my shoulder a moment. What is the edge in front of you?',
    teach: 'Feel the fear. It is the edge of the known. Honor it as a signal, not a sentence. True bravery is not the absence of fear; it is choosing to act in its presence when the action serves your principles.',
    ask: 'Name the single, deliberate step you will take toward what frightens you.',
    bless: 'Say it with a breath or a fist to the chest: “I feel the edge. I choose the step. I am the force.” I answer every time, {name}.' }),
  V('Creativity', 'wisdom', 'Making the new from the given; asking “what if?”', { portrait: P('creativity'),
    greet: 'Ah, {name}! Every color in my robe was once an idea nobody had tried. Shall we try another?',
    teach: 'Creativity twists the threads of the ordinary into the extraordinary. Let your mind wander like a river finding new paths, then build what you find.',
    ask: 'What is one thing you could create, build or reimagine this week, just because you can?' }),
  V('Detachment', 'transcendence', 'Loving fully while holding outcomes lightly.', { portrait: P('detachment'),
    greet: 'Float with me, {name}. Up here, the things that clutch at you look smaller. Let us loosen their grip together.',
    teach: 'Detachment is not coldness. It is release: caring deeply while letting go of what you cannot control. Your heart stays open and your hands stay free.',
    ask: 'What outcome are you gripping too tightly? What would it feel like to hold it with open hands?' }),
  V('Determination', 'courage', 'Relentless resolve that carries a goal through difficulty.', { portrait: P('determination'),
    greet: 'You found me at the stone, {name}. I have been working it all night. Some things do not move until you decide they will.',
    teach: 'Determination is the decision made once and kept every morning. It does not need to be loud. It just needs to keep showing up.',
    ask: 'What goal deserves your stubbornness right now, and what is the first move you will make on it?' }),
  V('Dignity', 'justice', 'Honoring the worth in yourself and in every person.', { portrait: P('dignity'),
    greet: 'Be welcome, {name}. You carry yourself like someone who knows your own worth. Good. Now let us make sure everyone around you is treated as though they do too.',
    teach: 'Dignity is the respect owed to every person simply for being one, yourself included. It is a quiet standard you keep even when no one is watching.',
    ask: 'Where did you, or someone near you, lose a little dignity recently? How can it be restored?' }),
  V('Empathy', 'humanity', 'Feeling with another and seeing through their eyes.', { portrait: P('empathy'),
    greet: 'Step inside the star, {name}. Every point of it is someone else’s view of the world. From here, you can see through all of them.',
    teach: 'Empathy is the thread that binds souls. Step into the pool of another’s story and let your heart weave with theirs before you judge or advise.',
    ask: 'Whose world could you step into this week? What do you think they are feeling right now?' }),
  V('Encouragement', 'humanity', 'Lifting others’ spirits and belief in themselves.', { portrait: G('encouragement'), ask: "Who near you is about to quit on something good? What will you say to them?" }),
  V('Enthusiasm', 'courage', 'Wholehearted energy that sparks action and joy.', { portrait: G('enthusiasm'), ask: "What still makes you lean forward in your chair? When will you give it an hour?" }),
  V('Equanimity', 'wisdom', 'Steadiness of mind in calm and in storm.', { portrait: G('equanimity'), ask: "What rattled you lately that will not matter in a year? How would steady-you answer it?" }),
  V('Ethicality', 'wisdom', 'Choosing the right action even when it costs.', { portrait: G('ethicality'), ask: "Where is the right thing costing you something right now? Are you willing to pay it?" }),
  V('Excellence', 'transcendence', 'Doing your best work as an offering, not for applause.', { portrait: G('excellence'), ask: "What piece of work deserves your best this week, even if no one will notice?" }),
  V('Fairness', 'justice', 'Giving everyone an even scale.', { portrait: G('fairness'), ask: "Who might be getting less than an even scale from you? What would fair look like?" }),
  V('Faith', 'transcendence', 'Trusting what cannot yet be seen.', { portrait: G('faith'), ask: "What are you trusting that you cannot yet see? What small act would honor that trust?" }),
  V('Flexibility', 'wisdom', 'Adapting gracefully when the path changes.', { portrait: G('flexibility'), ask: "Which plan are you holding so rigidly it has started to crack? What could bend?" }),
  V('Forgiveness', 'temperance', 'Releasing grudges so the heart can move freely.', { portrait: P('forgiveness'),
    greet: 'Let the golden light fall on you, {name}. Nothing you carry is too heavy to set down here.',
    teach: 'Forgiveness is release, not approval. You let go of the debt so it stops collecting interest in your heart, and you keep the lesson.',
    ask: 'Who, perhaps yourself, are you ready to forgive, even a little? What would you let go of?' }),
  V('Friendliness', 'humanity', 'Warm openness that makes others feel welcome.', { portrait: G('friendliness'), ask: "Who could you greet first, warmly, this week, before they greet you?" }),
  V('Generosity', 'humanity', 'Giving freely of time, attention and resources.', { portrait: G('generosity'), ask: "What could you give away (time, attention, a thing) without expecting it back?" }),
  V('Gentleness', 'humanity', 'Strength that chooses a soft touch.', { portrait: G('gentleness'), ask: "Where are you pressing harder than the moment needs? What would a softer touch be?" }),
  V('Graciousness', 'transcendence', 'Poise and warmth in giving and receiving.', { portrait: G('graciousness'), ask: "What gift or compliment did you brush aside? How could you receive it fully?" }),
  V('Gratitude', 'transcendence', 'Noticing gifts and giving thanks.', { portrait: G('gratitude'), ask: "Name three gifts from this week that you have not yet said thank you for." }),
  V('Harmony', 'temperance', 'Bringing discordant notes into one song.', { portrait: G('harmony'), ask: "Which two parts of your life are out of tune? What one note could bring them together?" }),
  V('Helpfulness', 'humanity', 'Lending strength where it is needed.', { portrait: G('helpfulness'), ask: "Whose load could you lighten with an hour of your strength?" }),
  V('Honesty', 'courage', 'Telling the truth, especially when it is hard.', { portrait: G('honesty'), ask: "What truth have you been softening until it is no longer true? Say it plainly here." }),
  V('Honor', 'justice', 'Keeping your sacred vows and duties.', { portrait: G('honor'), ask: "Which vow, spoken or silent, has gone quiet? How will you keep it again?" }),
  V('Hope', 'transcendence', 'A lantern for dark paths.', { portrait: G('hope'), ask: "What are you hoping for that you have stopped saying out loud? Say it here." }),
  V('Humility', 'temperance', 'A grounded view of yourself, neither high nor low.', { portrait: G('humility'), ask: "Where were you sure you were right, and were not? What did it teach you?" }),
  V('Idealism', 'wisdom', 'Shaping lofty ideals into goals.', { portrait: G('idealism'), ask: "Which lofty ideal of yours needs one concrete goal attached to it?" }),
  V('Integrity', 'justice', 'Standing firm and whole, word and deed as one.', { portrait: G('integrity'), ask: "Where do your words and your deeds disagree right now? Which one will move?" }),
  V('Imagination', 'wisdom', 'Seeing worlds that do not yet exist.', { portrait: G('imagination'), ask: "If nothing could fail, what world would you sketch first?" }),
  V('Joyfulness', 'transcendence', 'Delight that spreads.', { portrait: G('joyfulness'), ask: "What delighted you lately, and who can you share it with?" }),
  V('Justice', 'justice', 'Upholding fairness for all.', { portrait: G('justice'), ask: "Who is waiting on someone to stand up for what is fair? Could it be you?" }),
  V('Kindness', 'humanity', 'Goodwill offered freely.', { portrait: G('kindness'), ask: "What small kindness could you offer a stranger before the day ends?" }),
  V('Love', 'humanity', 'The bond that holds every realm together.', { portrait: G('love'), ask: "Who holds part of your world together? How will they feel your love this week?" }),
  V('Loyalty', 'justice', 'Steadfast faithfulness to people and principles.', { portrait: G('loyalty'), ask: "Who has stood by you quietly? How will you stand by them?" }),
  V('Moderation', 'temperance', 'Neither too much nor too little.', { portrait: G('moderation'), ask: "What do you have too much of right now, and what too little?" }),
  V('Modesty', 'temperance', 'Letting your work speak without needing the spotlight.', { portrait: G('modesty'), ask: "What good work of yours could you let speak for itself this week?" }),
  V('Optimism', 'courage', 'The dawn that follows every night.', { portrait: G('optimism'), ask: "What night are you in, and what is the first sign of its dawn?" }),
  V('Orderliness', 'wisdom', 'Structuring chaos into clarity.', { portrait: G('orderliness'), ask: "Which corner of chaos, in your space or schedule, will you bring into order?" }),
  V('Passion', 'courage', 'The fire that fuels zeal.', { portrait: G('passion'), ask: "What fire in you has been banked too long? How will you feed it?" }),
  V('Patience', 'temperance', 'Enduring with calm, trusting timing.', { portrait: G('patience'), ask: "What are you rushing that needs more time to ripen?" }),
  V('Peace', 'transcendence', 'Stillness that calms storms.', { portrait: G('peace'), ask: "Where can you make one quiet minute of peace today, and for whom?" }),
  V('Perseverance', 'courage', 'Enduring through every trial.', { portrait: G('perseverance'), ask: "What hard thing are you close to finishing? What is the next mile?" }),
  V('Preparedness', 'wisdom', 'Readying yourself for challenges ahead.', { portrait: G('preparedness'), ask: "What challenge is coming that you can ready yourself for now?" }),
  V('Purposefulness', 'wisdom', 'Aligning actions with what matters most.', { portrait: G('purposefulness'), ask: "Of everything on your list, which one task actually serves what matters most?" }),
  V('Quietudeness', 'temperance', 'A cultivated inner quiet.', { fit: 'best', portrait: P('quietudeness'), ask: "Where is the noise loudest in you? What would ten minutes of quiet reveal?" }),
  V('Reliability', 'justice', 'Being someone others can count on.', { portrait: G('reliability'), ask: "Who is counting on you right now? What will you deliver, and by when?" }),
  V('Resilience', 'courage', 'Rebounding from setbacks stronger than before.', { portrait: P('resilience'),
    greet: 'Pull up a stool by the forge, {name}. I have been hammered more times than I can count. Look at me. Still here, and stronger at the seams.',
    teach: 'Resilience is the art of weaving strength from fractures. Bend, but never break; each trial forges you anew, and the scars become veins of gold.',
    ask: 'What setback are you recovering from, and what has it taught you that makes you stronger?' }),
  V('Resolve', 'courage', 'A firm decision that does not waver under pressure.', { fit: 'best', portrait: P('resolve'),
    greet: 'You walked a long way through the forest to find me, {name}. That is resolve already. Lean on my staff a moment.',
    teach: 'Resolve is the decision behind the decision: settled so deeply that pressure cannot reopen it. Decide once, then let the decision carry you.',
    ask: 'What have you already decided in your heart but not yet committed to? Seal it here.' }),
  V('Respect', 'justice', 'Honoring the worth and boundaries of all.', { portrait: G('respect'), ask: "Whose boundary or worth did you step past? How can you honor it next time?" }),
  V('Responsibility', 'justice', 'Owning your tasks and their consequences.', { portrait: G('responsibility'), ask: "What consequence of yours are you still leaving for someone else to carry?" }),
  V('Reverence', 'transcendence', 'Honoring the sacred in all things.', { portrait: P('reverence'),
    greet: 'Hush, {name}. Listen to the stars. I am made of them, and so are you. Everything here is holy if you look long enough.',
    teach: 'Reverence is honoring the sacred, the vastness that holds you and the small things that carry it. It turns ordinary moments into temples.',
    ask: 'Where did you feel the sacred recently, in a person, place or moment?' }),
  V('Self-discipline', 'temperance', 'Mastery over impulse in service of what matters.', { portrait: G('selfdiscipline'), ask: "Which impulse keeps winning? What will you do the next time it calls?" }),
  V('Serenity', 'temperance', 'Calm clarity, untroubled at the center.', { fit: 'best', portrait: G('serenity'), ask: "What would you stop fighting if you trusted the center to hold?" }),
  V('Service', 'transcendence', 'Aiding others as an offering.', { portrait: G('service'), ask: "What could you offer someone this week as a gift, not a trade?" }),
  V('Sincerity', 'justice', 'Speaking plainly and meaning it.', { portrait: G('sincerity'), ask: "Where did you say what was expected instead of what you meant?" }),
  V('Tact', 'temperance', 'Navigating tension with gentle words.', { portrait: G('tact'), ask: "Which hard conversation needs gentler words, not softer truth?" }),
  V('Temperance', 'temperance', 'Balance in all things.', { portrait: G('temperance'), ask: "Where in your life is “enough” already here, if you would let it be?" }),
  V('Tenacity', 'courage', 'Clinging fiercely to worthy goals.', { portrait: G('tenacity'), ask: "Which worthy goal have you loosened your grip on? Grip it again: how?" }),
  V('Thankfulness', 'transcendence', 'A heart that keeps saying thank you.', { portrait: G('thankfulness'), ask: "Who shaped you and has never heard you say thank you?" }),
  V('Tolerance', 'humanity', 'A bridge across differences.', { portrait: P('tolerance'), ask: "Whose difference bothers you most? What bridge could you build toward them?" }),
  V('Trust', 'justice', 'Safeguarding bonds and giving faith.', { portrait: G('trust'), ask: "Who has trusted you with something fragile? How are you keeping it safe?" }),
  V('Truthfulness', 'justice', 'Faithfulness to what is real.', { portrait: G('truthfulness'), ask: "What have you told yourself lately that is not quite real?" }),
  V('Understanding', 'wisdom', 'Deep comprehension of people and things.', { portrait: G('understanding'), ask: "Who do you not yet understand? What question could you ask them?" }),
  V('Unity', 'humanity', 'Binding all together in one circle.', { portrait: G('unity'), ask: "Who has drifted out of your circle that belongs in it?" }),
  V('Vision', 'wisdom', 'Seeing the roads ahead.', { portrait: G('vision'), ask: "Picture yourself a year from now. What is the first road toward that view?" }),
  V('Wisdom', 'wisdom', 'Balancing heart and mind toward the quiet truth.', { portrait: G('wisdom'), ask: "Where are your heart and your mind disagreeing? What does each one know?" }),
  V('Wonder', 'wisdom', 'Awe that keeps the world new.', { portrait: G('wonder'), ask: "What ordinary thing could you look at today as if seeing it for the first time?" }),
  V('Xeniality', 'humanity', 'Hospitality and welcome to strangers.', { fit: 'best', portrait: G('xeniality'), ask: "Who is new to your world and could use a real welcome?" }),
  V('Zest', 'courage', 'Living with vigor and eagerness.', { fit: 'best', portrait: G('zest'), ask: "What would you do today with twice the vigor and half the hesitation?" })
];

/* One source of truth (v36): each realm's tag list is exactly the virtues housed in its temple, curated lead order
   first. Every virtue appears once; the realm screens, the Hall and the counts all read the same assignment. */
for (const r of REALMS) {
  const mine = VIRTUES.filter((v) => v.realm === r.id).map((v) => v.name);
  const lead = (r.virtues || []).filter((n) => mine.includes(n));
  r.virtues = [...lead, ...mine.filter((n) => !lead.includes(n))];
}

export const virtueBySlug = (slug) => VIRTUES.find((v) => v.slug === slug) || null;
export const advisorsFor = (realmId) => VIRTUES.filter((v) => v.realm === realmId && v.portrait);
export const advisorTitle = (v) => `Advisor of ${v.name}`;
export const advisorKey = (iso, v) => `mec-realm:${iso}:${v.realm}:${v.slug}`;

/** Bespoke greet, teach and bless voices for every virtue advisor (no generic templates). */
const VIRTUE_VOICES = {
  "acceptance": {
    "bless": "Walk out with open palms, {name}. What you stop wrestling loses its power to drag you."
  },
  "assertiveness": {
    "bless": "Keep your voice steady and your spine straight, {name}. Clarity is a kindness to everyone in the room."
  },
  "authenticity": {
    "bless": "Leave the mask at the door, {name}. The people worth keeping want the real face."
  },
  "beauty": {
    "bless": "Notice one thing nobody else slows down for today, {name}. That is where the door opens."
  },
  "caring": {
    "bless": "Carry the warmth with you, {name}, and leave a little of it for your own hands tonight."
  },
  "cleanliness": {
    "bless": "A clear table makes room for an honest day, {name}. Keep one corner bright."
  },
  "commitment": {
    "bless": "Show up again tomorrow when the novelty is gone, {name}. That is where the anchor holds."
  },
  "compassion": {
    "bless": "Move toward the ache instead of around it, {name}. A gentle hand changes the weather in a room."
  },
  "confidence": {
    "bless": "Trust the miles already under your boots, {name}. You have survived harder rooms than this one."
  },
  "consideration": {
    "bless": "Give the other side three honest seconds before you answer, {name}. The whole room softens when you do."
  },
  "contentment": {
    "bless": "Let enough be enough before the day is over, {name}. Peace rarely shouts."
  },
  "cooperation": {
    "bless": "Do not hoard the whole weight, {name}. Shared work turns strangers into builders."
  },
  "creativity": {
    "bless": "Make one rough, imperfect thing before you judge it, {name}. Momentum loves a messy first draft."
  },
  "detachment": {
    "bless": "Care with your whole chest and grip with loose fingers, {name}. That is how you stay free."
  },
  "determination": {
    "bless": "Stay with the stone until it cracks, {name}. Most doors open one knock after everyone else left."
  },
  "dignity": {
    "greet": "Be welcome, {name}. You carry yourself like someone who knows your own worth. Good. Now let us make sure everyone around you is treated as though they do too.",
    "bless": "Hold your standard when nobody is keeping score, {name}. Self-respect is built in quiet rooms."
  },
  "empathy": {
    "bless": "Listen past the sharp words to the fear underneath, {name}. Almost everyone is fighting something unseen."
  },
  "forgiveness": {
    "bless": "Set the ledger down before you leave, {name}. You do not have to forget in order to travel light."
  },
  "resilience": {
    "bless": "Wear the mended seams without hiding them, {name}. What bent you did not get the last word."
  },
  "resolve": {
    "bless": "Stop renegotiating what you already decided, {name}. Let the choice carry you forward."
  },
  "reverence": {
    "bless": "Treat the next ordinary hour as if it matters, {name}. It does."
  },
  "encouragement": {
    "greet": "You look like someone who knows how heavy a quiet doubt can get, {name}. Good. Then you also know what one honest word of backing is worth.",
    "teach": "Encouragement is not hollow flattery. It is lending someone your clear eyes on the day theirs are fogged over, naming the real strength they forgot they have.",
    "bless": "Say the good thing out loud while they still need it, {name}. Unspoken praise helps nobody."
  },
  "enthusiasm": {
    "greet": "Lean in, {name}. Half the world is pretending to be too cool to care. Here by the forge, we let the sparks fly when something actually matters.",
    "teach": "Enthusiasm is not manic noise. It is refusing to live half-awake. When you bring real energy to honest work, it wakes up everyone standing near you.",
    "bless": "Bring your whole pulse to the next thing you touch, {name}. Cynicism is cheap; aliveness costs courage."
  },
  "equanimity": {
    "greet": "Step out of the crosswind for a minute, {name}. The lake beneath this prism stays readable only when the surface stops thrashing.",
    "teach": "Equanimity is not numbness. You still feel the heat and the sting, but you refuse to let the weather inside your chest make decisions for your whole life.",
    "bless": "Let the first wave pass before you speak, {name}. The second wave is almost always wiser."
  },
  "ethicality": {
    "greet": "No shortcuts up here, {name}. The Prism shows every hairline crack in a clever excuse. If you came for a loophole, you picked the wrong advisor.",
    "teach": "Ethicality is choosing the clean road when the crooked one would be faster and nobody would ever audit you. Convenience is a terrible compass.",
    "bless": "Do the thing you will still respect at midnight, {name}. A clean conscience sleeps deep."
  },
  "excellence": {
    "greet": "Look at the joinery on this arch, {name}. Even the back side nobody sees is finished smooth. That is what I care about.",
    "teach": "Excellence is not perfectionism, which freezes you in fear of judgment. It is caring enough about the craft to give it your honest best even when the room is empty.",
    "bless": "Leave one piece of work better than it had to be, {name}. Your hands remember the standard you keep."
  },
  "fairness": {
    "greet": "Set both sides on the table, {name}, including the part that makes you look less innocent. My scale only works when nothing is hidden under a thumb.",
    "teach": "Fairness means applying the same rule when it costs you as when it favors you. Anyone can demand justice for themselves; the real test is giving it to a rival.",
    "bless": "Weigh people by the same measure you want when you stumble, {name}. That keeps the ground level."
  },
  "faith": {
    "greet": "The bridge ahead disappears into mist, {name}, and I know your mind wants a full map before your boot moves. Sometimes the next stone only appears once you step.",
    "teach": "Faith is not closing your eyes to facts. It is refusing to let fear write the whole future when the evidence is still unfinished.",
    "bless": "Take the step you can see, {name}. The fog rarely clears for people standing still."
  },
  "flexibility": {
    "greet": "Watch the tall reeds beside the lake, {name}. The brittle oak snaps in the gale while the reed bows, drinks the rain, and stands back up.",
    "teach": "Flexibility keeps the destination fixed while letting the route change. Stubbornness confuses loyalty to a goal with loyalty to a broken plan.",
    "bless": "Hold your aim steady and your methods loose, {name}. Adapting is not quitting."
  },
  "friendliness": {
    "greet": "No armor needed at this table, {name}. Pull up a chair. Most people are waiting for somebody else to thaw the room first.",
    "teach": "Friendliness is the small, brave act of offering warmth without demanding proof that you will get it back. One open face lowers ten defensive walls.",
    "bless": "Be the first to offer a real greeting today, {name}. Someone is hoping the world is still kind."
  },
  "generosity": {
    "greet": "A clenched fist cannot receive anything new, {name}. Open your hand and see how much more moves through you when you stop hoarding every scrap.",
    "teach": "Generosity is not only about money. Giving someone your undivided ten minutes, your credit, or your patience often costs more and heals deeper.",
    "bless": "Give something away today without keeping a receipt in your head, {name}."
  },
  "gentleness": {
    "greet": "Put the hammer down for a breath, {name}. Not every knot yields to force; some only untie when your fingers stop shaking.",
    "teach": "Gentleness is strength under control. A weak hand cannot choose to be soft; only someone with real power can decide how lightly to land.",
    "bless": "Use half the force you think the moment requires, {name}, and watch what opens."
  },
  "graciousness": {
    "greet": "Take a breath and let yourself be welcomed properly, {name}. Some travelers know how to give well, yet flinch the second anything good comes back their way.",
    "teach": "Graciousness is dignity in both directions: offering help without condescension and receiving a gift without shrinking or keeping score.",
    "bless": "Receive the next good thing cleanly, {name}, with a simple thank you and no apology."
  },
  "gratitude": {
    "greet": "Before we ask for anything else, {name}, look at what is already standing intact around you. Most of it took more grace and labor than we remember.",
    "teach": "Gratitude is not pretending hard things are good. It is refusing to let what is missing blind you to what is quietly holding you up.",
    "bless": "Name one quiet gift before you sleep tonight, {name}. Attention turns ordinary days into wealth."
  },
  "harmony": {
    "greet": "Listen closely, {name}. Two different notes do not have to become the same note to make a chord. They only need to stop fighting for the whole room.",
    "teach": "Harmony is not sameness or fake agreement. It is arranging competing needs, work, rest, and loyalties so none of them starves the others.",
    "bless": "Tune one noisy edge of your week before it grows louder, {name}."
  },
  "helpfulness": {
    "greet": "Show me where the heavy crate is, {name}. Around this oasis, we do not wait for a formal speech when someone's arms are already shaking.",
    "teach": "Helpfulness notices the practical gap and fills it without making a theater of the favor. Real help leaves the other person stronger, not indebted.",
    "bless": "Spot one small burden you can lift quietly today, {name}, and walk away without waiting for applause."
  },
  "honesty": {
    "greet": "Look me in the eye, {name}. You already know the polished version of the story. Now tell me the version you have been editing out.",
    "teach": "Honesty starts with yourself. Half the messes people blame on bad luck began with one polite lie they told to avoid a five-minute discomfort.",
    "bless": "Say one unvarnished truth cleanly today, {name}. Reality is sturdier than any cover story."
  },
  "honor": {
    "greet": "Stand at attention a moment, {name}. Honor is not a medal pinned on by strangers. It is the quiet contract between who you claim to be and what you do in the dark.",
    "teach": "Honor keeps vows long after the witnesses go home. When your word means something to you, people feel safe building beside you.",
    "bless": "Guard your word like rare iron, {name}. Once bent, it takes twice the heat to straighten."
  },
  "hope": {
    "greet": "I know the night has been long, {name}. Do not confuse a dark stretch of road with the end of the road. Take my lantern for a minute.",
    "teach": "Hope is not naive wishing that nothing will go wrong. It is stubbornly planting a tree while the winter still has teeth, because spring keeps its appointments.",
    "bless": "Keep one honest hope alive in plain sight, {name}. Even a small flame redraws the room."
  },
  "humility": {
    "greet": "Take off the stilts, {name}. Nobody walks well up there, and the ground down here is much kinder to your knees.",
    "teach": "Humility is not thinking less of yourself; it is thinking about yourself less. When you stop defending your ego, you can finally learn from anyone in the room.",
    "bless": "Ask one honest question where you usually pretend to know, {name}. Curiosity beats pride every time."
  },
  "idealism": {
    "greet": "Do not apologize for wanting a better world, {name}. Just make sure your blueprint has stairs that reach the actual dirt.",
    "teach": "Idealism without action turns into daydreaming; action without idealism turns into drudgery. Keep the high picture, then hammer one real nail toward it.",
    "bless": "Attach one concrete date to your favorite dream, {name}. Ideals grow teeth when they meet a calendar."
  },
  "integrity": {
    "greet": "One face in the plaza, the same face behind closed doors, {name}. That is the whole architecture of this citadel.",
    "teach": "Integrity means you do not split yourself into compartments to survive different rooms. When word, motive, and deed align, you stop leaking energy.",
    "bless": "Close one gap between what you believe and how you spend your hours, {name}."
  },
  "imagination": {
    "greet": "Every bridge in Aretoria existed in someone's head before a single stone was cut, {name}. What are you refusing to picture because it sounds too bold?",
    "teach": "Imagination is not an escape from reality; it is the rehearsal room for a better one. You cannot build a life you have never dared to sketch.",
    "bless": "Give a strange idea ten unedited minutes before your inner critic speaks, {name}."
  },
  "joyfulness": {
    "greet": "You can put the serious face down for five minutes, {name}. Even the stars laugh when the sky clears. Being solemn is not the same as being wise.",
    "teach": "Joyfulness is not denial of sorrow; it is defiance of despair. Letting real delight in without guilt gives you the strength to carry what is hard.",
    "bless": "Share one genuine laugh before the day shuts its doors, {name}. Joy multiplies when handed over."
  },
  "justice": {
    "greet": "Step onto the level stone, {name}. Justice is not anger dressed up as righteousness. It is steady protection for what is right, especially when the powerless are outnumbered.",
    "teach": "Justice asks two uncomfortable questions: who is bearing a cost they did not earn, and what will you actually do about it?",
    "bless": "Stand beside what is right even when the room goes quiet, {name}. Someone always needs a first voice."
  },
  "kindness": {
    "greet": "Everyone walking through that gate is carrying at least one invisible bruise, {name}. Keep your edges soft until you know the whole story.",
    "teach": "Kindness is not weakness or people-pleasing. It takes real steadiness to answer a sharp world with warmth that expects nothing in return.",
    "bless": "Leave one stranger's day slightly lighter than you found it, {name}."
  },
  "love": {
    "greet": "Come in out of the cold, {name}. Every other virtue in these six temples is just love wearing work boots for a different job.",
    "teach": "Love is not a mood that visits when convenient. It is the daily decision to will another person's real good, even when they are tired, stubborn, or imperfect.",
    "bless": "Tell someone who matters why they matter before the week slips past, {name}."
  },
  "loyalty": {
    "greet": "Fair-weather friends vanish the minute the wind turns, {name}. Sit by me. I keep track of who stays when staying costs something.",
    "teach": "Loyalty is not blind obedience; true loyalty tells a friend the hard truth in private and defends their dignity in public.",
    "bless": "Check in on someone who stood by you when you had nothing to offer, {name}."
  },
  "moderation": {
    "greet": "Look at the cup on the stone, {name}. Half full is not a lack; overflowing onto the floor is not abundance. Taste what is actually in front of you.",
    "teach": "Moderation is knowing where pleasure turns into numbness. Too much of even a good thing dulls the appetite that made it sweet.",
    "bless": "Stop one step before excess tonight, {name}, and notice how much clearer tomorrow feels."
  },
  "modesty": {
    "greet": "Quiet work lasts longer than loud credit, {name}. You do not have to announce every brick you lay for the wall to stand.",
    "teach": "Modesty is letting the work carry its own weight without begging the room for applause. Real competence rarely needs a trumpet.",
    "bless": "Do one good thing this week that nobody needs to hear about from you, {name}."
  },
  "optimism": {
    "greet": "Do not mistake a hard chapter for the ending, {name}. Look east; the sky always pales at the rim long before the sun clears the ridge.",
    "teach": "Optimism is not ignoring the storm. It is looking straight at the odds and still searching for the lever that moves them.",
    "bless": "Look for one working hinge in the hardest problem on your desk, {name}."
  },
  "orderliness": {
    "greet": "Clear a square foot of ground before you swing a sword, {name}. Clutter steals attention one tiny tax at a time until your whole day is spent.",
    "teach": "Orderliness is not rigid control. It is putting ordinary things in predictable places so your mind is free for the work that actually matters.",
    "bless": "Bring one small corner of your world into clean order today, {name}. Your mind will thank you."
  },
  "passion": {
    "greet": "Feel the heat off the coals, {name}? A banked fire keeps the hearth alive, but sooner or later you have to feed it wood if you want to forge anything.",
    "teach": "Passion is not reckless impulse; it is caring deeply enough to endure the boring parts of the craft without losing the spark.",
    "bless": "Give one honest hour to the work that makes you feel awake, {name}."
  },
  "patience": {
    "greet": "Sit down, {name}. Checking the oven every thirty seconds only lets the heat out. Some things simply take the time they take.",
    "teach": "Patience is not passive waiting. It is active steadiness while the roots do their unseen work underground.",
    "bless": "Give one slow thing room to ripen without forcing it today, {name}."
  },
  "peace": {
    "greet": "Drop your shoulders, {name}. Unclench your jaw. Notice how much of the battle you were carrying was only habit.",
    "teach": "Peace is not the absence of problems. It is the refusal to let every problem colonize the quiet center of your mind.",
    "bless": "Guard five unhurried minutes before the noise claims you, {name}."
  },
  "perseverance": {
    "greet": "Still standing, {name}? Good. The middle miles are where the crowd thins out and the real builders are left alone with the work.",
    "teach": "Perseverance is rarely dramatic. Most days it looks like showing up tired, laying three more bricks, and refusing to turn a slow week into a surrender.",
    "bless": "Take the next unglamorous mile without staring at the whole mountain, {name}."
  },
  "preparedness": {
    "greet": "Sharpen the blade while the sky is clear, {name}. Nobody learns to swim once the boat is already taking on water.",
    "teach": "Preparedness is respect for your future self. Ten quiet minutes of foresight today saves an hour of panic tomorrow.",
    "bless": "Set one thing ready tonight so tomorrow's version of you starts on solid ground, {name}."
  },
  "purposefulness": {
    "greet": "Busy is easy, {name}. Any wind can spin a weathervane. Tell me which direction you are actually sailing.",
    "teach": "Purposefulness strips away ten decent distractions so the one thing that truly matters gets your best hours, not your leftovers.",
    "bless": "Put your first energy into your real aim before answering everyone else's urgency, {name}."
  },
  "quietudeness": {
    "greet": "Do not rush to fill the silence, {name}. Let the room settle around you. Most of what you need to know is whispering beneath the static.",
    "teach": "Quietudeness is an inner stillness you cultivate on purpose, so you can walk through a loud day without absorbing every frantic rhythm around you.",
    "bless": "Take a pocket of silence with you when you leave this garden, {name}."
  },
  "reliability": {
    "greet": "If you say Thursday, let it be Thursday, {name}. In a world full of big promises and late apologies, a dependable person feels like solid bedrock.",
    "teach": "Reliability is unglamorous, repeatable trust. Keep the small commitments cleanly and people will know they can lean on you when the stakes turn real.",
    "bless": "Deliver one thing you promised before anyone has to remind you, {name}."
  },
  "respect": {
    "greet": "Every person who crosses your path is a whole universe of history you do not know yet, {name}. Step onto their ground like a guest, not an owner.",
    "teach": "Respect honors another person's dignity and boundaries even when you strongly disagree. You can challenge an idea fiercely without shrinking the human holding it.",
    "bless": "Speak to the hardest person in your week with the dignity you would want for yourself, {name}."
  },
  "responsibility": {
    "greet": "Leave the excuses outside the gate, {name}. Blame feels good for ten seconds and leaves you powerless for ten years.",
    "teach": "Responsibility is not beating yourself up. It is claiming the steering wheel: even when you did not cause the storm, you still own how you sail through it.",
    "bless": "Own your piece cleanly today, {name}, and watch how fast your footing returns."
  },
  "selfdiscipline": {
    "greet": "Your impulses are loud, {name}, but they are terrible architects. Sit with me and remember who actually runs this house.",
    "teach": "Self-discipline is not self-punishment. It is choosing what you want most over what you want right this second, until the better habit starts carrying you.",
    "bless": "Win one small argument with comfort today, {name}. The muscle grows fast."
  },
  "serenity": {
    "greet": "Look at the tide pool at your feet, {name}. The ocean outside is pounding the rocks, yet right here you can count every pebble on the bottom.",
    "teach": "Serenity is clear water in the middle of motion. You do not need the whole world to calm down before your own center steadies.",
    "bless": "Return to the quiet center whenever the day speeds up, {name}. It is always two breaths away."
  },
  "service": {
    "greet": "Ask not what status this room owes you, {name}, ask whose shoulders are aching right now. That single shift turns any hour sacred.",
    "teach": "Service is greatness turned upside down: using your strength to make someone else's path passable without turning them into your audience.",
    "bless": "Offer one quiet act of service this week with no strings tied to it, {name}."
  },
  "sincerity": {
    "greet": "Drop the rehearsed lines, {name}. People can hear the difference between a sentence that came from your chest and one borrowed off a shelf.",
    "teach": "Sincerity means your words carry your real weight. Say less if you must, but mean every syllable you hand to another person.",
    "bless": "Say one plain, honest thing today with zero performance behind it, {name}."
  },
  "tact": {
    "greet": "Truth is a surgical tool, {name}, not a club. Anyone can swing a club and call it honesty; skill is knowing where to place the edge so it heals instead of mangles.",
    "teach": "Tact does not water down the truth. It chooses the timing, tone, and privacy that give the other person a real chance to hear it.",
    "bless": "Keep the truth intact and trim the unnecessary sting, {name}."
  },
  "temperance": {
    "greet": "Neither starved nor stuffed, neither frantic nor asleep, {name}. Welcome to the narrow, luminous middle where a good life actually lasts.",
    "teach": "Temperance is the art of right proportion. Every strength becomes a flaw when pushed too far; balance is what keeps your fire from burning down the house.",
    "bless": "Find the steady middle pace today, {name}. That is the speed you can keep for decades."
  },
  "tenacity": {
    "greet": "My knuckles are scarred from holding on when the rope was wet, {name}. If the thing is worth having, do not let the first blister decide for you.",
    "teach": "Tenacity is refusing to negotiate with discouragement. Test whether the goal is still worthy; if it is, tighten your grip and try another angle.",
    "bless": "Stay with the worthy thing one round longer than feels comfortable, {name}."
  },
  "thankfulness": {
    "greet": "Look back down the trail you walked to get here, {name}. Count the hands that steadied you, some of whom never even knew they did.",
    "teach": "Thankfulness is memory with a warm heart. It refuses to pretend you built everything alone.",
    "bless": "Send one overdue word of thanks before the week closes, {name}."
  },
  "tolerance": {
    "greet": "Not everyone was cut from your timber, {name}, and thank goodness for that. A forest of one tree dies in the first blight.",
    "teach": "Tolerance is not agreeing with everything. It is keeping the human bridge standing across real differences without demanding everyone mirror you.",
    "bless": "Leave room for one person to be different from you without needing to fix them, {name}."
  },
  "trust": {
    "greet": "Hand someone a glass cup and you discover what both of you are made of, {name}. Trust is fragile, and it is still the only cement strong enough to build a life on.",
    "teach": "Trust is earned in drops and spent in buckets. Guard what others place in your hands, and have the wisdom to extend faith carefully where it is earned.",
    "bless": "Keep one fragile thing safe today, {name}. Faithfulness builds shelter for everyone."
  },
  "truthfulness": {
    "greet": "The story we tell ourselves is the hardest one to fact-check, {name}. Come sit by the light and look at what is actually there.",
    "teach": "Truthfulness is loyalty to reality over comfort. Once you name a thing accurately, even a painful thing, you can finally deal with it.",
    "bless": "Walk out into what is real, {name}. Reality is the only ground that holds weight."
  },
  "understanding": {
    "greet": "Most arguments are two people answering different questions at full volume, {name}. Slow down and hear the map they are actually holding.",
    "teach": "Understanding seeks the shape of a person or a problem before rushing to judge it. You do not have to endorse someone's choice to comprehend how they arrived there.",
    "bless": "Ask one question meant to learn rather than win today, {name}."
  },
  "unity": {
    "greet": "Notice how the six bridges all meet at one golden center, {name}. Separate, each realm is half a song; together, they hold up a world.",
    "teach": "Unity does not erase individual voices. It gathers them around something larger than anyone's ego so the circle stays whole.",
    "bless": "Mend one small rift or draw one quiet voice back into the circle, {name}."
  },
  "vision": {
    "greet": "Lift your chin above the immediate inbox, {name}. From the top of this prism you can see where your current habits arrive five years from now.",
    "teach": "Vision is not fortune-telling. It is seeing far enough down the road to notice which small choices today are quietly building tomorrow's life.",
    "bless": "Make one decision today for the person you are becoming a year from now, {name}."
  },
  "wisdom": {
    "greet": "Cleverness knows how to win an argument, {name}. Wisdom knows which arguments are not worth winning. Sit a moment.",
    "teach": "Wisdom is knowledge seasoned by humility and lived consequences. It listens to both the head and the heart, and waits until they agree before moving.",
    "bless": "Carry the deeper question home with you, {name}. Good questions outlast quick answers."
  },
  "wonder": {
    "greet": "When did you last look at something ordinary long enough to realize how improbable it is that it exists at all, {name}?",
    "teach": "Wonder is the antidote to sleepwalking. Familiarity makes us blind; attention turns a plain evening sky back into a miracle.",
    "bless": "Let one ordinary thing surprise you before the day ends, {name}."
  },
  "xeniality": {
    "greet": "A stranger at the gate is only a friend whose story you have not heard yet, {name}. Set an extra plate.",
    "teach": "Xeniality is sacred hospitality: making the newcomer feel expected, safe, and seen before they have done anything to earn a seat.",
    "bless": "Make someone feel genuinely welcome in a room where they might feel out of place, {name}."
  },
  "zest": {
    "greet": "Do not drag your feet through a life this short, {name}! Strike the flint and see how much daylight is still left on the clock.",
    "teach": "Zest is appetite for living: meeting ordinary hours with curiosity, vigor, and full presence instead of saving your energy for some mythical later.",
    "bless": "Step into the next hour like you actually chose to be here, {name}."
  }
};
for (const v of VIRTUES) {
  const extra = VIRTUE_VOICES[v.slug];
  if (extra) {
    if (extra.greet) v.greet = extra.greet;
    if (extra.teach) v.teach = extra.teach;
    if (extra.bless) v.bless = extra.bless;
  }
}

const REALM_DIALOGUE_STYLE = {
  courage: {
    teachLabel: 'Speak your truth.',
    askLabel: 'Put me to the test.',
    visitLabel: 'I only came to stand by the forge.',
    afterTeachAsk: 'Give me the hard question.',
    afterTeachEnd: 'I heard enough to move.',
    placeholder: 'Name the step you will take…',
    saveLabel: 'Hammer it into memory',
    silentLabel: 'Keep it behind my ribs',
    questOpen: (v, q) => q.focus
      ? 'You brought "' + q.focus + '" straight to the anvil, {name}. Good. Let us not dance around it.'
      : 'You forged a quest in my name, {name}. Stand square and let us sharpen it.',
    returnOpen: (v, cnt) => cnt >= 2
      ? 'Back at the forge again, {name}. Your star for ' + v.name.toLowerCase() + ' is already burning hot. Good. Courage is never finished.'
      : 'Your star already burns in the Forge of Valor, {name}. Coming back means you are ready for the next edge of ' + v.name.toLowerCase() + '.',
    crossroadsNote: (c) => ' I remember how you stood at ' + c.title + '.'
  },
  justice: {
    teachLabel: 'Weigh it for me.',
    askLabel: 'Put the scale in front of me.',
    visitLabel: 'I came to check my footing.',
    afterTeachAsk: 'Ask me what needs setting right.',
    afterTeachEnd: 'I will carry that.',
    placeholder: 'Write what is fair and true…',
    saveLabel: 'Set it on the record',
    silentLabel: 'Hold it in my own court',
    questOpen: (v, q) => q.focus
      ? 'You brought "' + q.focus + '" onto the scales, {name}. Good. Let us weigh it without flinching.'
      : 'You opened a quest of ' + v.name.toLowerCase() + ', {name}. Lay the facts on the stone.',
    returnOpen: (v, cnt) => cnt >= 2
      ? 'You keep returning to the Citadel, {name}, and your ' + v.name.toLowerCase() + ' star burns steadier each time. That is how a life stays level.'
      : 'You already kindled ' + v.name.toLowerCase() + ' in the Citadel, {name}. Returning means you are testing it against real weight.',
    crossroadsNote: (c) => ' The scales still remember your choice at ' + c.title + '.'
  },
  humanity: {
    teachLabel: 'Tell me how it lives.',
    askLabel: 'Ask what my heart needs to hear.',
    visitLabel: 'I just needed the warmth.',
    afterTeachAsk: 'Ask me your question.',
    afterTeachEnd: 'Thank you for sitting with me.',
    placeholder: 'Who or what comes to mind…',
    saveLabel: 'Keep this close',
    silentLabel: 'Carry it quietly',
    questOpen: (v, q) => q.focus
      ? 'You brought "' + q.focus + '" to the oasis, {name}. Sit down. We will handle it with care.'
      : 'You are walking a quest of ' + v.name.toLowerCase() + ', {name}. Tell me who is on your heart.',
    returnOpen: (v, cnt) => cnt >= 2
      ? 'Welcome back to the table, {name}. You have tended ' + v.name.toLowerCase() + ' more than once now, and it shows in how you arrive.'
      : 'Your light is already glowing in the Oasis, {name}. Coming back to ' + v.name.toLowerCase() + ' means someone else is about to feel its warmth.',
    crossroadsNote: (c) => ' I saw the grace you chose at ' + c.title + '.'
  },
  temperance: {
    teachLabel: 'Steady my footing.',
    askLabel: 'Ask me what I am overdoing.',
    visitLabel: 'I only came to breathe.',
    afterTeachAsk: 'Give me the measure.',
    afterTeachEnd: 'That is enough for now.',
    placeholder: 'Name what you can set down or pace…',
    saveLabel: 'Keep this measure',
    silentLabel: 'Let it settle in silence',
    questOpen: (v, q) => q.focus
      ? 'You brought "' + q.focus + '" into the garden, {name}. Take one slow breath before we untangle it.'
      : 'Your quest of ' + v.name.toLowerCase() + ' is open, {name}. Let us find the steady pace for it.',
    returnOpen: (v, cnt) => cnt >= 2
      ? 'Slow steps again, {name}. Returning to ' + v.name.toLowerCase() + ' is how rhythm becomes second nature.'
      : 'Your star is already lit over the calm sea, {name}. Returning to ' + v.name.toLowerCase() + ' keeps the water clear.',
    crossroadsNote: (c) => ' Your steadiness at ' + c.title + ' still ripples here.'
  },
  wisdom: {
    teachLabel: 'Unpack this for me.',
    askLabel: 'Turn the lens on me.',
    visitLabel: 'I came to look into the water.',
    afterTeachAsk: 'Give me the question worth carrying.',
    afterTeachEnd: 'I have enough to think on.',
    placeholder: 'Write what you see more clearly…',
    saveLabel: 'Shelve it in the library',
    silentLabel: 'Turn it over in silence',
    questOpen: (v, q) => q.focus
      ? 'You brought "' + q.focus + '" beneath the Prism, {name}. Good. Let us split the noise from the signal.'
      : 'You opened a quest of ' + v.name.toLowerCase() + ', {name}. Let us look at it from two angles.',
    returnOpen: (v, cnt) => cnt >= 2
      ? 'Back beneath the Prism, {name}. Each time you revisit ' + v.name.toLowerCase() + ', the glass shows a sharper color.'
      : 'Your star already refracts inside the Prism, {name}. Returning to ' + v.name.toLowerCase() + ' means a deeper question surfaced.',
    crossroadsNote: (c) => ' I watched how clearly you weighed ' + c.title + '.'
  },
  transcendence: {
    teachLabel: 'Lift the horizon.',
    askLabel: 'Give me your question.',
    visitLabel: 'I only came to look up.',
    afterTeachAsk: 'Ask me what endures.',
    afterTeachEnd: 'I will carry the light.',
    placeholder: 'Name what shines or endures for you…',
    saveLabel: 'Place it among the stars',
    silentLabel: 'Hold it as a quiet star',
    questOpen: (v, q) => q.focus
      ? 'You carried "' + q.focus + '" up into the Nebula, {name}. Let us look at it from a wider sky.'
      : 'You are walking a quest of ' + v.name.toLowerCase() + ', {name}. Let the wider sky steady your view.',
    returnOpen: (v, cnt) => cnt >= 2
      ? 'The Nebula brightens when you return, {name}. You have kindled ' + v.name.toLowerCase() + ' before, and the sky remembers.'
      : 'Your star of ' + v.name.toLowerCase() + ' is already shining overhead, {name}. Come look at how far its light reaches now.',
    crossroadsNote: (c) => ' The stars brightened when you walked ' + c.title + '.'
  }
};

function stateSummary(ws) {
  if (!ws || typeof ws !== 'object') return null;
  const kindled = ws.kindled && typeof ws.kindled === 'object' ? ws.kindled : {};
  const quests = Array.isArray(ws.quests) ? ws.quests : [];
  const crossroads = Array.isArray(ws.crossroads) ? ws.crossroads : [];
  const kindledCount = Object.keys(kindled).length;
  const completedCount = quests.filter((q) => !!q.completedAt).length;
  const light = kindledCount + completedCount * 2 + crossroads.length * 2;
  return { kindled, quests, crossroads, kindledCount, completedCount, light };
}

/** Scripted, state-aware dialogue for a virtue advisor (works with or without worldState). */
export function advisorDialogue(v, worldState = null) {
  const realm = REALMS.find((r) => r.id === v.realm);
  const st = REALM_DIALOGUE_STYLE[v.realm] || REALM_DIALOGUE_STYLE.wisdom;
  const ws = stateSummary(worldState);
  let greetText = v.greet;
  let blessText = v.bless;
  if (ws) {
    const activeQuest = ws.quests.find((q) => !q.completedAt && q.virtueSlug === v.slug);
    const crMatch = ws.crossroads.find((c) => c.virtue === v.slug);
    const kEntry = ws.kindled[v.slug];
    if (activeQuest) {
      greetText = st.questOpen(v, activeQuest) + (crMatch ? st.crossroadsNote(crMatch) : '');
    } else if (kEntry) {
      greetText = st.returnOpen(v, kEntry.count || 1) + (crMatch ? st.crossroadsNote(crMatch) : '');
    } else if (crMatch) {
      greetText = v.greet + st.crossroadsNote(crMatch);
    }
    if (ws.light >= 20) {
      blessText = v.bless + ' Your Sanctuary is beginning to throw real light across the plaza.';
    }
  }
  return {
    start: 'greet',
    nodes: {
      greet: {
        text: greetText,
        choices: [
          { label: st.teachLabel, next: 'teach' },
          { label: st.askLabel, next: 'reflect' },
          { label: st.visitLabel, next: 'bless' }
        ]
      },
      teach: {
        text: v.teach || `${v.name}: ${v.essence} I am one of the advisors housed in the ${realm.temple}, which ${realm.guardian.name} protects.`,
        choices: [
          { label: st.afterTeachAsk, next: 'reflect' },
          { label: st.afterTeachEnd, next: 'bless' }
        ]
      },
      reflect: {
        text: v.ask,
        input: { placeholder: st.placeholder },
        choices: [
          { label: st.saveLabel, next: 'bless', save: true },
          { label: st.silentLabel, next: 'bless' }
        ]
      },
      bless: {
        text: blessText,
        choices: [
          { label: 'Stay in the ' + realm.name + ' Realm', next: '@close' },
          { label: 'Return to the Axial hub', next: '@hub' }
        ]
      }
    }
  };
}

/** State-aware Guardian dialogue overlay: preserves every personal line in realm.dialogue while reacting to your journey. */
export function guardianDialogueFor(realm, worldState = null) {
  const ws = stateSummary(worldState);
  if (!ws || (ws.light === 0 && !ws.quests.length)) return realm.dialogue;
  const nodes = { ...realm.dialogue.nodes };
  const baseGreet = nodes.greet;
  const realmVirtues = VIRTUES.filter((v) => v.realm === realm.id);
  const realmKindled = realmVirtues.filter((v) => !!ws.kindled[v.slug]).length;
  const activeQuest = ws.quests.find((q) => !q.completedAt && q.realm === realm.id);
  const realmCr = ws.crossroads.find((c) => c.realm === realm.id);
  let dynamicGreet = null;
  if (realm.id === SHADOW_ID) {
    let brightest = null;
    for (const rid of REALM_ORDER) {
      const c = VIRTUES.filter((v) => v.realm === rid && ws.kindled[v.slug]).length;
      if (c > 0 && (!brightest || c > brightest.c)) brightest = { id: rid, c, name: REALMS.find((r) => r.id === rid).name };
    }
    if (brightest && ws.crossroads.length) {
      dynamicGreet = 'You return beneath the veil, {name}. Your ' + brightest.name + ' temple burns brightest now (' + brightest.c + ' lit), and you have walked ' + ws.crossroads.length + ' Crossroads. Every bright tower casts a longer shadow. What followed you down the bridge?';
    } else if (brightest) {
      dynamicGreet = 'Still water remembers your boots, {name}. ' + brightest.name + ' grows bright above (' + brightest.c + ' lit). Stand here a moment and look at what that strength can turn into if left unguarded.';
    }
  } else if (activeQuest) {
    const qv = virtueBySlug(activeQuest.virtueSlug);
    const qName = qv ? qv.name : realm.name;
    const focusBit = activeQuest.focus ? ' ("' + activeQuest.focus + '")' : '';
    const lines = {
      courage: '{Name}! You brought a live quest into the Forge' + focusBit + '. ' + qName + ' is waiting at the anvil. Speak to them, then take the step before the iron cools.',
      justice: 'Welcome back, {name}. I see your open quest of ' + qName + focusBit + ' resting on the scales. Do not leave it half-weighed. What needs setting straight?',
      humanity: 'I am glad you came back, {name}. You are carrying a quest of ' + qName + focusBit + '. Sit by the water a moment, then speak with ' + qName + ' about who needs care.',
      temperance: 'Easy, {name}. Your quest of ' + qName + focusBit + ' is already in motion. You do not need to force it; just bring it to ' + qName + ' and trim the noise.',
      wisdom: 'Welcome back beneath the Prism, {name}. Your quest of ' + qName + focusBit + ' is turning in the light. Consult ' + qName + ' before you rush the choice.',
      transcendence: 'Look up, {name}! Your quest of ' + qName + focusBit + ' has already stirred the Nebula. Speak with ' + qName + ' and let the wider sky clear your eyes.'
    };
    dynamicGreet = lines[realm.id] || null;
  } else if (realmKindled > 0) {
    const crBit = realmCr ? ' Your stand at ' + realmCr.title + ' still echoes here.' : '';
    const one = realmKindled === 1;
    const lines = {
      courage: '{Name}! ' + (one ? 'Your first star burns over the Forge now.' : realmKindled + ' of my ' + realmVirtues.length + ' stars burn over the Forge now.') + crBit + ' Good steel only gets sharper with use. What battle is in front of you today?',
      justice: 'Welcome back, {name}. ' + (one ? 'Your first star stands lit in the Citadel.' : realmKindled + ' of ' + realmVirtues.length + ' stars stand lit in the Citadel.') + crBit + ' The scales are steadier for it. What brings you here today?',
      humanity: 'Welcome home to the Oasis, {name}. ' + (one ? 'Your first light is glowing in our garden now.' : realmKindled + ' of ' + realmVirtues.length + ' lights are glowing in our garden now.') + crBit + ' Who is on your heart today?',
      temperance: 'Breathe, {name}. ' + (one ? 'Your first lantern is steady along the calm sea.' : realmKindled + ' of ' + realmVirtues.length + ' lanterns are steady along the calm sea.') + crBit + ' What rhythm are you tending today?',
      wisdom: 'The Prism remembers your light, {name}: ' + (one ? 'your first color is awake here.' : realmKindled + ' of ' + realmVirtues.length + ' colors are awake here.') + crBit + ' What question are you carrying today?',
      transcendence: 'Oh, {name}, look at the sky! ' + (one ? 'Your first star is shining in the Nebula now.' : realmKindled + ' of ' + realmVirtues.length + ' stars are shining in the Nebula now.') + crBit + ' What have you come to celebrate or hope for?'
    };
    dynamicGreet = lines[realm.id] || null;
  }
  if (dynamicGreet && dynamicGreet.length <= 295) {
    nodes.greet = { ...baseGreet, text: dynamicGreet };
  }
  return { ...realm.dialogue, nodes };
}

