// Sync lesson progress with Supabase
let supabase;
try {
  supabase = require('./supabase').supabase;
} catch (e) {
  console.warn('Supabase not available for lesson sync');
  supabase = null;
}

export async function syncLessonProgressToSupabase(stageId, lessonId, completed = true) {
  if (!supabase) return;

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log('No user logged in, skipping Supabase sync');
      return;
    }

    // Check if record exists
    const { data: existing } = await supabase
      .from('lesson_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('stage_id', stageId)
      .eq('lesson_id', lessonId)
      .single();

    if (existing) {
      // Update existing
      await supabase
        .from('lesson_progress')
        .update({
          completed,
          completed_at: completed ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id);
    } else {
      // Insert new
      await supabase
        .from('lesson_progress')
        .insert({
          user_id: user.id,
          stage_id: stageId,
          lesson_id: lessonId,
          completed,
          completed_at: completed ? new Date().toISOString() : null,
        });
    }

    console.log(`Synced lesson progress: stage ${stageId}, lesson ${lessonId}`);
  } catch (e) {
    console.error('Failed to sync lesson progress to Supabase:', e);
  }
}

export async function fetchLessonProgressFromSupabase() {
  if (!supabase) return null;

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('lesson_progress')
      .select('*')
      .eq('user_id', user.id);

    if (error) throw error;

    // Convert to the same format as local storage
    const progress = {};
    data?.forEach((record) => {
      if (!progress[record.stage_id]) progress[record.stage_id] = {};
      progress[record.stage_id][record.lesson_id] = {
        completed: record.completed,
        completedAt: record.completed_at,
      };
    });

    return progress;
  } catch (e) {
    console.error('Failed to fetch lesson progress from Supabase:', e);
    return null;
  }
}
