export const STORAGE_KEY = 'steadyPace_v2';

export function getLocalDateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function shiftDateStr(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateStr(dt);
}

export function formatDisplayDate(dateStr) {
  const today = getLocalDateStr();
  const yesterday = shiftDateStr(today, -1);
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const label = dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  if (dateStr === today) return `Today · ${label}`;
  if (dateStr === yesterday) return `Yesterday · ${label}`;
  return label;
}

export function formatShortDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const ZONE_META = {
  green: {
    key: 'green',
    name: 'Green · Restored',
    short: 'Green',
    badgeClass: 'b-green',
    colorVar: 'var(--green)',
    heroHeadline: 'Stop while it still feels good.',
    theoryTitle: 'Why Good Days Trigger the Boom',
    theoryBody: 'When pain quiets down, your brain says “finally — let’s catch up on everything!” Spending 120% today overloads sensitive neck tissues and sparks a delayed Red flare 24–48 hours later. Bank 20–30% in the tank so tomorrow stays calm too.',
    prompt: 'Where did I stop while still feeling okay? What felt tempting to overdo?'
  },
  amber: {
    key: 'amber',
    name: 'Amber · Steady',
    short: 'Amber',
    badgeClass: 'b-amber',
    colorVar: 'var(--amber)',
    heroHeadline: 'Your baseline is your superpower.',
    theoryTitle: 'The Science of Your Amber Rhythm',
    theoryBody: 'Mild-to-moderate symptoms are a gentle yellow light asking for predictability, not heroics. Alternating shorter activity blocks with scheduled micro-rests ("rest before you drop") teaches your nervous system safety and widens capacity over weeks.',
    prompt: 'Did scheduled breaks keep symptoms steady? Which gentle activity helped most?'
  },
  red: {
    key: 'red',
    name: 'Red · Flare Care',
    short: 'Red',
    badgeClass: 'b-red',
    colorVar: 'var(--red)',
    heroHeadline: 'Rest counts. Protect your calm.',
    theoryTitle: 'A Red Day Is Protection, Not Failure',
    theoryBody: 'During a flare or bust, your nervous system has turned up its volume dial to protect you. Pushing through confirms danger signals. Switch fully to warmth, supported posture, ultra-low-effort pleasure, and gentle DOSE hormone hacks.',
    prompt: 'Looking back 1–2 days, was there a quiet boom or trigger? What gave even 10% relief?'
  }
};

export const CATEGORY_META = {
  safe: { key: 'safe', label: 'Safe Activities', short: 'Safe', badge: 'b-safe', desc: 'Low-flare, baseline-friendly tasks & gentle body care' },
  pleasure: { key: 'pleasure', label: 'Pleasure', short: 'Pleasure', badge: 'b-pleasure', desc: 'Nourishing joy that reminds you life is bigger than symptoms' },
  hormone: { key: 'hormone', label: 'Hormone Hacks', short: 'DOSE Hack', badge: 'b-hormone', desc: 'Gentle DOSE boosters for calm & natural pain relief' }
};

export const DOSE_META = {
  D: { key: 'D', name: 'Dopamine', short: 'Dopamine', role: 'Motivation & micro-wins', tip: 'Small completed wins & uplifting music dampen threat fog.', color: 'var(--dose-d)', soft: 'var(--dose-d-soft)', badge: 'b-D' },
  O: { key: 'O', name: 'Oxytocin', short: 'Oxytocin', role: 'Warmth & safety', tip: 'Cozy warmth, pets, hugs & kind texts signal safety to guarding muscles.', color: 'var(--dose-o)', soft: 'var(--dose-o-soft)', badge: 'b-O' },
  S: { key: 'S', name: 'Serotonin', short: 'Serotonin', role: 'Mood & calm steadiness', tip: 'Morning light, slow exhales & nature calm pain sensitivity.', color: 'var(--dose-s)', soft: 'var(--dose-s-soft)', badge: 'b-S' },
  E: { key: 'E', name: 'Endorphins', short: 'Endorphins', role: 'Natural pain brakes', tip: 'Real laughter, humming & gentle movement release natural relief.', color: 'var(--dose-e)', soft: 'var(--dose-e-soft)', badge: 'b-E' }
};

