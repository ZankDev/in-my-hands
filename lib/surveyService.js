import { supabase } from './supabase';
import { setSurveyCompleted, setSurveyData, pushPendingSubmission } from './persistence';

export async function saveSurveySubmission(payload) {
  const {
    fullName,
    age,
    answers = [],
    totalRate = null,
    percentage = null,
    selectedSymptoms = [],
    selectedGoals = [],
  } = payload || {};

  // Prefer numeric age when possible but keep the original value if parsing fails.
  const parsedAge = age ? parseInt(age, 10) : null;
  const safeAge = Number.isNaN(parsedAge) ? age || null : parsedAge;

  let userId = null;
  try {
    const { data } = await supabase.auth.getUser();
    userId = data?.user?.id || null;
  } catch (error) {
    // Ignore auth lookup failures; allow anonymous submissions.
    userId = null;
  }

  console.log('saveSurveySubmission -> inserting', {
    fullName,
    age: safeAge,
    totalRate,
    percentage,
    answersCount: answers?.length ?? 0,
    symptomsCount: selectedSymptoms?.length ?? 0,
    goalsCount: selectedGoals?.length ?? 0,
    userId,
  });

  const insertPayload = {
    user_id: userId,
    full_name: fullName || null,
    age: safeAge,
    total_score: totalRate,
    percentage,
    answers,
    symptoms: selectedSymptoms,
    goals: selectedGoals,
  };
  // --- Local-first, non-blocking save ---
  try {
    // Persist locally immediately so the UI and device remember completion even if network is blocked
    await setSurveyData({ insert: null, submittedAt: new Date().toISOString(), payload: insertPayload, status: 'pending' });
    await setSurveyCompleted(true);

    // Enqueue pending submission for background upload
    try {
      await pushPendingSubmission({ payload: insertPayload, attemptedAt: new Date().toISOString() });
    } catch (e) {
      console.warn('pushPendingSubmission failed', e?.message || e);
    }

    // Trigger background flush (do not await) to try uploading now if network is available
    (async () => {
      try {
        const { flushPendingSubmissions } = require('./sync');
        await flushPendingSubmissions();
      } catch (e) {
        // ignore; it'll retry next mount
      }
    })();

    // Return immediately so UI flow is not blocked by network
    return { pending: true };
  } catch (err) {
    console.error('saveSurveySubmission local persistence failed', err);
    // even local persistence failed; surface error
    throw err;
  }
}
