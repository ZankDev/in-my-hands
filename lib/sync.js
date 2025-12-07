import { supabase } from './supabase';
import { getPendingSubmissions, replacePendingSubmissions, setSurveyCompleted, setSurveyData } from './persistence';

export async function flushPendingSubmissions() {
  try {
    const pending = await getPendingSubmissions();
    if (!pending || !pending.length) return { flushed: 0 };

    const remaining = [];
    for (const item of pending) {
      try {
        const insertPayload = item.payload;
        const { data, error } = await supabase.from('survey_responses').insert([insertPayload]).select().single();
        if (error) {
          console.warn('flush: insert error', error.message || error);
          // keep for later
          remaining.push(item);
        } else {
          // persisted server-side; update local stored survey record
          try {
            await setSurveyData({ insert: data, submittedAt: new Date().toISOString(), payload: insertPayload, status: 'synced' });
            await setSurveyCompleted(true);
          } catch (e) {
            console.warn('flush: local save failed', e?.message || e);
          }
        }
      } catch (err) {
        console.warn('flush: unexpected error', err?.message || err);
        remaining.push(item);
      }
    }

    await replacePendingSubmissions(remaining);
    return { flushed: pending.length - remaining.length, remaining: remaining.length };
  } catch (e) {
    console.warn('flushPendingSubmissions failed', e?.message || e);
    return { flushed: 0, error: e?.message || e };
  }
}

export async function getServerSurveyCompleted() {
  try {
    const u = await supabase.auth.getUser();
    const userId = u?.data?.user?.id;
    if (!userId) return false;

    const { data, error } = await supabase.from('survey_responses').select('id').eq('user_id', userId).limit(1);
    if (error) {
      console.warn('getServerSurveyCompleted query error', error.message || error);
      return false;
    }
    return Array.isArray(data) && data.length > 0;
  } catch (e) {
    console.warn('getServerSurveyCompleted failed', e?.message || e);
    return false;
  }
}