export const COMMON_TRIGGERS = [
  'Overdid yesterday', 'Long screen time', 'Poor sleep', 'High stress',
  'Cold draft / weather', 'Skipped breaks', 'Heavy bag', 'Awkward pillow',
  'Dehydration', 'Sensory overload'
];

export const WARNING_SIGNS = [
  'Jaw clenching', 'Shoulders rising', 'Subtle headache', 'Irritability',
  'Brain fog', 'Eye strain', 'Rushing tasks', 'Holding breath'
];

export const CYCLE_STAGES = [
  { title: '1. Good Day Relief', color: 'var(--green)', body: 'Pain drops and energy rebounds. Urgency builds to catch up on everything paused during the last flare.' },
  { title: '2. Overactivity ("Boom")', color: 'var(--amber)', body: 'You push past your ceiling — long laptop stretches, errands without pauses, or skipping posture resets — because it still feels fine in the moment.' },
  { title: '3. Delayed Flare ("Bust")', color: 'var(--red)', body: 'Often 24–48 hours later, irritated neck tissues and an alarmed nervous system dial pain signals up sharply.' },
  { title: '4. Forced Rest & Guilt', color: 'var(--safe)', body: 'Stopping abruptly breeds frustration and muscle guarding — stress chemistry that keeps the danger alarm switched on.' },
  { title: '5. Steady Pacing Breaks It', color: 'var(--green)', body: 'Stop at ~70–80% on Green days, use rhythmic breaks on Amber days, and soothe with DOSE & Pleasure on Red days. Your baseline gradually climbs.' }
];

export function buildDefaultBaselines() {
  return {
    green: {
      painRange: '0–3 / 10',
      energyRange: '7–10 / 10',
      maxActiveMin: 90,
      blockMin: 30,
      restMin: 10,
      dailyPoints: 10,
      summary: 'Symptoms feel quiet and mind feels clear. Protect this ease by keeping 20–30% gently in reserve.',
      dos: [
        'Pick 1–2 priority tasks and stop when your timer chimes, not when tired.',
        'Keep posture & eye resets every 30 minutes.',
        'Include one Pleasure activity and one DOSE Hormone Hack.'
      ],
      donts: [
        'Don’t run a marathon catch-up day (deep cleaning + 4h laptop + errands).',
        'Don’t test your pain threshold just to check if you are “fixed”.'
      ],
      stopSignals: [
        'Rushing thoughts (“let me just finish this too!”)',
        'First whisper of shoulder tightness or jaw clenching'
      ]
    },
    amber: {
      painRange: '4–6 / 10',
      energyRange: '4–6 / 10',
      maxActiveMin: 55,
      blockMin: 20,
      restMin: 10,
      dailyPoints: 6,
      summary: 'Moderate stiffness or fatigue. Shift to shorter predictable blocks with guilt-free recovery rests.',
      dos: [
        'Use Safe Activities for essentials; postpone non-urgent extras.',
        'Alternate 20m light focus with 10m neck-supported rest or 4-6 breathing.',
        'Schedule warmth, water, and a comforting Pleasure break.'
      ],
      donts: [
        'Don’t power through a headache or spasm to finish a screen task.',
        'Don’t compare today to your best Green day.'
      ],
      stopSignals: [
        'Pain climbing +2 points within an hour',
        'Brain fog, blurry focus, or feeling unusually snappy'
      ]
    },
    red: {
      painRange: '7–10 / 10',
      energyRange: '1–3 / 10',
      maxActiveMin: 20,
      blockMin: 10,
      restMin: 20,
      dailyPoints: 3,
      summary: 'Active flare or bust. Shift fully into nervous system calming, comfort, and tiny gentle anchors.',
      dos: [
        'Cancel or delegate non-essentials — protection speeds recovery.',
        'Use your flare kit: supported pillow rest, heat or cool cloth, dim light, water.',
        'Choose zero-effort Pleasure & DOSE hacks (audiobook, warmth, humming, slow exhales).'
      ],
      donts: [
        'Don’t aggressively stretch an irritated, inflamed neck.',
        'Don’t doom-scroll or blame yourself for needing rest.'
      ],
      stopSignals: [
        'Dizziness, sharp radiating pain, arm numbness, or fever — seek medical care promptly.'
      ]
    }
  };
}

