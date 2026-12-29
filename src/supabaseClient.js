import { createClient } from '@supabase/supabase-js';
import { createDefaultState, buildDefaultActivities, buildDefaultBaselines } from './data.js';

const rawUrl = String(import.meta.env.VITE_SUPABASE_URL || '').trim();
const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

let url = rawUrl.replace(/\/+(rest|auth|storage)\/v1.*$/i, '').replace(/\/+$/, '');
try {
  if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
    url = new URL(rawUrl).origin;
  }
} catch {
  // Keep regex-cleaned fallback
}

export const isCloudConfigured = Boolean(
  url &&
  anonKey &&
  !url.includes('YOUR-PROJECT-REF') &&
  !anonKey.includes('YOUR-SUPABASE')
);

export const supabase = isCloudConfigured
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

/* --------------------------------------------------------------------------
   Cloud Load & Sync (RLS ensures every query is strictly scoped to auth.uid)
   -------------------------------------------------------------------------- */
export async function loadCloudState(userId) {
  if (!supabase || !userId) return null;

  const [settingsRes, activitiesRes, entriesRes] = await Promise.all([
    supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('activities').select('*').eq('user_id', userId),
    supabase.from('daily_entries').select('*').eq('user_id', userId).order('entry_date', { ascending: false }).limit(180)
  ]);

  if (settingsRes.error) throw settingsRes.error;
  if (activitiesRes.error) throw activitiesRes.error;
  if (entriesRes.error) throw entriesRes.error;

  // First-time user: seed clean default baselines & starter activities (no fake sample logs)
  if (!settingsRes.data) {
    const fresh = createDefaultState(false);
    fresh.hasSampleData = false;
    fresh.sampleBannerDismissed = true;
    await saveCloudSettings(userId, fresh);
    await replaceCloudActivities(userId, fresh.activities);
    return fresh;
  }

  const s = settingsRes.data;
  const activities = (activitiesRes.data || []).length
    ? activitiesRes.data.map((r) => ({
        id: r.id,
        category: r.category,
        title: r.title,
        durationMin: r.duration_min,
        energyCost: r.energy_cost,
        zones: r.zones || ['green', 'amber'],
        hormones: r.hormones || [],
        neckLoad: r.neck_load || 'gentle',
        notes: r.notes || '',
        favorite: Boolean(r.favorite)
      }))
    : buildDefaultActivities();

  const entries = {};
  (entriesRes.data || []).forEach((r) => {
    entries[r.entry_date] = {
      date: r.entry_date,
      conditionId: r.condition_id || 'neck-pain',
      zone: r.zone || 'amber',
      pain: r.pain ?? 4,
      energy: r.energy ?? 6,
      sleep: r.sleep ?? 7,
      tension: r.tension ?? 4,
      triggers: r.triggers || [],
      warningSigns: r.warning_signs || [],
      loggedActivities: r.logged_activities || [],
      reflectionNote: r.reflection_note || '',
      sample: false
    };
  });

  return {
    activeConditionId: s.active_condition_id || 'neck-pain',
    conditions: Array.isArray(s.conditions) && s.conditions.length
      ? s.conditions
      : createDefaultState(false).conditions,
    baselines: s.baselines && s.baselines.green ? s.baselines : buildDefaultBaselines(),
    activities,
    entries,
    estimator: s.estimator || { goodMax: 120, badFloor: 20, pct: 70 },
    sampleBannerDismissed: true,
    hasSampleData: false,
    iosTipDismissed: false
  };
}

export async function saveCloudSettings(userId, state) {
  if (!supabase || !userId) return;
  const { error } = await supabase.from('user_settings').upsert({
    user_id: userId,
    active_condition_id: state.activeConditionId,
    conditions: state.conditions,
    baselines: state.baselines,
    estimator: state.estimator
  });
  if (error) console.warn('Settings sync failed:', error.message);
}

export async function upsertCloudEntry(userId, entry) {
  if (!supabase || !userId || !entry || entry.sample) return;
  const { error } = await supabase.from('daily_entries').upsert({
    user_id: userId,
    entry_date: entry.date,
    condition_id: entry.conditionId || 'neck-pain',
    zone: entry.zone,
    pain: entry.pain,
    energy: entry.energy,
    sleep: entry.sleep,
    tension: entry.tension,
    triggers: entry.triggers || [],
    warning_signs: entry.warningSigns || [],
    logged_activities: entry.loggedActivities || [],
    reflection_note: entry.reflectionNote || ''
  });
  if (error) console.warn('Entry sync failed:', error.message);
}

export async function upsertCloudActivity(userId, act) {
  if (!supabase || !userId || !act) return;
  const { error } = await supabase.from('activities').upsert({
    id: act.id,
    user_id: userId,
    category: act.category,
    title: act.title,
    duration_min: act.durationMin,
    energy_cost: act.energyCost,
    zones: act.zones || ['green'],
    hormones: act.hormones || [],
    neck_load: act.neckLoad || 'gentle',
    notes: act.notes || '',
    favorite: Boolean(act.favorite)
  });
  if (error) console.warn('Activity sync failed:', error.message);
}

export async function deleteCloudActivity(userId, actId) {
  if (!supabase || !userId || !actId) return;
  const { error } = await supabase.from('activities').delete().eq('user_id', userId).eq('id', actId);
  if (error) console.warn('Activity delete failed:', error.message);
}

export async function replaceCloudActivities(userId, list) {
  if (!supabase || !userId) return;
  const rows = list.map((act) => ({
    id: act.id,
    user_id: userId,
    category: act.category,
    title: act.title,
    duration_min: act.durationMin,
    energy_cost: act.energyCost,
    zones: act.zones || ['green'],
    hormones: act.hormones || [],
    neck_load: act.neckLoad || 'gentle',
    notes: act.notes || '',
    favorite: Boolean(act.favorite)
  }));
  if (rows.length) {
    const { error } = await supabase.from('activities').upsert(rows);
    if (error) console.warn('Seed activities failed:', error.message);
  }
}

export async function clearCloudEntries(userId) {
  if (!supabase || !userId) return;
  const { error } = await supabase.from('daily_entries').delete().eq('user_id', userId);
  if (error) console.warn('Clear entries failed:', error.message);
}