export function buildDefaultActivities() {
  return [
    { id: 'act_s1', category: 'safe', title: 'Gentle seated chin tucks (5 slow reps)', durationMin: 5, energyCost: 1, zones: ['green', 'amber'], hormones: [], neckLoad: 'low', notes: 'Stop well before strain; softly lengthen the back of your neck.', favorite: true },
    { id: 'act_s2', category: 'safe', title: 'Supported heat pack rest', durationMin: 15, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['O'], neckLoad: 'gentle', notes: 'Warm wheat bag over shoulders while head rests on a pillow.', favorite: true },
    { id: 'act_s3', category: 'safe', title: 'Flat 10-min easy walk', durationMin: 10, energyCost: 2, zones: ['green', 'amber'], hormones: ['S'], neckLoad: 'low', notes: 'Loose shoulders, soft gaze straight ahead (skip phone looking down).', favorite: false },
    { id: 'act_s4', category: 'safe', title: 'Voice-to-text messages & notes', durationMin: 10, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: [], neckLoad: 'gentle', notes: 'Saves neck flexion and typing tension on sensitive days.', favorite: true },
    { id: 'act_s5', category: 'safe', title: '20-20-20 eye & shoulder drop reset', durationMin: 3, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: [], neckLoad: 'gentle', notes: 'Look 20 ft away, exhale long, let shoulders melt 1 inch.', favorite: false },
    { id: 'act_s6', category: 'safe', title: 'Seated laundry folding (one mini load)', durationMin: 15, energyCost: 2, zones: ['green', 'amber'], hormones: ['D'], neckLoad: 'low', notes: 'Split into two short blocks if upper traps tighten.', favorite: false },
    { id: 'act_s7', category: 'safe', title: 'Hydration + gentle protein snack', durationMin: 5, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: [], neckLoad: 'gentle', notes: 'Dehydration quietly intensifies headaches and neck guarding.', favorite: false },
    { id: 'act_s8', category: 'safe', title: 'Light tidy (one surface only)', durationMin: 10, energyCost: 2, zones: ['green', 'amber'], hormones: ['D'], neckLoad: 'low', notes: 'Stop when the timer ends even if more remains.', favorite: false },

    { id: 'act_p1', category: 'pleasure', title: 'Audiobook lying supported', durationMin: 20, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['D'], neckLoad: 'gentle', notes: 'Zero neck bend, full mental escape into a great story.', favorite: true },
    { id: 'act_p2', category: 'pleasure', title: 'Warm herbal tea by a sunny window', durationMin: 10, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['S', 'O'], neckLoad: 'gentle', notes: 'Sip slowly with no phone checking.', favorite: true },
    { id: 'act_p3', category: 'pleasure', title: 'Comforting favorite show (eye-level)', durationMin: 25, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['E', 'O'], neckLoad: 'gentle', notes: 'Prop screen straight ahead so your chin stays neutral.', favorite: false },
    { id: 'act_p4', category: 'pleasure', title: 'Sit outside with birdsong & fresh air', durationMin: 10, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['S'], neckLoad: 'gentle', notes: 'Widens perspective gently away from symptom scanning.', favorite: false },
    { id: 'act_p5', category: 'pleasure', title: 'Slow craft, journaling or doodling', durationMin: 15, energyCost: 2, zones: ['green', 'amber'], hormones: ['D'], neckLoad: 'low', notes: 'Rest notebook on a tilted pillow to avoid looking straight down.', favorite: false },
    { id: 'act_p6', category: 'pleasure', title: 'Voice call with a kind friend', durationMin: 15, energyCost: 2, zones: ['green', 'amber'], hormones: ['O', 'E'], neckLoad: 'gentle', notes: 'Speakerphone or earbuds — never cradle the phone!', favorite: false },

    { id: 'act_h1', category: 'hormone', title: 'Check off 3 tiny “done” micro-wins', durationMin: 3, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['D'], neckLoad: 'gentle', notes: 'Drank water, paused a task, exhaled — reward signals calm pain.', favorite: true },
    { id: 'act_h2', category: 'hormone', title: 'Play 1 favorite uplifting song', durationMin: 4, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['D', 'E'], neckLoad: 'gentle', notes: 'Instant dopamine spark with zero physical load.', favorite: true },
    { id: 'act_h3', category: 'hormone', title: 'Pet cuddle, hug or weighted blanket', durationMin: 10, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['O'], neckLoad: 'gentle', notes: 'Gentle steady warmth tells the nervous system you are safe.', favorite: true },
    { id: 'act_h4', category: 'hormone', title: 'Send one short appreciation message', durationMin: 3, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['O', 'D'], neckLoad: 'gentle', notes: 'Warm connection nudges oxytocin even on low-energy days.', favorite: false },
    { id: 'act_h5', category: 'hormone', title: 'Morning outdoor daylight (10 min)', durationMin: 10, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['S'], neckLoad: 'gentle', notes: 'Boosts daytime serotonin and deepens sleep tonight.', favorite: true },
    { id: 'act_h6', category: 'hormone', title: 'Slow 4-6 calming breath (2 min)', durationMin: 3, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['S', 'O'], neckLoad: 'gentle', notes: 'Inhale 4s, exhale 6s. Longer exhales soothe the vagus nerve.', favorite: false },
    { id: 'act_h7', category: 'hormone', title: 'Funny clip for genuine laughter', durationMin: 5, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['E', 'D'], neckLoad: 'gentle', notes: 'Real laughter releases natural endorphins and softens guarding.', favorite: true },
    { id: 'act_h8', category: 'hormone', title: 'Soft humming or singing along', durationMin: 3, energyCost: 1, zones: ['green', 'amber', 'red'], hormones: ['E', 'O'], neckLoad: 'gentle', notes: 'Gentle vibration calms nerves around the neck, jaw and throat.', favorite: false }
  ];
}

export function buildSampleEntries() {
  const today = getLocalDateStr();
  const acts = buildDefaultActivities();
  const sample = [
    { offset: -9, zone: 'green', pain: 2, energy: 8, sleep: 8, tension: 3, min: 130, triggers: ['Overdid yesterday', 'Long screen time'], signs: ['Rushing tasks'], note: 'Felt so clear that I cleaned and caught up on 3h of laptop work. Forgot my breaks!' },
    { offset: -8, zone: 'red',   pain: 8, energy: 2, sleep: 4, tension: 9, min: 15,  triggers: ['Overdid yesterday', 'Skipped breaks'], signs: ['Subtle headache', 'Brain fog'], note: 'Classic delayed boom-bust flare. Rested with heat pack and zero screens.' },
    { offset: -7, zone: 'red',   pain: 7, energy: 3, sleep: 5, tension: 8, min: 20,  triggers: ['Poor sleep'], signs: ['Jaw clenching', 'Irritability'], note: 'Still flaring. Audiobook and a funny clip kept spirits gentle today.' },
    { offset: -6, zone: 'amber', pain: 5, energy: 5, sleep: 6, tension: 6, min: 52,  triggers: ['Long screen time'], signs: ['Shoulders rising'], note: 'Switched to 20m blocks and voice-to-text. Stayed much calmer.' },
    { offset: -5, zone: 'green', pain: 2, energy: 8, sleep: 8, tension: 3, min: 112, triggers: ['Skipped breaks'], signs: ['Rushing tasks'], note: 'Slightly over my 90m Green ceiling running extra errands.' },
    { offset: -4, zone: 'amber', pain: 6, energy: 4, sleep: 5, tension: 7, min: 45,  triggers: ['Overdid yesterday', 'High stress'], signs: ['Eye strain'], note: 'Mini-bust from yesterday, far gentler than last week’s Red flare!' },
    { offset: -3, zone: 'amber', pain: 4, energy: 6, sleep: 7, tension: 5, min: 50,  triggers: ['Cold draft / weather'], signs: ['Shoulders rising'], note: 'Morning sun + scarf + chin tucks. Steady and clear by evening.' },
    { offset: -2, zone: 'green', pain: 2, energy: 7, sleep: 8, tension: 3, min: 72,  triggers: [], signs: [], note: 'Stopped at 72 min while still feeling great — respected my Green ceiling!' },
    { offset: -1, zone: 'green', pain: 2, energy: 8, sleep: 8, tension: 2, min: 78,  triggers: [], signs: [], note: 'No crash today! Banking calm energy genuinely works.' }
  ];

  const entries = {};
  sample.forEach((s) => {
    const dateStr = shiftDateStr(today, s.offset);
    const picked = s.zone === 'red'
      ? [acts[1], acts[8], acts[16], acts[20]]
      : s.zone === 'amber'
        ? [acts[0], acts[3], acts[9], acts[18], acts[19]]
        : [acts[0], acts[2], acts[9], acts[14], acts[15]];
    entries[dateStr] = {
      date: dateStr,
      conditionId: 'neck-pain',
      zone: s.zone,
      pain: s.pain,
      energy: s.energy,
      sleep: s.sleep,
      tension: s.tension,
      triggers: s.triggers,
      warningSigns: s.signs,
      loggedActivities: picked.map((a) => ({
        id: uid('log'),
        activityId: a.id,
        title: a.title,
        category: a.category,
        hormones: a.hormones || [],
        durationMin: Math.round(s.min / picked.length),
        energyCost: a.energyCost,
        timeLabel: 'Logged'
      })),
      reflectionNote: s.note,
      sample: true
    };
  });

  entries[today] = {
    date: today,
    conditionId: 'neck-pain',
    zone: 'amber',
    pain: 4,
    energy: 6,
    sleep: 7,
    tension: 5,
    triggers: [],
    warningSigns: [],
    loggedActivities: [
      { id: uid('log'), activityId: 'act_h5', title: 'Morning outdoor daylight (10 min)', category: 'hormone', hormones: ['S'], durationMin: 10, energyCost: 1, timeLabel: '08:15' },
      { id: uid('log'), activityId: 'act_s5', title: '20-20-20 eye & shoulder drop reset', category: 'safe', hormones: [], durationMin: 3, energyCost: 1, timeLabel: '09:30' }
    ],
    reflectionNote: '',
    sample: true
  };
  return entries;
}

export function createDefaultState(includeSample = true) {
  return {
    activeConditionId: 'neck-pain',
    conditions: [
      { id: 'neck-pain', name: 'Neck Pain', notes: 'Cervical stiffness, posture & tension pacing' },
      { id: 'migraine', name: 'Migraine', notes: 'Light, sound & sensory pacing' },
      { id: 'fatigue', name: 'General Fatigue', notes: 'Energy envelope & gentle recovery' }
    ],
    baselines: buildDefaultBaselines(),
    activities: buildDefaultActivities(),
    entries: includeSample ? buildSampleEntries() : {},
    estimator: { goodMax: 120, badFloor: 20, pct: 70 },
    sampleBannerDismissed: !includeSample,
    hasSampleData: includeSample,
    iosTipDismissed: false
  };
}
